import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import api from '../../services/api'
import './Campanhas.css'

const CAMPANHAS_MOCADAS = [
  {
    id: 'mock-apadrinhamento-de-natal-com-cartinha',
    origem: 'MOCK',
    titulo: 'APADRINHAMENTO DE NATAL COM CARTINHA',
    descricao: 'Escolher uma cartinha e realizar o pedido de Natal de alguém.',
    ong: 'Amigos da Rua',
    cidade: 'Rio de Janeiro, RJ',
    causa: 'SOLIDARIEDADE',
    tipo: 'DOACOES_E_VOLUNTARIADO',
    tipoLabel: 'DOAÇÕES E VOLUNTARIADO',
    participantes: 148,
    progresso: 84,
    prazoDias: 4,
    destaque: false,
    imagem:
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&h=550&fit=crop',
  },
  {
    id: 'mock-quentinhas-solidarias',
    origem: 'MOCK',
    titulo: 'QUENTINHAS SOLIDÁRIAS',
    descricao: 'Preparo e distribuição de refeições.',
    ong: 'Mãos que Alimentam',
    cidade: 'Recife, PE',
    causa: 'ALIMENTAÇÃO',
    tipo: 'VOLUNTARIADO',
    tipoLabel: 'VOLUNTARIADO',
    participantes: 215,
    progresso: 78,
    prazoDias: 3,
    destaque: false,
    imagem:
      'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=800&h=550&fit=crop',
  },
  {
    id: 'mock-arrecadacao-de-roupas',
    origem: 'MOCK',
    titulo: 'ARRECADACAO DE ROUPAS',
    descricao: 'Doação de roupas em bom estado.',
    ong: 'Instituto FazPonte',
    cidade: 'São Paulo, SP',
    causa: 'VESTUÁRIO',
    tipo: 'DOACOES',
    tipoLabel: 'DOAÇÕES',
    participantes: 176,
    progresso: 71,
    prazoDias: 7,
    destaque: false,
    imagem:
      'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800&h=550&fit=crop',
  },
  {
    id: 'mock-arrecadacao-de-calcados',
    origem: 'MOCK',
    titulo: 'ARRECADACAO DE CALÇADOS',
    descricao: 'Coleta de sapatos e tênis.',
    ong: 'Passo Solidário',
    cidade: 'Belo Horizonte, MG',
    causa: 'VESTUÁRIO',
    tipo: 'DOACOES',
    tipoLabel: 'DOAÇÕES',
    participantes: 94,
    progresso: 58,
    prazoDias: 9,
    destaque: false,
    imagem:
      'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800&h=550&fit=crop',
  },
  {
    id: 'mock-arrecadacao-de-alimentos',
    origem: 'MOCK',
    titulo: 'ARRECADACAO DE ALIMENTOS',
    descricao: 'Coleta de alimentos não perecíveis.',
    ong: 'Rede Prato Cheio',
    cidade: 'Curitiba, PR',
    causa: 'ALIMENTAÇÃO',
    tipo: 'DOACOES_E_VOLUNTARIADO',
    tipoLabel: 'DOAÇÕES E VOLUNTARIADO',
    participantes: 192,
    progresso: 76,
    prazoDias: 6,
    destaque: false,
    imagem:
      'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=800&h=550&fit=crop',
  },
  {
    id: 'mock-cestas-basicas',
    origem: 'MOCK',
    titulo: 'CESTAS BÁSICAS',
    descricao: 'Montagem e distribuição de cestas para famílias.',
    ong: 'Mãos Solidárias',
    cidade: 'Salvador, BA',
    causa: 'ALIMENTAÇÃO',
    tipo: 'DOACOES_E_VOLUNTARIADO',
    tipoLabel: 'DOAÇÕES E VOLUNTARIADO',
    participantes: 312,
    progresso: 88,
    prazoDias: 5,
    destaque: true,
    imagem:
      'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=1400&h=750&fit=crop',
  },
  {
    id: 'mock-campanha-do-agasalho',
    origem: 'MOCK',
    titulo: 'CAMPANHA DO AGASALHO',
    descricao: 'Arrecadação de casacos, agasalhos e cobertores.',
    ong: 'Casa Esperança',
    cidade: 'Porto Alegre, RS',
    causa: 'AQUECIMENTO',
    tipo: 'DOACOES',
    tipoLabel: 'DOAÇÕES',
    participantes: 164,
    progresso: 69,
    prazoDias: 8,
    destaque: false,
    imagem:
      'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&h=550&fit=crop',
  },
  {
    id: 'mock-arrecadacao-de-itens-de-higiene',
    origem: 'MOCK',
    titulo: 'ARRECADACAO DE ITENS DE HIGIENE',
    descricao: 'Coleta de produtos de higiene pessoal.',
    ong: 'Cuidar em Rede',
    cidade: 'Florianópolis, SC',
    causa: 'HIGIENE E CUIDADO',
    tipo: 'DOACOES_E_VOLUNTARIADO',
    tipoLabel: 'DOAÇÕES E VOLUNTARIADO',
    participantes: 118,
    progresso: 62,
    prazoDias: 10,
    destaque: false,
    imagem:
      'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&h=550&fit=crop',
  },
]

