import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import api from '../../services/api'
import { normalizarOngApi } from '../../utils/ongsUtils'
import {
  PARTICIPACAO_LABEL,
  formatarPrazoParticipacao,
  resumirTexto,
  urlImagem,
} from '../../utils/campanhasUtils'
import './OngDetalhes.css'

function montarLinkWhatsApp(telefone, nomeOng) {
  const digitos = String(telefone || '').replace(/\D/g, '')
  const numeroFormatado =
    digitos.startsWith('55') && digitos.length >= 12
      ? digitos
      : digitos.length >= 10
      ? `55${digitos}`
      : ''

  if (!numeroFormatado) return ''

  const texto = encodeURIComponent(
    `Olá! Vi o perfil da ${nomeOng} no FazPonte e gostaria de falar com vocês.`
  )
  return `https://wa.me/${numeroFormatado}?text=${texto}`
}

function IconeWhatsApp() {
  return (
    <svg
      className="fp-ong-wpp-icon"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.31-1.65a11.86 11.86 0 0 0 5.75 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.44ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.27c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.89 7c0 5.46-4.44 9.89-9.9 9.89Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
    </svg>
  )
}

function OngDetalhes() {
  const { id } = useParams()

  const [ong, setOng] = useState(null)
  const [campanhasOng, setCampanhasOng] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erroNaoEncontrada, setErroNaoEncontrada] = useState(false)
  const [erroLogoSidebar, setErroLogoSidebar] = useState(false)

  useEffect(() => {
    setErroLogoSidebar(false)
  }, [id, ong?.imagem])

  useEffect(() => {
    let ativo = true

    async function carregarDadosOng() {
      setCarregando(true)
      setErroNaoEncontrada(false)

      try {
        const [resOng, resCampanhas] = await Promise.allSettled([
          api.get(`/ongs/${id}`),
          api.get('/campanhas'),
        ])

        if (!ativo) return

        if (resOng.status !== 'fulfilled' || !resOng.value?.data) {
          setOng(null)
          setCampanhasOng([])
          setErroNaoEncontrada(true)
          return
        }

        const bruto =
          resOng.value.data?.data ||
          resOng.value.data?.ong ||
          resOng.value.data
        const dadosOng = normalizarOngApi(bruto)

        let listaCampanhas = []
        if (resCampanhas.status === 'fulfilled') {
          const brutoCamp = resCampanhas.value?.data
          const todasCampanhas = Array.isArray(brutoCamp)
            ? brutoCamp
            : Array.isArray(brutoCamp?.data)
            ? brutoCamp.data
            : Array.isArray(brutoCamp?.campanhas)
            ? brutoCamp.campanhas
            : []

          const filtradas = todasCampanhas.filter(
            (c) =>
              c?.ativo !== false &&
              (String(c.ongId) === String(id) ||
                String(c.ong?.id) === String(id) ||
                String(c.ongNome || '').toUpperCase() === dadosOng.nome)
          )

          listaCampanhas = filtradas.map((c) => {
            const imgBruta = String(c.imagemUrl || c.imagem || '').trim()
            return {
              id: String(c.id),
              titulo: String(c.titulo || 'CAMPANHA').toUpperCase(),
              ongNome: dadosOng.nome,
              tipoParticipacao: c.tipoParticipacao,
              descricao: resumirTexto(c.descricao, 135),
              prazo: formatarPrazoParticipacao(c),
              imagem: imgBruta ? urlImagem(imgBruta) : '',
            }
          })
        }

        setOng({
          ...dadosOng,
          campanhasAtivasCount: listaCampanhas.length,
          campanhasCount: Math.max(
            dadosOng.campanhasCount,
            listaCampanhas.length
          ),
        })
        setCampanhasOng(listaCampanhas)
      } catch {
        if (ativo) {
          setOng(null)
          setCampanhasOng([])
          setErroNaoEncontrada(true)
        }
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    carregarDadosOng()
    return () => {
      ativo = false
    }
  }, [id])

  if (carregando) {
    return (
      <div className="fp-ong-detalhe-wrapper">
        <Header />
        <main className="fp-ong-detalhe-main">
          <p className="fp-ong-estado">Carregando perfil da ONG...</p>
        </main>
        <Footer />
      </div>
    )
  }

  if (erroNaoEncontrada || !ong) {
    return (
      <div className="fp-ong-detalhe-wrapper">
        <Header />
        <main className="fp-ong-detalhe-main">
          <div className="fp-ong-estado">
            <p>Não foi possível encontrar o perfil desta ONG.</p>
            <Link to="/ongs" className="fp-ong-voltar-btn">
              ← Voltar para todas as ONGs
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const linkWhatsApp = montarLinkWhatsApp(ong.telefone, ong.nome)
  const temLogoPerfil = Boolean(ong.imagem) && !erroLogoSidebar

  return (
    <div className="fp-ong-detalhe-wrapper">
      <Header />

      <main className="fp-ong-detalhe-main">
        {/* 1. Barra superior */}
        <div className="fp-ong-topbar">
          <Link to="/ongs" className="fp-ong-breadcrumb">
            ← Todas as ONGs
          </Link>

          <span className="fp-ong-badge-topo">
            ORGANIZAÇÃO VERIFICADA · FAZPONTE
          </span>
        </div>

        {/* 2. Hero da ONG */}
        <section className="fp-ong-hero">
          {!ong.isLogo && ong.imagem && (
            <img
              src={ong.imagem}
              alt={ong.nome}
              className="fp-ong-hero-img"
            />
          )}
          <div className="fp-ong-hero-overlay">
            <div className="fp-ong-hero-inner">
              <div
                className={`fp-ong-hero-logo ${
                  temLogoPerfil ? 'fp-ong-hero-logo--img' : ''
                }`}
                aria-hidden={!temLogoPerfil}
              >
                {temLogoPerfil ? (
                  <img
                    src={ong.imagem}
                    alt={`Logo da ${ong.nome}`}
                    onError={() => setErroLogoSidebar(true)}
                  />
                ) : (
                  ong.iniciais
                )}
              </div>

              <div className="fp-ong-hero-texto">
                <div className="fp-ong-hero-tags">
                  {ong.causa && (
                    <span className="fp-ong-tag fp-ong-tag--destaque">
                      ♡ {ong.causa}
                    </span>
                  )}
                  {ong.cidade && (
                    <span className="fp-ong-tag">📍 {ong.cidade}</span>
                  )}
                  <span className="fp-ong-tag fp-ong-tag--ok">
                    ✓ ONG verificada
                  </span>
                </div>

                <h1 className="fp-ong-titulo">{ong.nome}</h1>

                {ong.descricao && (
                  <p className="fp-ong-subtitulo">{ong.descricao}</p>
                )}

                <div className="fp-ong-hero-acoes">
                  <a
                    href="#campanhas-da-ong"
                    className="fp-ong-btn fp-ong-btn--primario"
                  >
                    Ver campanhas <span aria-hidden="true">↓</span>
                  </a>

                  {linkWhatsApp && (
                    <a
                      href={linkWhatsApp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="fp-ong-btn fp-ong-btn--whats"
                    >
                      <IconeWhatsApp />
                      <span>Fale conosco</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Barra de métricas */}
        <section className="fp-ong-stats-bar" aria-label="Estatísticas da ONG">
          <div className="fp-ong-stats-grid fp-ong-stats-grid--duas">
            <div className="fp-ong-stat-item">
              <span>📢 CAMPANHAS ATIVAS</span>
              <strong>{ong.campanhasAtivasCount}</strong>
            </div>

            <div className="fp-ong-stat-item">
              <span>♡ CAMPANHAS PUBLICADAS</span>
              <strong>{ong.campanhasCount}</strong>
            </div>
          </div>
        </section>

        {/* 4. Conheça nossa história + Card lateral Informações da ONG */}
        <section className="fp-ong-historia-section">
          <div className="fp-ong-historia-grid">
            <div className="fp-ong-historia-texto">
              <span className="fp-ong-kicker">
                PESSOAS, CUIDADO E TRANSFORMAÇÃO
              </span>
              <h2>
                CONHEÇA NOSSA <span>HISTÓRIA.</span>
              </h2>

              <p>
                {ong.historia ||
                  ong.descricao ||
                  'Esta organização faz parte da rede FazPonte conectando doadores e voluntários a causas sociais.'}
              </p>

              <blockquote className="fp-ong-quote">
                <span aria-hidden="true">♡</span>
                <p>
                  Cada pessoa que chega fortalece nossa rede. Cada gesto de
                  cuidado abre um novo caminho.
                </p>
              </blockquote>
            </div>

            <aside className="fp-ong-sidebar" aria-label="Informações da ONG">
              <div className="fp-ong-info-card">
                <div className="fp-ong-info-header">
                  <div
                    className={`fp-ong-avatar-quadrado ${
                      temLogoPerfil ? 'fp-ong-avatar-quadrado--logo' : ''
                    }`}
                    aria-hidden={!temLogoPerfil}
                  >
                    {temLogoPerfil ? (
                      <img
                        src={ong.imagem}
                        alt={`Logo da ${ong.nome}`}
                        onError={() => setErroLogoSidebar(true)}
                      />
                    ) : (
                      ong.iniciais
                    )}
                  </div>
                  <h3>INFORMAÇÕES DA ONG</h3>
                </div>

                <dl className="fp-ong-info-lista">
                  <div>
                    <dt>📍 Localização</dt>
                    <dd>{ong.cidade || 'Não informado'}</dd>
                  </div>

                  <div>
                    <dt>📞 Telefone</dt>
                    <dd>{ong.telefone || 'Não informado'}</dd>
                  </div>

                  <div>
                    <dt>✉️ E-mail</dt>
                    <dd>{ong.email || 'Não informado'}</dd>
                  </div>
                </dl>

                {linkWhatsApp && (
                  <a
                    href={linkWhatsApp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fp-ong-wpp-btn"
                  >
                    <IconeWhatsApp />
                    <span>Fale conosco</span>
                  </a>
                )}
              </div>
            </aside>
          </div>
        </section>

        {/* 5. Campanhas ativas da ONG */}
        <section id="campanhas-da-ong" className="fp-ong-campanhas-section">
          <div className="fp-ong-campanhas-header">
            <div>
              <span className="fp-ong-kicker">FAÇA PARTE DESSA HISTÓRIA</span>
              <h2>
                CAMPANHAS <span>ATIVAS.</span>
              </h2>
            </div>

            <span className="fp-ong-campanhas-contador">
              {campanhasOng.length === 1
                ? '1 campanha para participar'
                : `${campanhasOng.length} campanhas para participar`}
            </span>
          </div>

          {campanhasOng.length === 0 ? (
            <div className="fp-ong-campanhas-vazio">
              <p>Esta ONG ainda não possui campanhas ativas no momento.</p>
            </div>
          ) : (
            <div className="fp-ong-campanhas-grid">
              {campanhasOng.map((camp) => (
                <article key={camp.id} className="fp-ong-camp-card">
                  <div className="fp-ong-camp-media">
                    {camp.imagem ? (
                      <img
                        src={camp.imagem}
                        alt={camp.titulo}
                        loading="lazy"
                      />
                    ) : (
                      <div
                        className="fp-ong-camp-placeholder"
                        aria-hidden="true"
                      >
                        {ong.iniciais}
                      </div>
                    )}
                    <span className="fp-ong-camp-badge">
                      {PARTICIPACAO_LABEL[camp.tipoParticipacao] || 'DOAÇÃO'}
                    </span>
                  </div>

                  <div className="fp-ong-camp-body">
                    <span className="fp-ong-camp-org">{camp.ongNome}</span>
                    <h3>{camp.titulo}</h3>
                    <p className="fp-ong-camp-desc">{camp.descricao}</p>

                    {camp.prazo && (
                      <span className="fp-ong-camp-prazo">{camp.prazo}</span>
                    )}

                    <Link
                      to={`/campanhas/${camp.id}`}
                      className="fp-ong-camp-btn"
                    >
                      Conhecer campanha <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 6. Faixa laranja inferior */}
        <section className="fp-ong-cta-banner">
          <div className="fp-ong-cta-inner">
            <h2>
              SUA ONG <span>TAMBÉM</span>
              <br />
              PODE ESTAR AQUI.
            </h2>

            <Link to="/cadastro" className="fp-ong-cta-btn">
              CADASTRAR MINHA ONG <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default OngDetalhes