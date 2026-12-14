import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import api from '../../services/api'
import { normalizarOngApi } from '../../utils/ongsUtils'
import './ONGs.css'

const CAUSAS_FILTRO = [
  'Todas',
  'Apadrinhamento de Natal com cartinha',
  'Quentinhas solidárias',
  'Arrecadação de roupas',
  'Arrecadação de calçados',
  'Arrecadação de alimentos',
  'Cestas básicas',
  'Campanha do agasalho',
  'Arrecadação de itens de higiene',
]

const TERMOS_POR_CAUSA = {
  'Apadrinhamento de Natal com cartinha': ['natal', 'cartinha', 'apadrinhamento'],
  'Quentinhas solidárias': ['quentinha', 'quentinhas', 'refeicao', 'refeicoes'],
  'Arrecadação de roupas': ['roupa', 'roupas', 'vestuario'],
  'Arrecadação de calçados': ['calcado', 'calcados', 'sapato', 'sapatos', 'tenis'],
  'Arrecadação de alimentos': ['alimento', 'alimentos'],
  'Cestas básicas': ['cesta basica', 'cestas basicas', 'cesta'],
  'Campanha do agasalho': ['agasalho', 'agasalhos', 'frio', 'cobertor', 'cobertores'],
  'Arrecadação de itens de higiene': ['higiene'],
}

