import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import MapaOngs from '../../components/MapaOngs/MapaOngs'
import hero1 from '../../assets/hero1.jpg'
import hero2 from '../../assets/hero2.jpg'
import jeitodeajudar1 from '../../assets/jeitodeajudar1.jpeg'
import jeitodeajudar2 from '../../assets/jeitodeajudar2.jpeg'
import jeitodeajudar3 from '../../assets/jeitodeajudar3.jpeg'
import ajudarnuncafoitaoperto from '../../assets/ajudarnuncafoitaoperto.jpeg'
import encontresuacausa from '../../assets/encontresuacausa.jpeg'
import './Home.css'

const CAUSAS_TICKER = [
  'CAMPANHA DE AGASALHO',
  'DISTRIBUIÇÃO DE QUENTINHAS',
  'DISTRIBUIÇÃO DE CALÇADOS',
  'DOAÇÃO DE ROUPAS',
  'CESTAS BÁSICAS',
  'APADRINHAMENTO DE NATAL',
  'VOLUNTARIADO LOCAL',
  'REDES DE APOIO',
]

const CHIPS_CAMPANHAS = [
  { label: 'Campanha de Agasalho', busca: 'agasalho' },
  { label: 'Distribuição de Quentinhas', busca: 'quentinhas' },
  { label: 'Distribuição de Calçados', busca: 'calçados' },
  { label: 'Doação de Roupas', busca: 'roupas' },
  { label: 'Cestas Básicas', busca: 'cestas básicas' },
  { label: 'Apadrinhamento de Natal', busca: 'apadrinhamento de natal' },
]

function formatarTipoCampanha(tipoCampanha) {
  if (!tipoCampanha) return 'CAMPANHA'

  const mapa = {
    ARRECADACAO_ROUPAS: 'ROUPAS',
    ARRECADACAO_AGASALHOS: 'AGASALHOS',
    DISTRIBUICAO_QUENTINHAS: 'QUENTINHAS',
    DISTRIBUICAO_CALCADOS: 'CALÇADOS',
    CESTAS_BASICAS: 'CESTAS BÁSICAS',
    APADRINHAMENTO_NATAL: 'APADRINHAMENTO',
  }

  return mapa[tipoCampanha] || String(tipoCampanha).replaceAll('_', ' ')
}

function nomeCompletoTipoCampanha(tipoCampanha) {
  const mapa = {
    ARRECADACAO_ROUPAS: 'ARRECADAÇÃO DE ROUPAS',
    ARRECADACAO_AGASALHOS: 'CAMPANHA DE AGASALHO',
    DISTRIBUICAO_QUENTINHAS: 'DISTRIBUIÇÃO DE QUENTINHAS',
    DISTRIBUICAO_CALCADOS: 'DISTRIBUIÇÃO DE CALÇADOS',
    CESTAS_BASICAS: 'DISTRIBUIÇÃO DE CESTAS BÁSICAS',
    APADRINHAMENTO_NATAL: 'APADRINHAMENTO DE NATAL',
  }

  return mapa[tipoCampanha] || formatarTipoCampanha(tipoCampanha)
}

function formatarParticipacao(tipoParticipacao) {
  const mapa = {
    AMBOS: 'Doação e Voluntariado',
    DOACAO: 'Doação',
    DOACOES: 'Doação',
    VOLUNTARIADO: 'Voluntariado',
  }

  if (!tipoParticipacao) return 'Participação aberta'

  return (
    mapa[tipoParticipacao] ||
    String(tipoParticipacao).replaceAll('_', ' ')
  )
}

function formatarDataBr(dataIso) {
  if (!dataIso) return null

  const [ano, mes, dia] = String(dataIso).split('T')[0].split('-')

  if (!ano || !mes || !dia) return null

  return `${dia}/${mes}/${ano}`
}

function parseDataReferencia(campanha) {
  const raw = campanha?.dataInicio || campanha?.dataFim
  if (!raw) return null

  const parteData = String(raw).split('T')[0]
  const [ano, mes, dia] = parteData.split('-').map(Number)

  if (!ano || !mes || !dia) return null

  return new Date(ano, mes - 1, dia).getTime()
}

