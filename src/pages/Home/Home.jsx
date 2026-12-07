
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import NearbyMap from '../../components/NearbyMap/NearbyMap'
import hero1 from '../../assets/hero1.jpg'
import hero2 from '../../assets/hero2.jpg'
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

const IMAGEM_PADRAO =
  'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=800&h=550&fit=crop'

const IMAGENS_POR_TIPO = {
  ARRECADACAO_ROUPAS:
    'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=700&h=480&fit=crop',
  ARRECADACAO_AGASALHOS:
    'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=700&h=480&fit=crop',
  DISTRIBUICAO_QUENTINHAS:
    'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=700&h=480&fit=crop',
  DISTRIBUICAO_CALCADOS:
    'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=700&h=480&fit=crop',
  CESTAS_BASICAS:
    'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=700&h=480&fit=crop',
  APADRINHAMENTO_NATAL:
    'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=700&h=480&fit=crop',
}

const CAMPANHAS_MOCADAS = [
  {
    id: 'mock-natal-amigos-da-rua',
    origem: 'MOCK',
    tag: 'APADRINHAMENTO',
    status: 'ATIVA',
    ong: 'Amigos da Rua',
    titulo: 'APADRINHAMENTO DE NATAL',
    descricao:
      'Adote uma cartinha de Natal e leve carinho e presentes para quem mais precisa.',
    participacaoLabel: 'Doação e Voluntariado',
    cidade: '',
    endereco: '',
    modalidade: 'EVENTO_VARIOS_DIAS',
    dataInicio: '2026-12-01',
    dataFim: '2026-12-23',
    imagem: IMAGENS_POR_TIPO.APADRINHAMENTO_NATAL,
  },
  {
    id: 'mock-agasalho',
    origem: 'MOCK',
    tag: 'AGASALHOS',
    status: 'ATIVA',
    ong: 'Casa Esperança',
    titulo: 'CAMPANHA DE AGASALHO',
    descricao: 'Arrecadação de casacos e cobertores para enfrentar o frio.',
    participacaoLabel: 'Doação',
    cidade: '',
    endereco: '',
    modalidade: 'EVENTO_VARIOS_DIAS',
    dataInicio: '2026-12-01',
    dataFim: '2026-12-29',
    imagem: IMAGENS_POR_TIPO.ARRECADACAO_AGASALHOS,
  },
  {
    id: 'mock-quentinhas',
    origem: 'MOCK',
    tag: 'QUENTINHAS',
    status: 'ATIVA',
    ong: 'Mãos que Alimentam',
    titulo: 'DISTRIBUIÇÃO DE QUENTINHAS',
    descricao:
      'Preparo e entrega de refeições quentes para pessoas em vulnerabilidade.',
    participacaoLabel: 'Voluntariado',
    cidade: '',
    endereco: '',
    modalidade: 'EVENTO_VARIOS_DIAS',
    dataInicio: '2026-12-03',
    dataFim: '2026-12-28',
    imagem: IMAGENS_POR_TIPO.DISTRIBUICAO_QUENTINHAS,
  },
  {
    id: 'mock-cestas',
    origem: 'MOCK',
    tag: 'CESTAS BÁSICAS',
    status: 'ATIVA',
    ong: 'Rede Prato Cheio',
    titulo: 'DISTRIBUIÇÃO DE CESTAS BÁSICAS',
    descricao:
      'Montagem e entrega de cestas básicas para famílias da região.',
    participacaoLabel: 'Doação e Voluntariado',
    cidade: '',
    endereco: '',
    modalidade: 'EVENTO_VARIOS_DIAS',
    dataInicio: '2026-12-02',
    dataFim: '2026-12-22',
    imagem: IMAGENS_POR_TIPO.CESTAS_BASICAS,
  },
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
  return {
    id: `api-${item.id}`,
    origem: 'API',
    tag: formatarTipoCampanha(item.tipoCampanha),
    status: item.status || 'ATIVA',
    ong: item.ongNome || 'ONG Parceira',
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
    imagem: item.imagemUrl || IMAGEM_PADRAO,
  }
}

function mesclarCampanhas(campanhasApi) {
  const combinadas = [...campanhasApi]

  for (const mock of CAMPANHAS_MOCADAS) {
    if (combinadas.length >= 4) break

    const jaExisteTitulo = combinadas.some(
      (campanha) =>
        campanha.titulo.toLowerCase() === mock.titulo.toLowerCase()
    )

    if (!jaExisteTitulo) {
      combinadas.push(mock)
    }
  }

  return combinadas.slice(0, 4)
}

