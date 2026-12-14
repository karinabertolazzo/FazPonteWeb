import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import CartinhasCampanha from '../../components/Cartinhas/CartinhasCampanha'
import api from '../../services/api'
import {
  PARTICIPACAO_LABEL,
  formatarCategoria,
  formatarHorario,
  formatarLocal,
  formatarPeriodo,
  formatarPrazoParticipacao,
  linkWhatsapp,
  urlImagem,
} from '../../utils/campanhasUtils'
import './CampanhaDetalhes.css'

const IMAGEM_CAPA_PADRAO =
  'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=1400&h=650&fit=crop'

function iniciaisOng(nome) {
  if (!nome) return 'ONG'
  const partes = String(nome).trim().split(/\s+/)
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase()
  return `${partes[0][0] || ''}${partes[1][0] || ''}`.toUpperCase()
}

function CampanhaDetalhes() {
  const { id } = useParams()

  const [campanha, setCampanha] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [copiado, setCopiado] = useState(false)
  const [simulacaoAberta, setSimulacaoAberta] = useState(false)
  const [logoOng, setLogoOng] = useState('')
  const [logoQuebrada, setLogoQuebrada] = useState(false)

  const ongId = campanha?.ongId

  useEffect(() => {
    let ativo = true

    async function buscarCampanha() {
      try {
        setCarregando(true)
        setErro('')
        const resposta = await api.get(`/campanhas/${id}`)
        const dados = resposta.data?.data || resposta.data?.campanha || resposta.data
        if (ativo) {
          setCampanha(dados || null)
        }
      } catch {
        if (ativo) {
          setErro('Não foi possível carregar esta campanha.')
        }
      } finally {
        if (ativo) {
          setCarregando(false)
        }
      }
    }

    buscarCampanha()

    return () => {
      ativo = false
    }
  }, [id])

  // Busca a logo da ONG responsável (se não tiver, mostra as iniciais).
  useEffect(() => {
    setLogoQuebrada(false)

    if (!ongId) {
      setLogoOng('')
      return
    }

    let ativo = true

    api
      .get(`/ongs/${ongId}`)
      .then((resposta) => {
        if (ativo) setLogoOng(resposta.data?.logoUrl || '')
      })
      .catch(() => {
        if (ativo) setLogoOng('')
      })

    return () => {
      ativo = false
    }
  }, [ongId])

  async function compartilharCampanha() {
    const urlAtual = window.location.href
    const tituloCampanha = campanha?.titulo || 'Campanha FazPonte'

    try {
      if (navigator.share) {
        await navigator.share({
          title: tituloCampanha,
          text: campanha?.descricao || 'Confira esta campanha no FazPonte',
          url: urlAtual,
        })
        return
      }
    } catch {
      // ignora cancelamento do compartilhamento nativo
    }

    try {
      await navigator.clipboard.writeText(urlAtual)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2500)
    } catch {
      setCopiado(false)
    }
  }

  if (carregando) {
    return (
      <div className="fp-detalhe-wrapper">
        <Header />
        <main className="fp-detalhe-main">
          <p className="fp-detalhe-estado">Carregando campanha...</p>
        </main>
        <Footer />
      </div>
    )
  }

  if (erro || !campanha) {
    return (
      <div className="fp-detalhe-wrapper">
        <Header />
        <main className="fp-detalhe-main">
          <div className="fp-detalhe-estado fp-detalhe-estado--erro">
            <p>{erro || 'Campanha não encontrada.'}</p>
            <Link to="/campanhas" className="fp-detalhe-voltar-btn">
              ← Todas as campanhas
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const usaWhatsapp = campanha.tipoLocal === 'WHATSAPP'
  const linkZapContato = campanha.whatsapp ? linkWhatsapp(campanha.whatsapp) : ''
  const horario = formatarHorario(campanha)
  const prazo = formatarPrazoParticipacao(campanha)
  const prazoCurto = prazo ? prazo.replace('Participe até ', 'Até ') : ''
  const categoriaTexto = formatarCategoria(campanha.tipoCampanha)
  const participacaoTexto =
    PARTICIPACAO_LABEL[campanha.tipoParticipacao] || 'Doação e voluntariado'
  const localTexto = formatarLocal(campanha)
  const periodoTexto = formatarPeriodo(campanha)
  const nomeOng = campanha.ongNome || 'Organização parceira'
  const mostrarLogo = Boolean(logoOng) && !logoQuebrada
  const temCartinhas = campanha.tipoCampanha === 'APADRINHAMENTO_NATAL'

  return (
    <div className="fp-detalhe-wrapper">
      <Header />

      <main className="fp-detalhe-main">
        <div className="fp-detalhe-topbar">
          <Link to="/campanhas" className="fp-detalhe-breadcrumb">
            ← Todas as campanhas
          </Link>

          <span className="fp-detalhe-status-pill">
            ● CAMPANHA ATIVA
          </span>
        </div>

        <section className="fp-detalhe-hero">
          <img
            src={urlImagem(campanha.imagemUrl) || IMAGEM_CAPA_PADRAO}
            alt={campanha.titulo}
            className="fp-detalhe-hero-img"
          />

          <div className="fp-detalhe-hero-overlay">
            <div className="fp-detalhe-hero-inner">
              {ongId ? (
                <Link
                  to={`/ongs/${ongId}`}
                  className="fp-detalhe-ong-chip"
                  aria-label={`Ver o perfil da ONG ${nomeOng}`}
                >
                  <span className="fp-detalhe-ong-chip-avatar" aria-hidden="true">
                    {mostrarLogo ? (
                      <img
                        src={urlImagem(logoOng)}
                        alt=""
                        onError={() => setLogoQuebrada(true)}
                      />
                    ) : (
                      iniciaisOng(nomeOng)
                    )}
                  </span>
                  <span className="fp-detalhe-ong-chip-texto">
                    <small>ONG RESPONSÁVEL</small>
                    <strong>{nomeOng}</strong>
                  </span>
                  <span className="fp-detalhe-ong-chip-seta" aria-hidden="true">
                    Ver perfil ↗
                  </span>
                </Link>
              ) : (
                <div className="fp-detalhe-ong-chip fp-detalhe-ong-chip--estatico">
                  <span className="fp-detalhe-ong-chip-avatar" aria-hidden="true">
                    {iniciaisOng(nomeOng)}
                  </span>
                  <span className="fp-detalhe-ong-chip-texto">
                    <small>ONG RESPONSÁVEL</small>
                    <strong>{nomeOng}</strong>
                  </span>
                </div>
              )}

              <span className="fp-detalhe-hero-tag">
                ♡ {participacaoTexto.toUpperCase()}
              </span>

              <h1 className="fp-detalhe-titulo">{campanha.titulo}</h1>

              {campanha.descricao && (
                <p className="fp-detalhe-subtitulo">{campanha.descricao}</p>
              )}

              <div className="fp-detalhe-hero-meta">
                {localTexto && <span>📍 {localTexto}</span>}
              </div>
            </div>
          </div>
        </section>

        <section className="fp-detalhe-corpo">
          <div className="fp-detalhe-grid">
            <article className="fp-detalhe-principal">
              <span className="fp-detalhe-kicker">CADA GESTO IMPORTA</span>
              <h2 className="fp-detalhe-h2">
                SOBRE A <span>CAMPANHA</span>
              </h2>

              <p className="fp-detalhe-descricao">
                {campanha.descricao ||
                  'Participe desta iniciativa e ajude a transformar o dia a dia de quem precisa na comunidade.'}
              </p>

              <dl className="fp-detalhe-lista-info">
                <div className="fp-detalhe-info-item">
                  <dt>🎁 Tipo de campanha</dt>
                  <dd>{categoriaTexto}</dd>
                </div>

                <div className="fp-detalhe-info-item">
                  <dt>🤝 Como ajudar</dt>
                  <dd>{participacaoTexto}</dd>
                </div>

                <div className="fp-detalhe-info-item">
                  <dt>🗓️ Período</dt>
                  <dd>{periodoTexto}</dd>
                </div>

                {prazoCurto && (
                  <div className="fp-detalhe-info-item">
                    <dt>🕒 Prazo para participar</dt>
                    <dd>{prazoCurto}</dd>
                  </div>
                )}

                {horario && (
                  <div className="fp-detalhe-info-item">
                    <dt>⏰ Horário</dt>
                    <dd>{horario}</dd>
                  </div>
                )}

                <div className="fp-detalhe-info-item">
                  <dt>📍 Local</dt>
                  <dd>{localTexto}</dd>
                </div>

                {!usaWhatsapp && campanha.endereco && (
                  <div className="fp-detalhe-info-item">
                    <dt>🏠 Endereço</dt>
                    <dd>{campanha.endereco}</dd>
                  </div>
                )}

                {usaWhatsapp && campanha.whatsapp && (
                  <div className="fp-detalhe-info-item">
                    <dt>💬 WhatsApp</dt>
                    <dd>
                      {linkZapContato ? (
                        <a href={linkZapContato} target="_blank" rel="noreferrer">
                          {campanha.whatsapp}
                        </a>
                      ) : (
                        campanha.whatsapp
                      )}
                    </dd>
                  </div>
                )}
              </dl>
            </article>

            <aside className="fp-detalhe-sidebar" aria-label="Participar da campanha">
              <div className="fp-detalhe-acao-card">
                <span className="fp-detalhe-acao-icone" aria-hidden="true">🤝</span>

                <h2 className="fp-detalhe-acao-titulo">
                  SEU CUIDADO PODE
                  <br />
                  <span>FAZER A DIFERENÇA.</span>
                </h2>

                <p className="fp-detalhe-acao-texto">
                  Participe desta campanha e ajude a transformar um pedido em um momento especial.
                </p>

                {prazoCurto && (
                  <div className="fp-detalhe-prazo-box">
                    <span>🕒 Inscrições até</span>
                    <strong>{prazoCurto}</strong>
                  </div>
                )}

                <button
                  type="button"
                  className="fp-detalhe-btn-primario"
                  onClick={() => setSimulacaoAberta(true)}
                >
                  Quero participar ↗
                </button>

                <button
                  type="button"
                  className="fp-detalhe-btn-secundario"
                  onClick={compartilharCampanha}
                >
                  {copiado ? '✓ Link copiado!' : '⤴ Compartilhar campanha'}
                </button>

                <span className="fp-detalhe-acao-rodape">
                  Uma ponte entre você e quem precisa.
                </span>
              </div>
            </aside>
          </div>
        </section>

        {temCartinhas && (
          <CartinhasCampanha
            campanhaId={campanha.id || id}
            encerrada={prazo === 'Participações encerradas'}
          />
        )}

        <section className="fp-detalhe-cta-faixa">
          <div className="fp-detalhe-cta-inner">
            <div>
              <span>MAIS CAMINHOS PARA TRANSFORMAR</span>
              <h2>
                ENCONTRE SUA PRÓXIMA <span>PONTE.</span>
              </h2>
            </div>

            <Link to="/campanhas" className="fp-detalhe-cta-btn">
              Explorar campanhas ↗
            </Link>
          </div>
        </section>
      </main>

      {simulacaoAberta && (
        <div
          className="fp-detalhe-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-simulacao-whatsapp"
          onClick={() => setSimulacaoAberta(false)}
        >
          <div
            className="fp-detalhe-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="fp-detalhe-modal-topo">
              <h3 id="titulo-simulacao-whatsapp">
                SIMULANDO REDIRECIONAMENTO PARA WHATSAPP DA ONG
              </h3>
              <button
                type="button"
                className="fp-detalhe-modal-fechar"
                onClick={() => setSimulacaoAberta(false)}
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>

            <div className="fp-detalhe-contato-resumo">
              <p><strong>Organização:</strong> {nomeOng}</p>
              <p><strong>Campanha:</strong> {campanha.titulo}</p>
              {localTexto && <p><strong>Local:</strong> {localTexto}</p>}
            </div>

            <div className="fp-detalhe-modal-acoes">
              <button
                type="button"
                className="fp-detalhe-btn-secundario"
                onClick={() => setSimulacaoAberta(false)}
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}

export default CampanhaDetalhes