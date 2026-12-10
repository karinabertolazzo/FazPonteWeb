import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import api from '../../services/api'
import {
  CATEGORIAS,
  diasRestantes,
  formatarCategoria,
  formatarHorario,
  formatarLocal,
  formatarPeriodo,
  formatarPrazoParticipacao,
  normalizarTipoParticipacao,
  resumirTexto,
} from '../../utils/campanhasUtils'
import './Campanhas.css'

const IMAGEM_PADRAO =
  'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=800&h=550&fit=crop'

// "Explore por causa" filtra pelo tipo da campanha (enum do backend).
const CAUSAS_EXPLORAR = Object.entries(CATEGORIAS).map(
  ([valor, label]) => ({ valor, label })
)

function normalizarCampanhaApi(item, index) {
  const participacao = normalizarTipoParticipacao(item.tipoParticipacao)

  const cidadeEstado = [item.cidade, item.estado]
    .filter(Boolean)
    .join(', ')

  return {
    id: item.id != null ? String(item.id) : `sem-id-${index}`,
    titulo: String(item.titulo || 'CAMPANHA SEM TÍTULO').toUpperCase(),
    descricao: item.descricao || '',
    ong: item.ongNome || 'ONG não informada',

    categoriaChave: String(item.tipoCampanha || ''),
    categoria: formatarCategoria(item.tipoCampanha),

    tipo: participacao.tipo,
    tipoLabel: participacao.label,

    local: formatarLocal(item),
    cidade: cidadeEstado,

    periodo: formatarPeriodo(item),
    horario: formatarHorario(item),
    prazoParticipacao: formatarPrazoParticipacao(item),
    prazoDias: diasRestantes(item.dataFim),

    destaque: Boolean(item.destaque),
    imagem: item.imagemUrl || IMAGEM_PADRAO,
  }
}

function textoPrazo(dias) {
  if (dias === 0) return 'Hoje'
  if (dias === 1) return '1 dia'
  return `${dias} dias`
}