const CAUSAS_EXPLORAR = [
  'ALIMENTAÇÃO',
  'SOLIDARIEDADE',
  'VESTUÁRIO',
  'AQUECIMENTO',
  'HIGIENE E CUIDADO',
]

function normalizarTipoParticipacao(valor) {
  const raw = String(valor || '')
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

  if (
    raw.includes('DOACOES_E_VOLUNTARIADO') ||
    (raw.includes('DOAC') && raw.includes('VOLUNT'))
  ) {
    return {
      tipo: 'DOACOES_E_VOLUNTARIADO',
      label: 'DOAÇÕES E VOLUNTARIADO',
    }
  }
  if (raw.includes('VOLUNT')) {
    return {
      tipo: 'VOLUNTARIADO',
      label: 'VOLUNTARIADO',
    }
  }
  return {
    tipo: 'DOACOES',
    label: 'DOAÇÕES',
  }
}

function normalizarCampanhaApi(item, index) {
  const fallback = CAMPANHAS_MOCADAS[index % CAMPANHAS_MOCADAS.length]
  const participacao = normalizarTipoParticipacao(
    item.tipoParticipacao || item.formaParticipacao || item.tipo
  )
  const progressoNum = Number(
    item.progresso ?? item.percentualMeta ?? fallback.progresso
  )

  return {
    id: item.id != null ? `api-${item.id}` : `api-${index + 1}`,
    origem: 'API',
    titulo: String(item.titulo || fallback.titulo).toUpperCase(),
    descricao: item.descricao || fallback.descricao,
    ong: item.ongNome || item.ong || fallback.ong,
    cidade: item.cidade || item.localizacao || fallback.cidade,
    causa: String(item.causa || item.tipoCampanha || fallback.causa).toUpperCase(),
    tipo: participacao.tipo,
    tipoLabel: participacao.label,
    participantes: Number(
      item.participantes ?? item.totalParticipantes ?? fallback.participantes
    ),
    progresso: Number.isFinite(progressoNum)
      ? Math.min(100, Math.max(5, progressoNum))
      : 65,
    prazoDias: Number(item.prazoDias ?? fallback.prazoDias),
    destaque: Boolean(item.destaque),
    imagem: item.imagemUrl || item.imagem || fallback.imagem,
  }
}