function Home() {
  const navigate = useNavigate()

  const [busca, setBusca] = useState('')
  const [cidadeFiltro, setCidadeFiltro] = useState('')
  const [campanhas, setCampanhas] = useState(CAMPANHAS_MOCADAS)
  const [totalCampanhas, setTotalCampanhas] = useState(0)
  const [carregandoCampanhas, setCarregandoCampanhas] = useState(true)

  const [titulosAlternados, setTitulosAlternados] = useState({
    hero: false,
    campanhas: false,
    jeitos: false,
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

        const res = await fetch(endpoint, {
          signal: controller.signal,
          headers: { accept: '*/*' },
        })

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`)
        }

        const data = await res.json()
        const listaBruta = Array.isArray(data) ? data : []

        const ativasApi = listaBruta.filter(
          (item) =>
            item?.ativo !== false &&
            item?.status !== 'ENCERRADA'
        )

        const normalizadasApi = ativasApi.map(normalizarCampanhaApi)

        setCampanhas(mesclarCampanhas(normalizadasApi))
        setTotalCampanhas(ativasApi.length)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setCampanhas(CAMPANHAS_MOCADAS)
          setTotalCampanhas(0)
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
                <span>SEJA A PONTE</span>
                <br />
                ENTRE A VONTADE
                <br />E A <span className="hero-outline-word">MUDANÇA.</span>
              </h1>

              <p>
                ONGs publicam campanhas. Você escolhe como ajudar — doando,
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

        {/* 2. CAMPANHAS EM DESTAQUE */}
        <section className="home-campaigns">
          <div className="campaigns-header">
            <div>
              <span className="campaigns-kicker">AGORA MESMO</span>

              <h2
                className={titulosAlternados.campanhas ? 'is-toggled' : ''}
                onMouseEnter={() => alternarTitulo('campanhas')}
                style={{ cursor: 'pointer' }}
              >
                CAMPANHAS <span>EM DESTAQUE</span>
              </h2>
            </div>

            <Link to="/campanhas" className="campaigns-all-btn">
              VER TODAS
            </Link>
          </div>

          <div className="campaigns-grid">
            {campanhas.map((campanha) => (
              <Link
                key={campanha.id}
                to={
                  campanha.origem === 'API'
                    ? `/campanhas/${campanha.id.replace('api-', '')}`
                    : '/campanhas'
                }
                className="campaign-card"
              >
                <div className="campaign-media">
                  <img
                    src={campanha.imagem}
                    alt={campanha.titulo}
                    loading="lazy"
                    decoding="async"
                  />

                  <span className="campaign-badge">
                    {campanha.tag}
                  </span>

                  {' '}

                  <span className="campaign-status-pill">
                    {campanha.status}
                  </span>
                </div>

                <div className="campaign-body">
                  <span className="campaign-ong">
                    {campanha.ong} • {campanha.origem}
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
            <Link
              to="/campanhas?tipo=DOACOES"
              className="way-card"
            >
              <img
                src="https://images.unsplash.com/photo-1593113598332-cd288d649433?w=800&h=600&fit=crop"
                alt="Voluntários separando itens, alimentos e recursos para doação"
                loading="lazy"
                decoding="async"
              />

              <div className="way-overlay">
                <h3>DOE</h3>
                <p>Itens, alimentos ou recursos.</p>
              </div>
            </Link>

            <Link
              to="/campanhas?tipo=VOLUNTARIADO"
              className="way-card"
            >
              <img
                src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&h=600&fit=crop"
                alt="Grupo reunido em ação voluntária e comunitária"
                loading="lazy"
                decoding="async"
              />

              <div className="way-overlay">
                <h3>SEJA VOLUNTÁRIO</h3>
                <p>Doe seu tempo e talento.</p>
              </div>
            </Link>

            <Link
              to="/campanhas?busca=apadrinhamento"
              className="way-card"
            >
              <img
                src="https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=800&h=600&fit=crop"
                alt="Mãos segurando um broto verde simbolizando acompanhamento e cuidado"
                loading="lazy"
                decoding="async"
              />

              <div className="way-overlay">
                <h3>APADRINHE</h3>
                <p>Acompanhe alguém de perto.</p>
              </div>
            </Link>
          </div>
        </section>

        {/* 4. BANNER DE IMPACTO */}
        <section className="home-fullbanner">
          <img
            src="https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=1600&h=900&fit=crop"
            alt="Comunidade unida em campanhas solidárias e apoio social"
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

        {/* 5. BUSCA POR CAMPANHA + MAPA */}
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

              <form
                className="finder-search-box"
                onSubmit={handleBusca}
              >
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
                src="https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=1000&h=800&fit=crop"
                alt="Mãos unidas em solidariedade para apoiar campanhas sociais"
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

            <NearbyMap />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default Home