function ordenarPorProximidadeData(listaCampanhas) {
  const hoje = new Date()
  const inicioHoje = new Date(
    hoje.getFullYear(),
    hoje.getMonth(),
    hoje.getDate()
  ).getTime()

  return [...listaCampanhas].sort((a, b) => {
    const aContinua = a?.modalidade === 'CONTINUA'
    const bContinua = b?.modalidade === 'CONTINUA'

    if (aContinua && !bContinua) return 1
    if (!aContinua && bContinua) return -1

    const timeA = parseDataReferencia(a)
    const timeB = parseDataReferencia(b)

    if (timeA === null && timeB === null) return 0
    if (timeA === null) return 1
    if (timeB === null) return -1

    const aFuturaOuHoje = timeA >= inicioHoje
    const bFuturaOuHoje = timeB >= inicioHoje

    if (aFuturaOuHoje && !bFuturaOuHoje) return -1
    if (!aFuturaOuHoje && bFuturaOuHoje) return 1

    if (aFuturaOuHoje && bFuturaOuHoje) {
      return timeA - timeB
    }

    return timeB - timeA
  })
}

function formatarPeriodo(campanha) {
  const inicio = formatarDataBr(campanha.dataInicio)
  const fim = formatarDataBr(campanha.dataFim)

  if (campanha.modalidade === 'CONTINUA') {
    return 'Campanha contínua'
  }

  if (inicio && fim) {
    return inicio === fim ? inicio : `${inicio} a ${fim}`
  }

  if (inicio) return `A partir de ${inicio}`
  if (fim) return `Até ${fim}`

  return 'Datas não informadas'
}

function formatarLocal(campanha) {
  const cidadeEstado = [campanha.cidade, campanha.estado]
    .filter(Boolean)
    .join(', ')

  if (campanha.endereco && cidadeEstado) {
    return `${campanha.endereco} • ${cidadeEstado}`
  }

  return campanha.endereco || cidadeEstado || 'Local não informado'
}

function normalizarCampanhaApi(item) {
  const imagemBruta = String(item.imagemUrl || item.imagem || '').trim()
  const possuiImagem = imagemBruta.length > 0

  return {
    id: String(item.id),
    tag: formatarTipoCampanha(item.tipoCampanha),
    tipoCampanhaNome: nomeCompletoTipoCampanha(item.tipoCampanha),
    status: item.status || 'ATIVA',
    ong: item.ongNome || item.ong?.nome || 'ONG Parceira',
    titulo: String(item.titulo || 'CAMPANHA SOLIDÁRIA').toUpperCase(),
    descricao:
      item.descricao || 'Apoie esta campanha social pelo FazPonte.',
    participacaoLabel: formatarParticipacao(item.tipoParticipacao),
    cidade: item.cidade || '',
    endereco: item.endereco || '',
    estado: item.estado || '',
    modalidade: item.modalidade || '',
    dataInicio: item.dataInicio || null,
    dataFim: item.dataFim || null,
    imagem: possuiImagem ? imagemBruta : null,
    imagemPadrao: !possuiImagem,
  }
}