function normalizarTextoSemAcento(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

function extrairLista(bruto, chaveAlternativa) {
  if (Array.isArray(bruto)) return bruto
  if (Array.isArray(bruto?.data)) return bruto.data
  if (chaveAlternativa && Array.isArray(bruto?.[chaveAlternativa])) {
    return bruto[chaveAlternativa]
  }
  return []
}

function montarMapaCampanhasPorOng(listaCampanhas) {
  const mapaContagem = new Map()
  const mapaTextos = new Map()

  listaCampanhas.forEach((campanha) => {
    if (!campanha || typeof campanha !== 'object') return
    const rawOngId =
      campanha.ongId ??
      campanha.idOng ??
      campanha.ong?.id ??
      campanha.organizacaoId ??
      null

    if (rawOngId == null || rawOngId === '') return
    const chave = String(rawOngId)

    mapaContagem.set(chave, (mapaContagem.get(chave) || 0) + 1)

    const textoCampanha = [
      campanha.titulo,
      campanha.descricao,
      campanha.tipoCampanha,
      campanha.categoria,
    ]
      .filter(Boolean)
      .join(' ')

    const anterior = mapaTextos.get(chave) || ''
    mapaTextos.set(chave, `${anterior} ${textoCampanha}`)
  })

  return { mapaContagem, mapaTextos }
}

function ONGs() {
  const { hash } = useLocation()

  const [ongs, setOngs] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  const [buscaNome, setBuscaNome] = useState('')
  const [cidadeFiltro, setCidadeFiltro] = useState('')
  const [causaAtiva, setCausaAtiva] = useState('Todas')
  const [ordenacao, setOrdenacao] = useState('campanhas')
  const [limiteVisivel, setLimiteVisivel] = useState(6)

  const [titulosAlternados, setTitulosAlternados] = useState({
    hero: false,
    destaque: false,
    todas: false,
    cta: false,
  })

  function alternarTitulo(chave) {
    setTitulosAlternados((prev) => ({
      ...prev,
      [chave]: !prev[chave],
    }))
  }

  function rolarParaListaOngs() {
    const alvo = document.getElementById('todas-as-ongs')
    if (alvo) {
      alvo.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  useEffect(() => {
    let ativo = true

    async function buscarONGsECampanhas() {
      try {
        setCarregando(true)
        setErro('')

        const [respOngs, respCampanhas] = await Promise.all([
          api.get('/ongs'),
          api.get('/campanhas').catch(() => ({ data: [] })),
        ])

        if (!ativo) return

        const listaOngs = extrairLista(respOngs.data, 'ongs')
        const listaCampanhas = extrairLista(respCampanhas.data, 'campanhas')
        const { mapaContagem, mapaTextos } =
          montarMapaCampanhasPorOng(listaCampanhas)

        const normalizadas = listaOngs.map((item, idx) => {
          const chaveId = item?.id != null ? String(item.id) : ''
          const qtdCampanhas = chaveId ? mapaContagem.get(chaveId) || 0 : 0
          const textoCampanhas = chaveId ? mapaTextos.get(chaveId) || '' : ''
          const base = normalizarOngApi(item, idx, qtdCampanhas)

          return {
            ...base,
            textoCampanhas,
          }
        })

        setOngs(normalizadas)
      } catch {
        if (ativo) {
          setOngs([])
          setErro('Não foi possível carregar as ONGs no momento.')
        }
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    buscarONGsECampanhas()
    return () => {
      ativo = false
    }
  }, [])

  useEffect(() => {
    if (carregando) return

    if (hash === '#todas-as-ongs') {
      const timer = setTimeout(() => {
        rolarParaListaOngs()
      }, 100)

      return () => clearTimeout(timer)
    }

    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [hash, carregando])

  const ongDestaque = useMemo(() => {
    if (ongs.length === 0) return null
    return ongs.find((o) => o.destaque) || ongs[0]
  }, [ongs])

  const cidadesUnicas = useMemo(() => {
    const setCidades = new Set()
    ongs.forEach((o) => {
      if (o.cidade) setCidades.add(o.cidade)
    })
    return Array.from(setCidades)
  }, [ongs])

  const totalOrganizacoes = ongs.length
  const totalCidades = cidadesUnicas.length

  const ongsFiltradas = useMemo(() => {
    const termoNome = normalizarTextoSemAcento(buscaNome)
    const termoCidade = normalizarTextoSemAcento(cidadeFiltro)
    const termoCausa = normalizarTextoSemAcento(causaAtiva)
    const termosEspecificos = TERMOS_POR_CAUSA[causaAtiva] || [termoCausa]

    const lista = ongs.filter((ong) => {
      if (causaAtiva !== 'Todas') {
        const baseTexto = normalizarTextoSemAcento(
          `${ong.causa || ''} ${ong.areaAtuacao || ''} ${ong.descricao || ''} ${ong.textoCampanhas || ''}`
        )

        const bateCausa =
          baseTexto.includes(termoCausa) ||
          termosEspecificos.some((termo) => baseTexto.includes(termo))

        if (!bateCausa) {
          return false
        }
      }

      if (termoCidade) {
        const cidadeOng = normalizarTextoSemAcento(ong.cidade)
        if (!cidadeOng.includes(termoCidade)) return false
      }

      if (termoNome) {
        const nomeOng = normalizarTextoSemAcento(ong.nome)
        const descOng = normalizarTextoSemAcento(ong.descricao)
        if (!nomeOng.includes(termoNome) && !descOng.includes(termoNome)) {
          return false
        }
      }

      return true
    })

    if (ordenacao === 'nome') {
      return [...lista].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
    }
    return [...lista].sort((a, b) => b.campanhasCount - a.campanhasCount)
  }, [ongs, buscaNome, cidadeFiltro, causaAtiva, ordenacao])

  const ongsExibidas = useMemo(
    () => ongsFiltradas.slice(0, limiteVisivel),
    [ongsFiltradas, limiteVisivel]
  )

  function handleBuscarSubmit(e) {
    e.preventDefault()
    rolarParaListaOngs()
  }

  return (
    <div className="ongs-page-wrapper">
      <Header />

      <main className="ongs-page">
        {/* 1. TOPO: QUEM FAZ A DIFERENÇA. */}
        <section className="ongs-hero">
          <div className="ongs-hero-inner">
            <span className="ongs-eyebrow">
              {totalOrganizacoes}{' '}
              {totalOrganizacoes === 1 ? 'ORGANIZAÇÃO' : 'ORGANIZAÇÕES'} •{' '}
              {totalCidades} {totalCidades === 1 ? 'CIDADE' : 'CIDADES'}
            </span>

            <h1
              className={titulosAlternados.hero ? 'is-toggled' : ''}
              onMouseEnter={() => alternarTitulo('hero')}
              style={{ cursor: 'pointer' }}
            >
              QUEM <span>FAZ</span>
              <br />
              <span className="ongs-outline-word">A DIFERENÇA.</span>
            </h1>

            <form className="ongs-search-bar" onSubmit={handleBuscarSubmit}>
              <div className="ongs-search-field">
                <span aria-hidden="true">🔍</span>
                <input
                  type="text"
                  value={buscaNome}
                  onChange={(e) => {
                    setBuscaNome(e.target.value)
                    setLimiteVisivel(6)
                  }}
                  placeholder="Busque uma ONG pelo nome"
                  aria-label="Busque uma ONG pelo nome"
                />
              </div>

              <div className="ongs-city-field">
                <span aria-hidden="true">📍</span>
                <input
                  type="text"
                  value={cidadeFiltro}
                  onChange={(e) => {
                    setCidadeFiltro(e.target.value)
                    setLimiteVisivel(6)
                  }}
                  placeholder="Todas as cidades"
                  aria-label="Filtrar por cidade"
                />
              </div>

              <button type="submit" className="ongs-search-btn">
                Buscar
              </button>
            </form>

            <div
              className="ongs-category-chips"
              role="tablist"
              aria-label="Temas de campanha"
            >
              {CAUSAS_FILTRO.map((causa) => (
                <button
                  key={causa}
                  type="button"
                  className={`ongs-chip ${causaAtiva === causa ? 'is-active' : ''}`}
                  onClick={() => {
                    setCausaAtiva(causa)
                    setLimiteVisivel(6)
                    rolarParaListaOngs()
                  }}
                >
                  {causa}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 2. ONG EM DESTAQUE */}
        {ongDestaque && (
          <section className="ongs-featured-section">
            <div className="ongs-featured-card">
              <div className="ongs-featured-info">
                <span className="ongs-featured-kicker">ONG EM DESTAQUE</span>

                <h2
                  className={titulosAlternados.destaque ? 'is-toggled' : ''}
                  onMouseEnter={() => alternarTitulo('destaque')}
                  style={{ cursor: 'pointer' }}
                >
                  {ongDestaque.nome} <span className="ongs-verified-dot">✓</span>
                </h2>

                {ongDestaque.descricao && (
                  <p className="ongs-featured-desc">{ongDestaque.descricao}</p>
                )}

                <div className="ongs-featured-stats">
                  <div>
                    <strong>{ongDestaque.campanhasCount}</strong>
                    <span>CAMPANHAS</span>
                  </div>
                </div>

                <Link to={`/ongs/${ongDestaque.id}`} className="ongs-featured-btn">
                  VER PERFIL <span aria-hidden="true">↗</span>
                </Link>
              </div>

              {ongDestaque.imagem && (
                <div className="ongs-featured-media">
                  <img
                    src={ongDestaque.imagem}
                    alt={ongDestaque.nome}
                    className={ongDestaque.isLogo ? 'is-logo' : ''}
                    loading="eager"
                    decoding="async"
                  />
                </div>
              )}
            </div>
          </section>
        )}

        {/* 3. GRADE TODAS AS ONGS */}
        <section id="todas-as-ongs" className="ongs-list-section">
          <div className="ongs-list-header">
            <div>
              <h2
                className={titulosAlternados.todas ? 'is-toggled' : ''}
                onMouseEnter={() => alternarTitulo('todas')}
                style={{ cursor: 'pointer' }}
              >
                TODAS AS <span>ONGS</span>
              </h2>

              {causaAtiva !== 'Todas' && (
                <p className="ongs-status-msg">
                  Causa selecionada: <strong>{causaAtiva}</strong>
                </p>
              )}
            </div>

            <div className="ongs-sort-wrap">
              <label htmlFor="ordenar-ongs">Ordenar por:</label>
              <select
                id="ordenar-ongs"
                value={ordenacao}
                onChange={(e) => setOrdenacao(e.target.value)}
              >
                <option value="campanhas">Mais campanhas</option>
                <option value="nome">Nome (A-Z)</option>
              </select>
            </div>
          </div>

          {carregando ? (
            <p className="ongs-status-msg">Carregando ONGs...</p>
          ) : erro ? (
            <div className="ongs-empty-box">
              <p>{erro}</p>
            </div>
          ) : ongsExibidas.length === 0 ? (
            <div className="ongs-empty-box">
              <p>
                {causaAtiva !== 'Todas'
                  ? `Nenhuma ONG encontrada para "${causaAtiva}".`
                  : 'Nenhuma ONG encontrada.'}
              </p>
              {(buscaNome || cidadeFiltro || causaAtiva !== 'Todas') && (
                <button
                  type="button"
                  className="ongs-clear-btn"
                  onClick={() => {
                    setBuscaNome('')
                    setCidadeFiltro('')
                    setCausaAtiva('Todas')
                    setLimiteVisivel(6)
                  }}
                >
                  Limpar filtros
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="ongs-cards-grid">
                {ongsExibidas.map((ong) => (
                  <Link
                    key={ong.id}
                    to={`/ongs/${ong.id}`}
                    className="ong-directory-card"
                  >
                    <div className="ong-directory-media">
                      {ong.imagem ? (
                        <img
                          src={ong.imagem}
                          alt={ong.nome}
                          className={ong.isLogo ? 'is-logo' : ''}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <div className="ong-directory-placeholder" aria-hidden="true">
                          {ong.iniciais}
                        </div>
                      )}
                      {ong.causa && (
                        <span className="ong-directory-tag">{ong.causa}</span>
                      )}
                    </div>

                    <div className="ong-directory-body">
                      <div className="ong-directory-avatar" aria-hidden="true">
                        {ong.iniciais}
                      </div>

                      <h3>
                        {ong.nome} <span className="ong-inline-check">✓</span>
                      </h3>

                      {ong.cidade && (
                        <p className="ong-directory-city">
                          <span aria-hidden="true">📍</span> {ong.cidade}
                        </p>
                      )}

                      {ong.descricao && (
                        <p className="ong-directory-desc">{ong.descricao}</p>
                      )}

                      <div className="ong-directory-footer">
                        <span>📋 {ong.campanhasCount} campanhas</span>
                        <span className="ong-directory-link-btn">
                          Ver perfil <span aria-hidden="true">↗</span>
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {ongsFiltradas.length > limiteVisivel && (
                <div className="ongs-load-more-wrap">
                  <button
                    type="button"
                    className="ongs-load-more-btn"
                    onClick={() => setLimiteVisivel((prev) => prev + 6)}
                  >
                    VER MAIS ONGS
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* 4. FAIXA LARANJA INFERIOR */}
        <section className="ongs-cta-banner">
          <div className="ongs-cta-inner">
            <h2
              className={titulosAlternados.cta ? 'is-toggled' : ''}
              onMouseEnter={() => alternarTitulo('cta')}
              style={{ cursor: 'pointer' }}
            >
              SUA ONG <span>TAMBÉM</span>
              <br />
              PODE ESTAR AQUI.
            </h2>

            <Link to="/cadastro" className="ongs-cta-btn">
              CADASTRAR MINHA ONG <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default ONGs