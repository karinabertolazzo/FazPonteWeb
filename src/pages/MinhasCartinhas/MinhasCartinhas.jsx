import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import ModalConfirmacao from '../../components/ModalConfirmacao/ModalConfirmacao'
import api from '../../services/api'
import { urlImagem } from '../../utils/campanhasUtils'
import {
  STATUS_CARTINHA,
  formatarDataHora,
  linkWhatsappTelefone,
  mensagemDeErro,
} from '../../utils/cartinhasUtils'
import './MinhasCartinhas.css'

function MinhasCartinhas() {
  const [cartinhas, setCartinhas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [paraDesistir, setParaDesistir] = useState(null)
  const [processando, setProcessando] = useState(false)

  async function carregar() {
    try {
      const resposta = await api.get('/cartinhas/minhas')
      setCartinhas(Array.isArray(resposta.data) ? resposta.data : [])
    } catch (error) {
      console.error('Erro ao carregar minhas cartinhas:', error)
      setErro(mensagemDeErro(error, 'Não foi possível carregar suas cartinhas.'))
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  async function desistir() {
    setProcessando(true)
    setErro('')
    setMensagem('')

    try {
      await api.post(`/cartinhas/${paraDesistir.id}/desistir`)
      setMensagem('Tudo bem! A cartinha voltou a ficar disponível para outra pessoa.')
      await carregar()
    } catch (error) {
      setErro(mensagemDeErro(error, 'Não foi possível desistir desta cartinha.'))
    } finally {
      setProcessando(false)
      setParaDesistir(null)
    }
  }

  return (
    <>
      <Header />

      <main className="mc">
        <h1>Minhas cartinhas</h1>
        <p className="mc-sub">
          Acompanhe as cartinhas que você apadrinhou e fale com a ONG para
          combinar a entrega.
        </p>

        {mensagem && <p className="mc-sucesso">{mensagem}</p>}
        {erro && <p className="mc-erro">{erro}</p>}

        {carregando ? (
          <p className="mc-sub">Carregando...</p>
        ) : cartinhas.length === 0 ? (
          <div className="mc-vazio">
            <p>Você ainda não apadrinhou nenhuma cartinha.</p>
            <Link to="/campanhas" className="mc-botao">
              Ver campanhas
            </Link>
          </div>
        ) : (
          <ul className="mc-lista">
            {cartinhas.map((cartinha) => {
              const imagem = urlImagem(cartinha.imagemUrl)
              const wa = linkWhatsappTelefone(
                cartinha.ongWhatsapp,
                `Olá! Apadrinhei a cartinha "${cartinha.titulo}" pelo FazPonte.`
              )

              return (
                <li key={cartinha.id} className="mc-item">
                  <div className="mc-imagem">
                    {imagem ? (
                      <img src={imagem} alt={cartinha.titulo} />
                    ) : (
                      <span>💌</span>
                    )}
                  </div>

                  <div className="mc-corpo">
                    <div className="mc-cabecalho">
                      <strong>{cartinha.titulo}</strong>
                      <span className={`mc-status mc-status-${cartinha.status}`}>
                        {STATUS_CARTINHA[cartinha.status] || cartinha.status}
                      </span>
                    </div>

                    <p className="mc-detalhe">
                      Campanha:{' '}
                      <Link to={`/campanhas/${cartinha.campanhaId}`}>
                        {cartinha.campanhaTitulo}
                      </Link>
                    </p>

                    <p className="mc-detalhe">
                      ONG: <strong>{cartinha.ongNome}</strong>
                      {cartinha.ongCidade && ` · ${cartinha.ongCidade}/${cartinha.ongEstado}`}
                    </p>

                    {cartinha.sugestaoPresente && (
                      <p className="mc-detalhe">🎁 {cartinha.sugestaoPresente}</p>
                    )}

                    {cartinha.dataApadrinhamento && (
                      <p className="mc-detalhe">
                        Apadrinhada em {formatarDataHora(cartinha.dataApadrinhamento)}
                      </p>
                    )}

                    <div className="mc-acoes">
                      {wa && cartinha.status === 'APADRINHADA' && (
                        <a href={wa} target="_blank" rel="noreferrer" className="mc-botao">
                          Falar com a ONG
                        </a>
                      )}

                      {cartinha.status === 'APADRINHADA' && (
                        <button
                          type="button"
                          className="mc-botao-secundario"
                          onClick={() => setParaDesistir(cartinha)}
                        >
                          Desistir
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </main>

      <Footer />

      <ModalConfirmacao
        aberto={Boolean(paraDesistir)}
        titulo="Desistir desta cartinha?"
        mensagem={`A cartinha "${paraDesistir?.titulo || ''}" volta a ficar disponível para outra pessoa apadrinhar.`}
        textoConfirmar="Sim, desistir"
        perigo
        carregando={processando}
        onConfirmar={desistir}
        onCancelar={() => setParaDesistir(null)}
      />
    </>
  )
}

export default MinhasCartinhas