function Home() {
  const navigate = useNavigate()

  const [busca, setBusca] = useState('')
  const [cidadeFiltro, setCidadeFiltro] = useState('')
  const [campanhas, setCampanhas] = useState([])
  const [totalCampanhas, setTotalCampanhas] = useState(0)
  const [carregandoCampanhas, setCarregandoCampanhas] = useState(true)
  const [erroCampanhas, setErroCampanhas] = useState(false)

  const [titulosAlternados, setTitulosAlternados] = useState({
    hero: false,
    campanhas: false,
    jeitos: false,
    problema: false,
    banner: false,
    causa: false,
    mapa: false,
  })

  function alternarTitulo(chave) {
    setTitulosAlternados((prev) => ({
      ...prev,
      [chave]: !prev[chave],
    }))
  }

  useEffect(() => {
    const controller = new AbortController()

    const baseUrl = (
      import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
    ).replace(/\/$/, '')

    const endpoint = `${baseUrl}/campanhas`

    async function buscarCampanhas() {
      try {
        setCarregandoCampanhas(true)
        setErroCampanhas(false)

        const res = await fetch(endpoint, {
          signal: controller.signal,
          headers: { accept: '*/*' },
        })

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`)
        }

        const data = await res.json()
        const listaBruta = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.campanhas)
          ? data.campanhas
          : []

        const ativasApi = listaBruta.filter(
          (item) =>
            item?.ativo !== false &&
            item?.status !== 'ENCERRADA'
        )

        const ordenadasApi = ordenarPorProximidadeData(ativasApi)
        const normalizadasApi = ordenadasApi.map(normalizarCampanhaApi)

        setCampanhas(normalizadasApi.slice(0, 4))
        setTotalCampanhas(ativasApi.length)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setCampanhas([])
          setTotalCampanhas(0)
          setErroCampanhas(true)
        }
      } finally {
        if (!controller.signal.aborted) {
          setCarregandoCampanhas(false)
        }
      }
    }

    buscarCampanhas()

    return () => controller.abort()
  }, [])

  const tickerItens = useMemo(
    () => [...CAUSAS_TICKER, ...CAUSAS_TICKER],
    []
  )

  function navegarParaCampanhas({
    termo = '',
    cidade = '',
    tipo = '',
  } = {}) {
    const params = new URLSearchParams()

    if (termo.trim()) params.set('busca', termo.trim())
    if (cidade.trim()) params.set('cidade', cidade.trim())
    if (tipo) params.set('tipo', tipo)

    const query = params.toString()

    navigate(query ? `/campanhas?${query}` : '/campanhas')
  }

  function handleBusca(e) {
    e.preventDefault()

    navegarParaCampanhas({
      termo: busca,
      cidade: cidadeFiltro,
    })
  }

  function handleChipBusca(termo) {
    setBusca(termo)

    navegarParaCampanhas({
      termo,
      cidade: cidadeFiltro,
    })
  }

  return (
    <div className="home-container">
      <Header />

      <main>
        {/* 1. HERO PRINCIPAL + MOSAICO */}
        <section className="home-hero">
          <div className="home-hero-grid">
            <div className="home-hero-copy">
              <span className="home-eyebrow">
                DOE • PARTICIPE • TRANSFORME
              </span>

              <h1
                className={titulosAlternados.hero ? 'is-toggled' : ''}
                onMouseEnter={() => alternarTitulo('hero')}
                style={{ cursor: 'pointer' }}
              >
                <span>O AMOR</span>
                <br />
                FAZ A PONTE
              </h1>

              <p>
                ONGs publicam campanhas. Você escolhe como ajudar: doando,
                sendo voluntário ou apadrinhando. Tudo em um só lugar.
              </p>

              <div className="home-hero-actions">
                <Link to="/campanhas" className="home-btn home-btn-primary">
                  VER CAMPANHAS <span>↗</span>
                </Link>

                <Link to="/ongs" className="home-btn home-btn-outline">
                  SOU UMA ONG
                </Link>
              </div>
            </div>

            <div className="home-hero-mosaic">
              <div className="mosaic-stage">
                <article className="mosaic-main-card">
                  <img
                    src={hero1}
                    alt="Voluntários em ação organizando doações e campanhas solidárias"
                    loading="eager"
                    decoding="async"
                  />
                </article>

                <article className="mosaic-secondary-card">
                  <img
                    src={hero2}
                    alt="Pessoas reunidas em apoio comunitário e solidariedade"
                    loading="eager"
                    decoding="async"
                  />
                </article>

                <article className="mosaic-stat-badge">
                  <strong>
                    {carregandoCampanhas ? '...' : totalCampanhas}
                  </strong>
                  <span>CAMPANHAS ATIVAS</span>
                </article>
              </div>
            </div>
          </div>

          <div className="home-ticker" aria-label="Campanhas e frentes de apoio">
            <div className="home-ticker-track">
              {tickerItens.map((causa, index) => (
                <span
                  key={`${causa}-${index}`}
                  className="home-ticker-item"
                >
                  <strong>{causa}</strong>
                  <i aria-hidden="true">✦</i>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 2. PRÓXIMAS CAMPANHAS */}
        <section className="home-campaigns">
          <div className="campaigns-header">
            <div>
              <span className="campaigns-kicker">AGORA MESMO</span>

              <h2
                className={titulosAlternados.campanhas ? 'is-toggled' : ''}
                onMouseEnter={() => alternarTitulo('campanhas')}
                style={{ cursor: 'pointer' }}
              >
                PRÓXIMAS <span>CAMPANHAS</span>
              </h2>
            </div>

            <Link to="/campanhas" className="campaigns-all-btn">
              VER TODAS
            </Link>
          </div>

          {!carregandoCampanhas && campanhas.length === 0 ? (
            <p className="campaigns-status">
              {erroCampanhas
                ? 'Não foi possível carregar as campanhas no momento.'
                : 'Nenhuma campanha ativa encontrada no momento.'}
            </p>
          ) : (
            <div className="campaigns-grid">
              {campanhas.map((campanha) => (
                <Link
                  key={campanha.id}
                  to={`/campanhas/${campanha.id}`}
                  className="campaign-card"
                >
                  <div className="campaign-media">
                    {campanha.imagemPadrao || !campanha.imagem ? (
                      <div className="campaign-placeholder">
                        <span>
                          {campanha.tipoCampanhaNome ||
                            campanha.tag ||
                            campanha.titulo}
                        </span>
                      </div>
                    ) : (
                      <img
                        src={campanha.imagem}
                        alt={`Imagem da campanha ${campanha.titulo}`}
                        loading="lazy"
                        decoding="async"
                      />
                    )}

                    <span className="campaign-badge">
                      {campanha.tag}
                    </span>

                    <span className="campaign-status-pill">
                      {campanha.status}
                    </span>
                  </div>

                  <div className="campaign-body">
                    <span className="campaign-ong">
                      {campanha.ong}
                    </span>

                    <h3>{campanha.titulo}</h3>

                    <p className="campaign-location">
                      {campanha.descricao}
                    </p>

                    <div className="campaign-info-row">
                      <span>🤝 {campanha.participacaoLabel}</span>
                    </div>

                    <div className="campaign-info-row">
                      <span>📍 {formatarLocal(campanha)}</span>
                    </div>

                    <div className="campaign-footer">
                      <strong>🗓️ {formatarPeriodo(campanha)}</strong>

                      <span className="campaign-cta">
                        Participar →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {carregandoCampanhas && (
            <p className="campaigns-status">
              Sincronizando campanhas...
            </p>
          )}
        </section>

        {/* 3. TRÊS JEITOS DE FAZER PONTE */}
        <section className="home-ways">
          <h2
            className={titulosAlternados.jeitos ? 'is-toggled' : ''}
            onMouseEnter={() => alternarTitulo('jeitos')}
            style={{ cursor: 'pointer' }}
          >
            TRÊS JEITOS DE <span>FAZER PONTE</span>
          </h2>

          <div className="ways-grid">
            <Link to="/campanhas?tipo=DOACOES" className="way-card">
              <img
                src={jeitodeajudar1}
                alt="Voluntários separando itens, alimentos e recursos para doação"
                loading="lazy"
                decoding="async"
              />

              <div className="way-overlay">
                <h3>DOE</h3>
                <p>Itens, alimentos ou recursos.</p>
              </div>
            </Link>

            <Link to="/campanhas?tipo=VOLUNTARIADO" className="way-card">
              <img
                src={jeitodeajudar2}
                alt="Grupo reunido em ação voluntária e comunitária"
                loading="lazy"
                decoding="async"
              />

              <div className="way-overlay">
                <h3>SEJA VOLUNTÁRIO</h3>
                <p>Doe seu tempo e talento.</p>
              </div>
            </Link>

            <Link to="/campanhas?busca=apadrinhamento" className="way-card">
              <img
                src={jeitodeajudar3}
                alt="Mentora e jovem conversando e estudando juntos em acompanhamento solidário"
                loading="lazy"
                decoding="async"
              />

              <div className="way-overlay">
                <h3>APADRINHE</h3>
                <p>Apadrinhe uma cartinha de Natal.</p>
              </div>
            </Link>
          </div>
        </section>

        {/* 4. PROBLEMÁTICA E SOLUÇÃO */}
        <section className="home-problem">
          <div className="problem-header">
            <span className="problem-eyebrow">
              POR QUE O FAZPONTE EXISTE
            </span>

            <h2
              className={titulosAlternados.problema ? 'is-toggled' : ''}
              onMouseEnter={() => alternarTitulo('problema')}
              style={{ cursor: 'pointer' }}
            >
              DA PROBLEMÁTICA
              <br />
              <span>À SOLUÇÃO.</span>
            </h2>

            <p>
              A vontade de ajudar existe. Mas nem sempre é fácil encontrar
              iniciativas que precisam de apoio ou pessoas dispostas a
              colaborar.
            </p>
          </div>

          <div className="problem-cards">
            <article className="problem-card">
              <span className="problem-card-label">
                O LADO DE QUEM QUER AJUDAR
              </span>

              <h3>PESSOAS QUEREM AJUDAR</h3>

              <p>
                Mas nem sempre sabem onde encontrar iniciativas confiáveis
                ou como participar de campanhas solidárias.
              </p>
            </article>

            <div className="problem-bridge" aria-hidden="true">
              <svg
                viewBox="0 0 120 80"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M8 58H112M15 58C25 58 29 20 60 20C91 20 95 58 105 58"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  d="M28 58V43M44 58V29M60 58V20M76 58V29M92 58V43"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M4 68H116"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <article className="problem-card">
              <span className="problem-card-label">
                O LADO DE QUEM PRECISA DE APOIO
              </span>

              <h3>ONGs PRECISAM DE APOIO</h3>

              <p>
                Mas enfrentam dificuldades para divulgar campanhas,
                organizar necessidades e alcançar pessoas dispostas a
                colaborar.
              </p>
            </article>
          </div>

          <div className="problem-solution">
            <span>A SOLUÇÃO</span>

            <h3>
              O FAZPONTE CONECTA
              <br />
              QUEM QUER AJUDAR A QUEM PRECISA.
            </h3>

            <p>
              Reunimos ONGs, campanhas e diferentes formas de participação
              em um só lugar. Assim, fica mais fácil descobrir iniciativas,
              conhecer suas necessidades e transformar a vontade de ajudar
              em ação.
            </p>

            <div className="problem-actions">
              <Link to="/campanhas" className="home-btn home-btn-dark">
                ENCONTRAR CAMPANHAS <span>↗</span>
              </Link>

              <Link to="/ongs" className="home-btn home-btn-light">
                CONHECER ONGS
              </Link>
            </div>
          </div>
        </section>

        {/* 5. BANNER DE IMPACTO */}
        <section className="home-fullbanner">
          <img
            src={ajudarnuncafoitaoperto}
            alt="Voluntários distribuindo doações e apoio solidário na comunidade"
            loading="lazy"
            decoding="async"
          />

          <div className="fullbanner-content">
            <span className="fullbanner-kicker">
              REDE SOLIDÁRIA FAZPONTE
            </span>

            <h2
              className={titulosAlternados.banner ? 'is-toggled' : ''}
              onMouseEnter={() => alternarTitulo('banner')}
              style={{ cursor: 'pointer' }}
            >
              AJUDAR
              <br />
              <span>NUNCA FOI</span>
              <br />
              <strong>TÃO PERTO.</strong>
            </h2>

            <div className="fullbanner-actions">
              <Link to="/campanhas" className="home-btn home-btn-primary">
                QUERO PARTICIPAR <span>↗</span>
              </Link>

              <Link to="/ongs" className="home-btn home-btn-light">
                CADASTRAR ONG
              </Link>
            </div>
          </div>
        </section>

        {/* 6. BUSCA POR CAMPANHA + MAPA */}
        <section className="home-cause-finder">
          <div className="finder-grid">
            <div className="finder-copy">
              <span className="finder-kicker">
                {carregandoCampanhas
                  ? 'CARREGANDO CAMPANHAS...'
                  : `${totalCampanhas} CAMPANHAS ABERTAS`}
              </span>

              <h2
                className={titulosAlternados.causa ? 'is-toggled' : ''}
                onMouseEnter={() => alternarTitulo('causa')}
                style={{ cursor: 'pointer' }}
              >
                ENCONTRE
                <br />
                SUA CAUSA.
              </h2>

              <form className="finder-search-box" onSubmit={handleBusca}>
                <input
                  type="text"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Ex.: agasalho, quentinhas, calçados, roupas, cestas"
                  aria-label="Busque por campanha, ONG ou necessidade"
                />

                <input
                  type="text"
                  value={cidadeFiltro}
                  onChange={(e) => setCidadeFiltro(e.target.value)}
                  placeholder="Sua cidade"
                  aria-label="Sua cidade"
                />

                <button type="submit">Buscar</button>
              </form>

              <div className="finder-chips">
                {CHIPS_CAMPANHAS.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    className="finder-chip"
                    onClick={() => handleChipBusca(chip.busca)}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="finder-media">
              <img
                src={encontresuacausa}
                alt="Voluntários organizando doações de alimentos e agasalhos"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>

          <div className="home-map-wrapper">
            <div className="home-map-heading">
              <span>ENCONTRE INICIATIVAS PERTO DE VOCÊ</span>

              <h3
                className={titulosAlternados.mapa ? 'is-toggled' : ''}
                onMouseEnter={() => alternarTitulo('mapa')}
                style={{ cursor: 'pointer' }}
              >
                A solidariedade está mais perto do que você imagina.
              </h3>

              <p>
                Explore o mapa e descubra ONGs com campanhas de agasalho,
                quentinhas, roupas, calçados, cestas básicas e Natal perto de
                você.
              </p>
            </div>

            <MapaOngs comTitulo={false} />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default Home