function Campanhas() {
  const [searchParams] = useSearchParams()

  const [campanhas, setCampanhas] = useState(CAMPANHAS_MOCADAS)
  const [totalAbertas, setTotalAbertas] = useState(128)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  const [busca, setBusca] = useState(() => searchParams.get('busca') || '')
  const [tipoFiltro, setTipoFiltro] = useState(() => {
    const paramTipo = (searchParams.get('tipo') || '').toUpperCase()
    if (paramTipo === 'DOACOES' || paramTipo === 'DOACAO') return 'DOACOES'
    if (paramTipo === 'VOLUNTARIADO') return 'VOLUNTARIADO'
    if (paramTipo === 'DOACOES_E_VOLUNTARIADO') return 'DOACOES_E_VOLUNTARIADO'
    return 'TODAS'
  })
  const [cidadeFiltro, setCidadeFiltro] = useState(
    () => searchParams.get('cidade') || ''
  )
  const [causaFiltro, setCausaFiltro] = useState('')
  const [ordenacao, setOrdenacao] = useState('recentes')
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

  useEffect(() => {
    let ativo = true

    async function buscarCampanhas() {
      try {
        setCarregando(true)
        setErro('')
        const resposta = await api.get('/campanhas')
        const listaApi = Array.isArray(resposta.data) ? resposta.data : []

        if (!ativo) return

        const ativas = listaApi.filter(
          (item) => item?.ativo !== false && item?.status !== 'ENCERRADA'
        )
        const normalizadas = ativas.map((item, idx) =>
          normalizarCampanhaApi(item, idx)
        )

        // Exibe todas as campanhas ativas da API junto com os 8 mocks
        setCampanhas([...normalizadas, ...CAMPANHAS_MOCADAS])
        setTotalAbertas(120 + ativas.length)
      } catch (error) {
        if (ativo) {
          setCampanhas(CAMPANHAS_MOCADAS)
          setErro('Exibindo campanhas mockadas enquanto a API não responde.')
        }
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    buscarCampanhas()
    return () => {
      ativo = false
    }
  }, [])

  const terminandoEmBreve = useMemo(() => {
    return [...campanhas]
      .sort((a, b) => a.prazoDias - b.prazoDias)
      .slice(0, 3)
  }, [campanhas])

  const campanhaDestaque = useMemo(() => {
    return (
      campanhas.find((c) => c.destaque) ||
      campanhas.find((c) => c.id === 'mock-cestas-basicas') ||
      campanhas[0]
    )
  }, [campanhas])

  const campanhasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    const cidadeTermo = cidadeFiltro.trim().toLowerCase()

    const lista = campanhas.filter((c) => {
      if (tipoFiltro !== 'TODAS' && c.tipo !== tipoFiltro) return false
      if (causaFiltro && !c.causa.includes(causaFiltro)) return false
      if (cidadeTermo && !c.cidade.toLowerCase().includes(cidadeTermo)) {
        return false
      }
      if (termo) {
        const matchTitulo = c.titulo.toLowerCase().includes(termo)
        const matchDescricao = c.descricao.toLowerCase().includes(termo)
        const matchOng = c.ong.toLowerCase().includes(termo)
        const matchCausa = c.causa.toLowerCase().includes(termo)
        if (!matchTitulo && !matchDescricao && !matchOng && !matchCausa) {
          return false
        }
      }
      return true
    })

    if (ordenacao === 'meta') {
      return [...lista].sort((a, b) => b.progresso - a.progresso)
    }
    if (ordenacao === 'participantes') {
      return [...lista].sort((a, b) => b.participantes - a.participantes)
    }
    return lista
  }, [campanhas, busca, tipoFiltro, cidadeFiltro, causaFiltro, ordenacao])

  const campanhasExibidas = useMemo(
    () => campanhasFiltradas.slice(0, limiteVisivel),
    [campanhasFiltradas, limiteVisivel]
  )

  function handleSelecionarCausa(causa) {
    setCausaFiltro((prev) => (prev === causa ? '' : causa))
    setLimiteVisivel(12)
    const alvo = document.getElementById('todas-as-campanhas')
    if (alvo) alvo.scrollIntoView({ behavior: 'smooth', block: 'start' })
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
                {totalAbertas} CAMPANHAS ABERTAS AGORA
              </span>

              <h1
                className={titulosAlternados.hero ? 'is-toggled' : ''}
                onMouseEnter={() => alternarTitulo('hero')}
                style={{ cursor: 'pointer' }}
              >
                ESCOLHA
                <br />
                COMO <span>AJUDAR</span>
                <br />
                <span className="campanhas-outline-word">HOJE.</span>
              </h1>
            </div>

            <aside className="campanhas-urgent-card" aria-label="Terminando em breve">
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
                        {item.prazoDias} dias
                      </span>
                    </div>

                    <div className="campanhas-progress-track">
                      <div
                        className="campanhas-progress-fill"
                        style={{ width: `${item.progresso}%` }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            </aside>
          </div>
        </section>

        {/* 2. BARRA DE BUSCA E FILTROS */}
        <section className="campanhas-filter-bar" aria-label="Filtrar campanhas">
          <div className="campanhas-filter-inner">
            <div className="campanhas-search-input-wrap">
              <span aria-hidden="true">🔍</span>
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Busque uma campanha ou ONG"
                aria-label="Busque uma campanha ou ONG"
              />
            </div>

            <div className="campanhas-filter-pills">
              <button
                type="button"
                className={`campanhas-pill ${tipoFiltro === 'TODAS' ? 'is-active' : ''}`}
                onClick={() => setTipoFiltro('TODAS')}
              >
                Todas
              </button>
              <button
                type="button"
                className={`campanhas-pill ${tipoFiltro === 'DOACOES' ? 'is-active' : ''}`}
                onClick={() =>
                  setTipoFiltro((prev) => (prev === 'DOACOES' ? 'TODAS' : 'DOACOES'))
                }
              >
                Doações
              </button>
              <button
                type="button"
                className={`campanhas-pill ${
                  tipoFiltro === 'VOLUNTARIADO' ? 'is-active' : ''
                }`}
                onClick={() =>
                  setTipoFiltro((prev) =>
                    prev === 'VOLUNTARIADO' ? 'TODAS' : 'VOLUNTARIADO'
                  )
                }
              >
                Voluntariado
              </button>
              <button
                type="button"
                className={`campanhas-pill ${
                  tipoFiltro === 'DOACOES_E_VOLUNTARIADO' ? 'is-active' : ''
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
                  onChange={(e) => setCidadeFiltro(e.target.value)}
                  placeholder="Cidade"
                  aria-label="Filtrar por cidade"
                />
              </label>

              <select
                className="campanhas-pill campanhas-pill-dropdown"
                value={causaFiltro}
                onChange={(e) => setCausaFiltro(e.target.value)}
                aria-label="Filtrar por causa"
              >
                <option value="">Causa</option>
                {CAUSAS_EXPLORAR.map((causa) => (
                  <option key={causa} value={causa}>
                    {causa}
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
                  className={titulosAlternados.destaque ? 'is-toggled' : ''}
                  onMouseEnter={() => alternarTitulo('destaque')}
                  style={{ cursor: 'pointer' }}
                >
                  {campanhaDestaque.titulo}
                </h2>

                <p className="campanhas-featured-meta">
                  {campanhaDestaque.descricao} • {campanhaDestaque.ong} •{' '}
                  {campanhaDestaque.cidade}
                </p>

                <div className="campanhas-featured-progress">
                  <div className="campanhas-progress-track is-large">
                    <div
                      className="campanhas-progress-fill"
                      style={{ width: `${campanhaDestaque.progresso}%` }}
                    />
                  </div>
                  <div className="campanhas-featured-stats">
                    <span>👥 {campanhaDestaque.participantes} participando</span>
                    <strong>{campanhaDestaque.progresso}% da meta</strong>
                  </div>
                </div>

                <Link
                  to={`/campanhas/${campanhaDestaque.id}`}
                  className="campanhas-featured-btn"
                >
                  QUERO PARTICIPAR <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* 4. GRADE TODAS AS CAMPANHAS */}
        <section id="todas-as-campanhas" className="campanhas-list-section">
          <div className="campanhas-section-header">
            <h2
              className={titulosAlternados.todas ? 'is-toggled' : ''}
              onMouseEnter={() => alternarTitulo('todas')}
              style={{ cursor: 'pointer' }}
            >
              TODAS AS <span>CAMPANHAS</span>
            </h2>

            <div className="campanhas-sort-box">
              <label htmlFor="ordenar-campanhas">Ordenar por:</label>
              <select
                id="ordenar-campanhas"
                value={ordenacao}
                onChange={(e) => setOrdenacao(e.target.value)}
              >
                <option value="recentes">Mais recentes</option>
                <option value="meta">Maior progresso</option>
                <option value="participantes">Mais participando</option>
              </select>
            </div>
          </div>

          {carregando ? (
            <p className="campanhas-status-msg">Carregando campanhas...</p>
          ) : campanhasExibidas.length === 0 ? (
            <div className="campanhas-empty-box">
              <p>Nenhuma campanha encontrada com os filtros atuais.</p>
              <button
                type="button"
                className="campanhas-clear-btn"
                onClick={() => {
                  setBusca('')
                  setTipoFiltro('TODAS')
                  setCidadeFiltro('')
                  setCausaFiltro('')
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
                      <span className="campanha-item-ong">
                        {campanha.ong} • {campanha.origem}
                      </span>
                      <h3>{campanha.titulo}</h3>
                      <p className="campanha-item-city">
                        {campanha.descricao} • <span aria-hidden="true">📍</span>{' '}
                        {campanha.cidade}
                      </p>

                      <div className="campanhas-progress-track is-compact">
                        <div
                          className="campanhas-progress-fill"
                          style={{ width: `${campanha.progresso}%` }}
                        />
                      </div>

                      <div className="campanha-item-footer">
                        <span>👥 {campanha.participantes} participando</span>
                        <strong>{campanha.progresso}%</strong>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {campanhasFiltradas.length > limiteVisivel && (
                <div className="campanhas-load-more-wrap">
                  <button
                    type="button"
                    className="campanhas-load-more-btn"
                    onClick={() => setLimiteVisivel((prev) => prev + 8)}
                  >
                    CARREGAR MAIS
                  </button>
                </div>
              )}
            </>
          )}

          {erro && <p className="campanhas-subtle-note">{erro}</p>}
        </section>

        {/* 5. EXPLORE POR CAUSA */}
        <section className="campanhas-causes-section">
          <div className="campanhas-causes-inner">
            <h2
              className={titulosAlternados.causas ? 'is-toggled' : ''}
              onMouseEnter={() => alternarTitulo('causas')}
              style={{ cursor: 'pointer' }}
            >
              EXPLORE POR <span>CAUSA</span>
            </h2>

            <div className="campanhas-causes-grid">
              {CAUSAS_EXPLORAR.map((causa) => (
                <button
                  key={causa}
                  type="button"
                  className={`campanha-cause-btn ${
                    causaFiltro === causa ? 'is-selected' : ''
                  }`}
                  onClick={() => handleSelecionarCausa(causa)}
                >
                  {causa}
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