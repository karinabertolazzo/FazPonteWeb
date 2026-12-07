import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import api from '../../services/api'
import './ONGs.css'

const ONGS_MOCADAS = [
  {
    id: 'mock-casa-esperanca',
    origem: 'MOCK',
    nome: 'CASA ESPERANÇA',
    iniciais: 'CE',
    causa: 'CAMPANHA DO AGASALHO',
    cidade: 'Curitiba, PR',
    descricao:
      'Acolhimento, cobertores e agasalhos para pessoas adultas em situação de rua e famílias em vulnerabilidade.',
    campanhasCount: 4,
    apoiadoresCount: 520,
    destaque: true,
    imagem:
      'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1100&h=800&fit=crop',
  },
  {
    id: 'mock-instituto-letra-viva',
    origem: 'MOCK',
    nome: 'INSTITUTO LETRA VIVA',
    iniciais: 'IL',
    causa: 'ARRECADACAO DE ROUPAS',
    cidade: 'São Paulo, SP',
    descricao:
      'Arrecadação e triagem de roupas em bom estado para apoiar adultos e famílias atendidas pela rede.',
    campanhasCount: 3,
    apoiadoresCount: 210,
    destaque: false,
    imagem:
      'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800&h=500&fit=crop',
  },
  {
    id: 'mock-rede-prato-cheio',
    origem: 'MOCK',
    nome: 'REDE PRATO CHEIO',
    iniciais: 'RP',
    causa: 'CESTAS BÁSICAS',
    cidade: 'Recife, PE',
    descricao:
      'Montagem e entrega de cestas básicas e refeições quentes para famílias da região.',
    campanhasCount: 6,
    apoiadoresCount: 1240,
    destaque: false,
    imagem:
      'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=800&h=500&fit=crop',
  },
  {
    id: 'mock-projeto-crescer',
    origem: 'MOCK',
    nome: 'PROJETO CRESCER',
    iniciais: 'PC',
    causa: 'APADRINHAMENTO DE NATAL COM CARTINHA',
    cidade: 'Belo Horizonte, MG',
    descricao:
      'Iniciativa de Natal com cartinhas para realizar pedidos solidários de pessoas adultas acompanhadas.',
    campanhasCount: 2,
    apoiadoresCount: 98,
    destaque: false,
    imagem:
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&h=500&fit=crop',
  },
  {
    id: 'mock-passo-solidario',
    origem: 'MOCK',
    nome: 'PASSO SOLIDÁRIO',
    iniciais: 'PS',
    causa: 'ARRECADACAO DE CALÇADOS',
    cidade: 'Porto Alegre, RS',
    descricao:
      'Coleta e distribuição de sapatos e tênis em bom estado para trabalhadores e famílias.',
    campanhasCount: 5,
    apoiadoresCount: 430,
    destaque: false,
    imagem:
      'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800&h=500&fit=crop',
  },
  {
    id: 'mock-cuidar-em-rede',
    origem: 'MOCK',
    nome: 'CUIDAR EM REDE',
    iniciais: 'CR',
    causa: 'ARRECADACAO DE ITENS DE HIGIENE',
    cidade: 'Florianópolis, SC',
    descricao:
      'Arrecadação de itens de higiene pessoal e alimentos não perecíveis com apoio voluntário.',
    campanhasCount: 3,
    apoiadoresCount: 315,
    destaque: false,
    imagem:
      'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=800&h=500&fit=crop',
  },
]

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

function gerarIniciais(nome) {
  const limpo = String(nome || 'ONG').trim()
  const partes = limpo.split(/\s+/).filter(Boolean)
  if (partes.length >= 2) {
    return `${partes[0][0]}${partes[1][0]}`.toUpperCase()
  }
  return limpo.slice(0, 2).toUpperCase()
}

