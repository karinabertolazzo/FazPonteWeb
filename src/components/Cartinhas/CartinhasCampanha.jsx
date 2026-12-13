import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { urlImagem } from '../../utils/campanhasUtils'
import {
  formatarTelefone,
  linkWhatsappTelefone,
  mensagemDeErro,
} from '../../utils/cartinhasUtils'
import './CartinhasCampanha.css'

// Lista de cartinhas na página da campanha (apadrinhamento de Natal).
// encerrada: true quando o prazo para participar já passou.
function CartinhasCampanha({ campanhaId, encerrada = false }) {
  const [cartinhas, setCartinhas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [falhou, setFalhou] = useState(false)

  const [escolhida, setEscolhida] = useState(null)
  const [telefone, setTelefone] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [resultado, setResultado] = useState(null)

  const navigate = useNavigate()
  const location = useLocation()

  async function carregar() {
    try {
      const resposta = await api.get(`/cartinhas/campanha/${campanhaId}`)
      setCartinhas(Array.isArray(resposta.data) ? resposta.data : [])
      setFalhou(false)
    } catch (error) {
      console.error('Erro ao carregar cartinhas:', error)
      setFalhou(true)
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campanhaId])

  // Disponíveis primeiro.
  const ordenadas = useMemo(() => {
    const peso = { DISPONIVEL: 0, APADRINHADA: 1, ENTREGUE: 2 }
    return [...cartinhas].sort(
      (a, b) => (peso[a.status] ?? 9) - (peso[b.status] ?? 9)
    )
  }, [cartinhas])

  const disponiveis = cartinhas.filter((c) => c.status === 'DISPONIVEL').length

  function quererApadrinhar(cartinha) {
    // Apadrinhar exige conta: manda para o login e volta para esta campanha.
    if (!localStorage.getItem('token')) {
      navigate('/login', {
        state: { from: { pathname: location.pathname } },
      })
      return
    }

    setErro('')
    setResultado(null)
    setTelefone('')
    setEscolhida(cartinha)
  }

  function fechar() {
    if (enviando) return
    setEscolhida(null)
    setResultado(null)
    setErro('')
  }

  async function confirmar(event) {
    event.preventDefault()
    setErro('')

    const digitos = telefone.replace(/\D/g, '')
    if (digitos.length < 10) {
      setErro('Informe seu telefone com DDD.')
      return
    }

    setEnviando(true)

    try {
      const resposta = await api.post(
        `/cartinhas/${escolhida.id}/apadrinhar`,
        { telefone: digitos }
      )
      setResultado(resposta.data)
      await carregar()
    } catch (error) {
      if (error.response?.status === 401) {
        // Sessão vencida: refaz o login e volta.
        localStorage.removeItem('token')
        navigate('/login', {
          state: { from: { pathname: location.pathname } },
        })
        return
      }

      setErro(
        mensagemDeErro(error, 'Não foi possível apadrinhar esta cartinha.')
      )
      carregar()
    } finally {
      setEnviando(false)
    }
  }

  if (carregando) return null

  if (falhou) {
    return (
      <section className="cc">
        <h2>Cartinhas de Natal</h2>
        <p className="cc-aviso">Não foi possível carregar as cartinhas agora.</p>
      </section>
    )
  }

  if (cartinhas.length === 0) {
    return (
      <section className="cc">
        <h2>Cartinhas de Natal</h2>
        <p className="cc-aviso">
          A ONG ainda não publicou as cartinhas. Volte em breve!
        </p>
      </section>
    )
  }

  const imagemEscolhida = escolhida ? urlImagem(escolhida.imagemUrl) : ''
  const whatsOng = resultado
    ? linkWhatsappTelefone(
        resultado.ongWhatsapp,
        `Olá! Apadrinhei a cartinha "${resultado.titulo}" pelo FazPonte.`
      )
    : ''

  return (
    <section className="cc">
      <div className="cc-topo">
        <h2>Cartinhas de Natal</h2>
        <span className="cc-contador">
          {disponiveis} de {cartinhas.length} disponíveis
        </span>
      </div>

      <p className="cc-explicacao">
        Escolha uma cartinha e realize o pedido de Natal de alguém. A ONG vai
        entrar em contato para combinar a entrega do presente.
      </p>

      <ul className="cc-grade">
        {ordenadas.map((cartinha) => {
          const imagem = urlImagem(cartinha.imagemUrl)
          const livre = cartinha.status === 'DISPONIVEL'

          return (
            <li
              key={cartinha.id}
              className={`cc-card ${livre ? '' : 'cc-card-indisponivel'}`}
            >
              <div className="cc-card-imagem">
                {imagem ? (
                  <img src={imagem} alt={cartinha.titulo} loading="lazy" />
                ) : (
                  <span aria-hidden="true">💌</span>
                )}
              </div>

              <div className="cc-card-corpo">
                <h3>{cartinha.titulo}</h3>

                {cartinha.mensagem && (
                  <p className="cc-card-texto">{cartinha.mensagem}</p>
                )}

                {cartinha.sugestaoPresente && (
                  <p className="cc-card-sugestao">
                    🎁 {cartinha.sugestaoPresente}
                  </p>
                )}

                {livre ? (
                  <button
                    type="button"
                    className="cc-botao"
                    onClick={() => quererApadrinhar(cartinha)}
                    disabled={encerrada}
                  >
                    {encerrada ? 'Participações encerradas' : 'Quero apadrinhar'}
                  </button>
                ) : (
                  <span className="cc-selo">
                    {cartinha.status === 'ENTREGUE'
                      ? '💜 Presente entregue'
                      : 'Já apadrinhada'}
                  </span>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      {escolhida && (
        <div className="cc-fundo" onClick={fechar} role="presentation">
          <div
            className="cc-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cc-modal-titulo"
            onClick={(e) => e.stopPropagation()}
          >
            {resultado ? (
              <>
                <h3 id="cc-modal-titulo">Cartinha apadrinhada! 💜</h3>
                <p>
                  Obrigado por fazer a ponte. A <strong>{resultado.ongNome}</strong>{' '}
                  vai entrar em contato pelo telefone{' '}
                  <strong>{formatarTelefone(telefone)}</strong> para combinar a
                  entrega do presente.
                </p>
                <p>
                  Se preferir, você também pode chamar a ONG agora e ver tudo em{' '}
                  <Link to="/minhas-cartinhas">Minhas cartinhas</Link>.
                </p>

                <div className="cc-modal-acoes">
                  {whatsOng && (
                    <a
                      href={whatsOng}
                      target="_blank"
                      rel="noreferrer"
                      className="cc-botao"
                    >
                      Falar com a ONG
                    </a>
                  )}
                  <button
                    type="button"
                    className="cc-botao-secundario"
                    onClick={fechar}
                  >
                    Fechar
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={confirmar}>
                <h3 id="cc-modal-titulo">Apadrinhar esta cartinha</h3>

                {imagemEscolhida && (
                  <img
                    src={imagemEscolhida}
                    alt={escolhida.titulo}
                    className="cc-modal-imagem"
                  />
                )}

                <p className="cc-modal-titulo-cartinha">{escolhida.titulo}</p>

                <label htmlFor="cc-telefone">
                  Seu telefone (com DDD)
                  <input
                    id="cc-telefone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="(11) 91234-5678"
                    value={telefone}
                    onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
                  />
                </label>

                <p className="cc-modal-privacidade">
                  Seu nome e telefone ficam visíveis <strong>apenas para a
                  ONG</strong>, para combinar a entrega do presente.
                </p>

                {erro && <p className="cc-erro">{erro}</p>}

                <div className="cc-modal-acoes">
                  <button
                    type="submit"
                    className="cc-botao"
                    disabled={enviando}
                  >
                    {enviando ? 'Confirmando...' : 'Confirmar apadrinhamento'}
                  </button>
                  <button
                    type="button"
                    className="cc-botao-secundario"
                    onClick={fechar}
                    disabled={enviando}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

export default CartinhasCampanha