function Campanhas() {
  const [searchParams] = useSearchParams()

  const [campanhas, setCampanhas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  const [busca, setBusca] = useState(
    () => searchParams.get('busca') || ''
  )

  const [tipoFiltro, setTipoFiltro] = useState(() => {
    const paramTipo = (searchParams.get('tipo') || '').toUpperCase()

    if (paramTipo === 'DOACOES' || paramTipo === 'DOACAO') {
      return 'DOACOES'
    }

    if (paramTipo === 'VOLUNTARIADO') {
      return 'VOLUNTARIADO'
    }

    if (
      paramTipo === 'DOACOES_E_VOLUNTARIADO' ||
      paramTipo === 'AMBOS'
    ) {
      return 'DOACOES_E_VOLUNTARIADO'
    }

    return 'TODAS'
  })

  const [cidadeFiltro, setCidadeFiltro] = useState(
    () => searchParams.get('cidade') || ''
  )

  const [causaFiltro, setCausaFiltro] = useState(
    () => searchParams.get('categoria') || ''
  )

  const [limiteVisivel, setLimiteVisivel] = useState(12)

  const [titulosAlternados, setTitulosAlternados] = useState({
    hero: false,
    destaque: false,
    todas: false,
    causas: false,
  })

  function alternarTitulo(chave) {
    setTitulosAlternados((prev) => ({
      ...prev,
      [chave]: !prev[chave],
    }))
  }

  // Busca as campanhas na API.
  useEffect(() => {
    let ativo = true

    async function buscarCampanhas() {
      try {
        setCarregando(true)
        setErro('')

        const resposta = await api.get('/campanhas')

        const listaApi = Array.isArray(resposta.data)
          ? resposta.data
          : []

        if (!ativo) return

        const ativas = listaApi.filter(
          (item) =>
            item?.ativo !== false &&
            item?.status === 'ATIVA'
        )

        setCampanhas(
          ativas.map((item, idx) =>
            normalizarCampanhaApi(item, idx)
          )
        )
      } catch (error) {
        if (ativo) {
          setCampanhas([])
          setErro(
            'Não foi possível carregar as campanhas no momento.'
          )
        }
      } finally {
        if (ativo) {
          setCarregando(false)
        }
      }
    }

    buscarCampanhas()

    return () => {
      ativo = false
    }
  }, [])

  // Desce automaticamente até a lista quando a página recebe filtros pela URL.
  useEffect(() => {
    const temFiltroNaUrl =
      searchParams.has('busca') ||
      searchParams.has('cidade') ||
      searchParams.has('tipo') ||
      searchParams.has('categoria')

    if (!temFiltroNaUrl || carregando) return

    const timer = setTimeout(() => {
      document
        .getElementById('todas-as-campanhas')
        ?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
    }, 200)

    return () => clearTimeout(timer)
  }, [searchParams, carregando])

  const totalAbertas = campanhas.length

  const terminandoEmBreve = useMemo(() => {
    return [...campanhas]
      .filter(
        (c) => c.prazoDias != null && c.prazoDias >= 0
      )
      .sort((a, b) => a.prazoDias - b.prazoDias)
      .slice(0, 3)
  }, [campanhas])

  const campanhaDestaque = useMemo(() => {
    return campanhas.find((c) => c.destaque) || campanhas[0]
  }, [campanhas])

  const campanhasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    const cidadeTermo = cidadeFiltro.trim().toLowerCase()

    return campanhas.filter((c) => {
      if (tipoFiltro !== 'TODAS' && c.tipo !== tipoFiltro) {
        return false
      }

      if (
        causaFiltro &&
        c.categoriaChave !== causaFiltro
      ) {
        return false
      }

      if (
        cidadeTermo &&
        !c.cidade.toLowerCase().includes(cidadeTermo)
      ) {
        return false
      }

      if (termo) {
        const encontrou =
          c.titulo.toLowerCase().includes(termo) ||
          c.descricao.toLowerCase().includes(termo) ||
          c.ong.toLowerCase().includes(termo) ||
          c.categoria.toLowerCase().includes(termo)

        if (!encontrou) {
          return false
        }
      }

      return true
    })
  }, [
    campanhas,
    busca,
    tipoFiltro,
    cidadeFiltro,
    causaFiltro,
  ])

  const campanhasExibidas = useMemo(
    () => campanhasFiltradas.slice(0, limiteVisivel),
    [campanhasFiltradas, limiteVisivel]
  )

  function handleSelecionarCausa(causa) {
    setCausaFiltro((prev) =>
      prev === causa ? '' : causa
    )

    setLimiteVisivel(12)

    const alvo = document.getElementById(
      'todas-as-campanhas'
    )

    if (alvo) {
      alvo.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
  }

  return (
    <div className="campanhas-page-wrapper">
      <Header />

      <main className="campanhas-page">
        {/* 1. HERO + CARD TERMINANDO EM BREVE */}
        <section className="campanhas-hero">
          <div className="campanhas-hero-grid">
            <div className="campanhas-hero-copy">
              <span className="campanhas-eyebrow">
                {totalAbertas === 1
                  ? '1 CAMPANHA ABERTA AGORA'
                  : `${totalAbertas} CAMPANHAS ABERTAS AGORA`}
              </span>

              <h1
                className={
                  titulosAlternados.hero ? 'is-toggled' : ''
                }
                onMouseEnter={() => alternarTitulo('hero')}
                style={{ cursor: 'pointer' }}
              >
                ESCOLHA
                <br />
                COMO <span>AJUDAR</span>
                <br />
                <span className="campanhas-outline-word">
                  HOJE.
                </span>
              </h1>
            </div>

            <aside
              className="campanhas-urgent-card"
              aria-label="Terminando em breve"
            >
              <span className="campanhas-urgent-kicker">
                <i aria-hidden="true">🕒</i> TERMINANDO EM BREVE
              </span>

              <div className="campanhas-urgent-list">
                {terminandoEmBreve.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="campanhas-urgent-item"
                    onClick={() => setBusca(item.titulo)}
                  >
                    <div className="campanhas-urgent-top">
                      <div>
                        <strong>{item.titulo}</strong>
                        <span>{item.ong}</span>
                      </div>

                      <span className="campanhas-days-pill">
                        {textoPrazo(item.prazoDias)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </aside>
          </div>
        </section>

        {/* 2. BARRA DE BUSCA E FILTROS */}
        <section
          className="campanhas-filter-bar"
          aria-label="Filtrar campanhas"
        >
          <div className="campanhas-filter-inner">
            <div className="campanhas-search-input-wrap">
              <span aria-hidden="true">🔍</span>

              <input
                type="text"
                value={busca}
                onChange={(e) => {
                  setBusca(e.target.value)
                  setLimiteVisivel(12)
                }}
                placeholder="Busque uma campanha ou ONG"
                aria-label="Busque uma campanha ou ONG"
              />
            </div>

            <div className="campanhas-filter-pills">
              <button
                type="button"
                className={`campanhas-pill ${
                  tipoFiltro === 'TODAS' ? 'is-active' : ''
                }`}
                onClick={() => setTipoFiltro('TODAS')}
              >
                Todas
              </button>

              <button
                type="button"
                className={`campanhas-pill ${
                  tipoFiltro === 'DOACOES' ? 'is-active' : ''
                }`}
                onClick={() =>
                  setTipoFiltro((prev) =>
                    prev === 'DOACOES' ? 'TODAS' : 'DOACOES'
                  )
                }
              >
                Doações
              </button>

              <button
                type="button"
                className={`campanhas-pill ${
                  tipoFiltro === 'VOLUNTARIADO'
                    ? 'is-active'
                    : ''
                }`}
                onClick={() =>
                  setTipoFiltro((prev) =>
                    prev === 'VOLUNTARIADO'
                      ? 'TODAS'
                      : 'VOLUNTARIADO'
                  )
                }
              >
                Voluntariado
              </button>

              <button
                type="button"
                className={`campanhas-pill ${
                  tipoFiltro === 'DOACOES_E_VOLUNTARIADO'
                    ? 'is-active'
                    : ''
                }`}
                onClick={() =>
                  setTipoFiltro((prev) =>
                    prev === 'DOACOES_E_VOLUNTARIADO'
                      ? 'TODAS'
                      : 'DOACOES_E_VOLUNTARIADO'
                  )
                }
              >
                Doações e voluntariado
              </button>

              <label className="campanhas-pill campanhas-pill-select">
                <span aria-hidden="true">📍</span>

                <input
                  type="text"
                  value={cidadeFiltro}
                  onChange={(e) => {
                    setCidadeFiltro(e.target.value)
                    setLimiteVisivel(12)
                  }}
                  placeholder="Cidade"
                  aria-label="Filtrar por cidade"
                />
              </label>

              <select
                className="campanhas-pill campanhas-pill-dropdown"
                value={causaFiltro}
                onChange={(e) => {
                  setCausaFiltro(e.target.value)
                  setLimiteVisivel(12)
                }}
                aria-label="Filtrar por causa"
              >
                <option value="">Causa</option>

                {CAUSAS_EXPLORAR.map((causa) => (
                  <option
                    key={causa.valor}
                    value={causa.valor}
                  >
                    {causa.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* 3. BANNER CAMPANHA EM DESTAQUE */}
        {campanhaDestaque && (
          <section className="campanhas-featured-section">
            <div className="campanhas-featured-banner">
              <img
                src={campanhaDestaque.imagem}
                alt={campanhaDestaque.titulo}
                loading="eager"
                decoding="async"
              />

              <div className="campanhas-featured-content">
                <span className="campanhas-featured-badge">
                  CAMPANHA EM DESTAQUE
                </span>

                <h2
                  className={
                    titulosAlternados.destaque
                      ? 'is-toggled'
                      : ''
                  }
                  onMouseEnter={() =>
                    alternarTitulo('destaque')
                  }
                  style={{ cursor: 'pointer' }}
                >
                  {campanhaDestaque.titulo}
                </h2>

                <p className="campanhas-featured-meta">
                  {[
                    resumirTexto(campanhaDestaque.descricao),
                    campanhaDestaque.ong,
                    campanhaDestaque.local,
                  ]
                    .filter(Boolean)
                    .join(' • ')}
                </p>

                <Link
                  to={`/campanhas/${campanhaDestaque.id}`}
                  className="campanhas-featured-btn"
                >
                  QUERO PARTICIPAR{' '}
                  <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* 4. GRADE TODAS AS CAMPANHAS */}
        <section
          id="todas-as-campanhas"
          className="campanhas-list-section"
        >
          <div className="campanhas-section-header">
            <h2
              className={
                titulosAlternados.todas ? 'is-toggled' : ''
              }
              onMouseEnter={() => alternarTitulo('todas')}
              style={{ cursor: 'pointer' }}
            >
              TODAS AS <span>CAMPANHAS</span>
            </h2>
          </div>

          {carregando ? (
            <p className="campanhas-status-msg">
              Carregando campanhas...
            </p>
          ) : campanhasExibidas.length === 0 ? (
            <div className="campanhas-empty-box">
              <p>
                Nenhuma campanha encontrada com os filtros atuais.
              </p>

              <button
                type="button"
                className="campanhas-clear-btn"
                onClick={() => {
                  setBusca('')
                  setTipoFiltro('TODAS')
                  setCidadeFiltro('')
                  setCausaFiltro('')
                  setLimiteVisivel(12)
                }}
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <>
              <div className="campanhas-cards-grid">
                {campanhasExibidas.map((campanha) => (
                  <Link
                    key={campanha.id}
                    to={`/campanhas/${campanha.id}`}
                    className="campanha-item-card"
                  >
                    {/* Imagem + forma de participação */}
                    <div className="campanha-item-media">
                      <img
                        src={campanha.imagem}
                        alt={campanha.titulo}
                        loading="lazy"
                        decoding="async"
                      />

                      <span className="campanha-item-tag">
                        {campanha.tipoLabel}
                      </span>
                    </div>

                    <div className="campanha-item-body">
                      {/* Categoria */}
                      <span className="campanha-item-ong">
                        {campanha.categoria}
                      </span>

                      {/* Título */}
                      <h3>{campanha.titulo}</h3>

                      {/* ONG responsável */}
                      <p className="campanha-item-city">
                        {campanha.ong}
                      </p>

                      {/* Descrição resumida */}
                      {campanha.descricao && (
                        <p className="campanha-item-city">
                          {resumirTexto(campanha.descricao)}
                        </p>
                      )}

                      {/* Localização */}
                      <p className="campanha-item-city">
                        {`📍 ${campanha.local}`}
                      </p>

                      {/* Período */}
                      <p className="campanha-item-city">
                        {`🗓️ ${campanha.periodo}`}
                      </p>

                      {/* Horário (só eventos) */}
                      {campanha.horario && (
                        <p className="campanha-item-city">
                          {`🕒 ${campanha.horario}`}
                        </p>
                      )}

                      {/* Prazo para participar (se a ONG definiu) */}
                      {campanha.prazoParticipacao && (
                        <p className="campanha-item-city">
                          {`⏳ ${campanha.prazoParticipacao}`}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>

              {campanhasFiltradas.length > limiteVisivel && (
                <div className="campanhas-load-more-wrap">
                  <button
                    type="button"
                    className="campanhas-load-more-btn"
                    onClick={() =>
                      setLimiteVisivel((prev) => prev + 8)
                    }
                  >
                    CARREGAR MAIS
                  </button>
                </div>
              )}
            </>
          )}

          {erro && (
            <p className="campanhas-subtle-note">{erro}</p>
          )}
        </section>

        {/* 5. EXPLORE POR CAUSA */}
        <section className="campanhas-causes-section">
          <div className="campanhas-causes-inner">
            <h2
              className={
                titulosAlternados.causas ? 'is-toggled' : ''
              }
              onMouseEnter={() => alternarTitulo('causas')}
              style={{ cursor: 'pointer' }}
            >
              EXPLORE POR <span>CAUSA</span>
            </h2>

            <div className="campanhas-causes-grid">
              {CAUSAS_EXPLORAR.map((causa) => (
                <button
                  key={causa.valor}
                  type="button"
                  className={`campanha-cause-btn ${
                    causaFiltro === causa.valor
                      ? 'is-selected'
                      : ''
                  }`}
                  onClick={() =>
                    handleSelecionarCausa(causa.valor)
                  }
                >
                  {causa.label.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default Campanhas