function normalizarTextoSemAcento(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function normalizarOngApi(item, index) {
  const fallback = ONGS_MOCADAS[index % ONGS_MOCADAS.length]
  const nome = String(item.nome || fallback.nome).toUpperCase()
  const cidadeMontada =
    item.cidade && item.estado
      ? `${item.cidade}, ${item.estado}`
      : item.cidade || item.localizacao || fallback.cidade

  return {
    id: item.id != null ? `api-${item.id}` : `api-${index + 1}`,
    origem: 'API',
    nome,
    iniciais: gerarIniciais(nome),
    causa: String(item.causa || item.areaAtuacao || fallback.causa).toUpperCase(),
    cidade: cidadeMontada,
    descricao: item.descricao || fallback.descricao,
    campanhasCount: Number(
      item.campanhasCount ?? item.totalCampanhas ?? fallback.campanhasCount
    ),
    apoiadoresCount: Number(
      item.apoiadoresCount ?? item.totalApoiadores ?? fallback.apoiadoresCount
    ),
    destaque: Boolean(item.destaque),
    imagem: item.bannerUrl || item.logoUrl || item.imagem || fallback.imagem,
  }
}

function ONGs() {
  const [ongs, setOngs] = useState(ONGS_MOCADAS)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  const [buscaNome, setBuscaNome] = useState('')
  const [cidadeFiltro, setCidadeFiltro] = useState('')
  const [causaAtiva, setCausaAtiva] = useState('Todas')
  const [ordenacao, setOrdenacao] = useState('apoiadas')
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

  useEffect(() => {
    let ativo = true

    async function buscarONGs() {
      try {
        setCarregando(true)
        setErro('')
        const resposta = await api.get('/ongs')
        const listaApi = Array.isArray(resposta.data) ? resposta.data : []

        if (!ativo) return

        const normalizadas = listaApi.map((item, idx) =>
          normalizarOngApi(item, idx)
        )

        setOngs([...normalizadas, ...ONGS_MOCADAS])
      } catch (error) {
        if (ativo) {
          setOngs(ONGS_MOCADAS)
          setErro('Exibindo ONGs disponíveis enquanto a API não responde.')
        }
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    buscarONGs()
    return () => {
      ativo = false
    }
  }, [])

  const ongDestaque = useMemo(() => {
    return (
      ongs.find((o) => o.destaque) ||
      ongs.find((o) => o.id === 'mock-casa-esperanca') ||
      ongs[0]
    )
  }, [ongs])

  const cidadesUnicas = useMemo(() => {
    const setCidades = new Set()
    ongs.forEach((o) => {
      if (o.cidade) setCidades.add(o.cidade)
    })
    return Array.from(setCidades)
  }, [ongs])

  const totalOrganizacoes = 80 + ongs.length
  const totalCidades = Math.max(14, cidadesUnicas.length + 8)

  const ongsFiltradas = useMemo(() => {
    const termoNome = normalizarTextoSemAcento(buscaNome)
    const termoCidade = normalizarTextoSemAcento(cidadeFiltro)
    const termoCausa = normalizarTextoSemAcento(causaAtiva)

    const lista = ongs.filter((ong) => {
      if (causaAtiva !== 'Todas') {
        const causaOng = normalizarTextoSemAcento(ong.causa)
        const descOng = normalizarTextoSemAcento(ong.descricao)
        if (!causaOng.includes(termoCausa) && !descOng.includes(termoCausa)) {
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

    if (ordenacao === 'campanhas') {
      return [...lista].sort((a, b) => b.campanhasCount - a.campanhasCount)
    }
    if (ordenacao === 'nome') {
      return [...lista].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
    }
    return [...lista].sort((a, b) => b.apoiadoresCount - a.apoiadoresCount)
  }, [ongs, buscaNome, cidadeFiltro, causaAtiva, ordenacao])

  const ongsExibidas = useMemo(
    () => ongsFiltradas.slice(0, limiteVisivel),
    [ongsFiltradas, limiteVisivel]
  )

  function handleBuscarSubmit(e) {
    e.preventDefault()
    const alvo = document.getElementById('todas-as-ongs')
    if (alvo) alvo.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="ongs-page-wrapper">
      <Header />

      <main className="ongs-page">
        {/* 1. TOPO: QUEM FAZ A DIFERENÇA. */}
        <section className="ongs-hero">
          <div className="ongs-hero-inner">
            <span className="ongs-eyebrow">
              {totalOrganizacoes} ORGANIZAÇÕES • {totalCidades} CIDADES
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
                  onChange={(e) => setBuscaNome(e.target.value)}
                  placeholder="Busque uma ONG pelo nome"
                  aria-label="Busque uma ONG pelo nome"
                />
              </div>

              <div className="ongs-city-field">
                <span aria-hidden="true">📍</span>
                <input
                  type="text"
                  value={cidadeFiltro}
                  onChange={(e) => setCidadeFiltro(e.target.value)}
                  placeholder="Todas as cidades"
                  aria-label="Filtrar por cidade"
                />
              </div>

              <button type="submit" className="ongs-search-btn">
                Buscar
              </button>
            </form>

            <div className="ongs-category-chips" role="tablist" aria-label="Temas de campanha">
              {CAUSAS_FILTRO.map((causa) => (
                <button
                  key={causa}
                  type="button"
                  className={`ongs-chip ${causaAtiva === causa ? 'is-active' : ''}`}
                  onClick={() => {
                    setCausaAtiva(causa)
                    setLimiteVisivel(6)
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

                <p className="ongs-featured-desc">{ongDestaque.descricao}</p>

                <div className="ongs-featured-stats">
                  <div>
                    <strong>{ongDestaque.campanhasCount}</strong>
                    <span>CAMPANHAS</span>
                  </div>
                  <div>
                    <strong>{ongDestaque.apoiadoresCount}</strong>
                    <span>APOIADORES</span>
                  </div>
                </div>

                <Link to="/campanhas" className="ongs-featured-btn">
                  VER PERFIL <span aria-hidden="true">↗</span>
                </Link>
              </div>

              <div className="ongs-featured-media">
                <img
                  src={ongDestaque.imagem}
                  alt={ongDestaque.nome}
                  loading="eager"
                  decoding="async"
                />
              </div>
            </div>
          </section>
        )}

        {/* 3. GRADE TODAS AS ONGS */}
        <section id="todas-as-ongs" className="ongs-list-section">
          <div className="ongs-list-header">
            <h2
              className={titulosAlternados.todas ? 'is-toggled' : ''}
              onMouseEnter={() => alternarTitulo('todas')}
              style={{ cursor: 'pointer' }}
            >
              TODAS AS <span>ONGS</span>
            </h2>

            <div className="ongs-sort-wrap">
              <label htmlFor="ordenar-ongs">Ordenar por:</label>
              <select
                id="ordenar-ongs"
                value={ordenacao}
                onChange={(e) => setOrdenacao(e.target.value)}
              >
                <option value="apoiadas">Mais apoiadas</option>
                <option value="campanhas">Mais campanhas</option>
                <option value="nome">Nome (A-Z)</option>
              </select>
            </div>
          </div>

          {carregando ? (
            <p className="ongs-status-msg">Carregando ONGs...</p>
          ) : ongsExibidas.length === 0 ? (
            <div className="ongs-empty-box">
              <p>Nenhuma ONG encontrada com os filtros selecionados.</p>
              <button
                type="button"
                className="ongs-clear-btn"
                onClick={() => {
                  setBuscaNome('')
                  setCidadeFiltro('')
                  setCausaAtiva('Todas')
                }}
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <>
              <div className="ongs-cards-grid">
                {ongsExibidas.map((ong) => (
                  <article key={ong.id} className="ong-directory-card">
                    <div className="ong-directory-media">
                      <img
                        src={ong.imagem}
                        alt={ong.nome}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="ong-directory-tag">{ong.causa}</span>
                    </div>

                    <div className="ong-directory-body">
                      <div className="ong-directory-avatar" aria-hidden="true">
                        {ong.iniciais}
                      </div>

                      <h3>
                        {ong.nome} <span className="ong-inline-check">✓</span>
                      </h3>

                      <p className="ong-directory-city">
                        <span aria-hidden="true">📍</span> {ong.cidade}
                      </p>

                      <p className="ong-directory-desc">{ong.descricao}</p>

                      <div className="ong-directory-footer">
                        <span>📋 {ong.campanhasCount} campanhas</span>
                        <span>👥 {ong.apoiadoresCount}</span>
                      </div>
                    </div>
                  </article>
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

          {erro && <p className="ongs-subtle-note">{erro}</p>}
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