import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import ModalConfirmacao from '../ModalConfirmacao/ModalConfirmacao'
import SeletorImagem from '../SeletorImagem/SeletorImagem'
import { urlImagem } from '../../utils/campanhasUtils'
import {
  STATUS_CARTINHA,
  enviarImagem,
  formatarDataHora,
  formatarTelefone,
  linkWhatsappTelefone,
  mensagemDeErro,
} from '../../utils/cartinhasUtils'
import './GerenciarCartinhas.css'

const FORM_VAZIO = {
  id: null,
  campanhaId: '',
  titulo: '',
  mensagem: '',
  sugestaoPresente: '',
  imagemUrl: '',
}

function diasAguardando(dataIso) {
  if (!dataIso) return null
  const data = new Date(dataIso)
  if (Number.isNaN(data.getTime())) return null
  const diffMs = Date.now() - data.getTime()
  const dias = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  return dias < 0 ? 0 : dias
}

function GerenciarCartinhas({ campanhas }) {
  const [cartinhas, setCartinhas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')
  const [imagensQuebradas, setImagensQuebradas] = useState({})

  const [formAberto, setFormAberto] = useState(false)
  const [form, setForm] = useState(FORM_VAZIO)
  const [arquivo, setArquivo] = useState(null)
  const [salvando, setSalvando] = useState(false)

  const [filtroStatus, setFiltroStatus] = useState('TODAS')
  const [paraExcluir, setParaExcluir] = useState(null)
  const [paraCancelar, setParaCancelar] = useState(null)
  const [paraEntregar, setParaEntregar] = useState(null)
  const [processando, setProcessando] = useState(false)

  const campanhasNatal = useMemo(
    () => campanhas.filter((c) => c.tipoCampanha === 'APADRINHAMENTO_NATAL'),
    [campanhas]
  )

  async function carregar() {
    try {
      const resposta = await api.get('/cartinhas/ong/minhas')
      setCartinhas(Array.isArray(resposta.data) ? resposta.data : [])
      setImagensQuebradas({})
    } catch (error) {
      console.error('Erro ao carregar cartinhas:', error)
      setErro(mensagemDeErro(error, 'Não foi possível carregar as cartinhas.'))
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  function avisar(texto) {
    setErro('')
    setMensagem(texto)
  }

  function falhar(error, padrao) {
    setMensagem('')
    setErro(mensagemDeErro(error, padrao))
  }

  function abrirEdicao(cartinha) {
    setForm({
      id: cartinha.id,
      campanhaId: cartinha.campanhaId,
      titulo: cartinha.titulo || '',
      mensagem: cartinha.mensagem || '',
      sugestaoPresente: cartinha.sugestaoPresente || '',
      imagemUrl: cartinha.imagemUrl || '',
    })
    setArquivo(null)
    setMensagem('')
    setErro('')
    setFormAberto(true)
  }

  function fecharForm() {
    setFormAberto(false)
    setForm(FORM_VAZIO)
    setArquivo(null)
  }

  function atualizarCampo(event) {
    const { name, value } = event.target
    setForm((atual) => ({ ...atual, [name]: value }))
  }

  async function salvar(event) {
    event.preventDefault()
    if (!form.id) return

    setMensagem('')
    setErro('')

    if (!form.titulo.trim()) {
      setErro('Informe o nome (e idade) de quem escreveu a cartinha. Ex.: "Maria, 8 anos".')
      return
    }

    if (!arquivo && !form.imagemUrl && !form.mensagem.trim()) {
      setErro('Envie a imagem da cartinha (ou escreva a mensagem).')
      return
    }

    setSalvando(true)

    try {
      let imagemUrl = form.imagemUrl

      if (arquivo) {
        try {
          imagemUrl = await enviarImagem(arquivo)
        } catch (error) {
          throw Object.assign(error, {
            mensagemPersonalizada:
              'Não foi possível enviar a imagem. Use JPG, PNG ou WebP de até 5 MB.',
          })
        }
      }

      const payload = {
        titulo: form.titulo.trim(),
        mensagem: form.mensagem.trim() || null,
        sugestaoPresente: form.sugestaoPresente.trim() || null,
        imagemUrl: imagemUrl || null,
      }

      await api.put(`/cartinhas/${form.id}`, payload)
      avisar('Cartinha atualizada!')

      fecharForm()
      await carregar()
    } catch (error) {
      falhar(
        error,
        error.mensagemPersonalizada || 'Não foi possível salvar a cartinha.'
      )
      if (error.mensagemPersonalizada) {
        setErro(error.mensagemPersonalizada)
      }
    } finally {
      setSalvando(false)
    }
  }

  async function executar(acao, sucesso, padrao, limpar) {
    setProcessando(true)

    try {
      await acao()
      avisar(sucesso)
      await carregar()
    } catch (error) {
      falhar(error, padrao)
    } finally {
      setProcessando(false)
      limpar(null)
    }
  }

  const confirmarExclusao = () =>
    executar(
      () => api.delete(`/cartinhas/${paraExcluir.id}`),
      'Cartinha excluída.',
      'Não foi possível excluir a cartinha.',
      setParaExcluir
    )

  const confirmarCancelamento = () =>
    executar(
      () => api.patch(`/cartinhas/${paraCancelar.id}/cancelar-apadrinhamento`),
      'Apadrinhamento cancelado. A cartinha voltou a ficar disponível.',
      'Não foi possível cancelar o apadrinhamento.',
      setParaCancelar
    )

  const confirmarEntrega = () =>
    executar(
      () => api.patch(`/cartinhas/${paraEntregar.id}/entregue`),
      'Cartinha marcada como entregue. Obrigado por fazer a ponte!',
      'Não foi possível marcar como entregue.',
      setParaEntregar
    )

  const contagem = useMemo(() => {
    const total = { TODAS: cartinhas.length, DISPONIVEL: 0, APADRINHADA: 0, ENTREGUE: 0 }
    cartinhas.forEach((c) => {
      if (total[c.status] !== undefined) total[c.status] += 1
    })
    return total
  }, [cartinhas])

  const visiveis =
    filtroStatus === 'TODAS'
      ? cartinhas
      : cartinhas.filter((c) => c.status === filtroStatus)

  const titulosCampanhas = useMemo(() => {
    const mapa = {}
    campanhas.forEach((c) => {
      mapa[c.id] = c.titulo
    })
    return mapa
  }, [campanhas])

  if (campanhasNatal.length === 0) {
    return (
      <div className="gc-vazio">
        <h3>Cartinhas de Natal</h3>
        <p>
          Para cadastrar cartinhas, crie uma campanha do tipo{' '}
          <strong>Apadrinhamento de Natal</strong>. As cartinhas ficam dentro
          dela.
        </p>
        <Link to="/cadastro-campanha" className="gc-botao-principal">
          + Nova campanha
        </Link>
      </div>
    )
  }

  return (
    <div className="gc">
      <div className="gc-topo">
        <div>
          <h3>Cartinhas de Natal</h3>
          <p className="gc-dica">
            Acompanhe quem já foi apadrinhado e quem ainda falta apadrinhar.
          </p>
        </div>
      </div>

      {mensagem && <p className="gc-sucesso">{mensagem}</p>}
      {erro && <p className="gc-erro">{erro}</p>}

      {formAberto && (
        <form className="gc-form" onSubmit={salvar}>
          <h4>Editar cartinha</h4>

          <label>
            Nome (e idade) de quem escreveu a cartinha
            <input
              name="titulo"
              value={form.titulo}
              onChange={atualizarCampo}
              maxLength={150}
              placeholder="Ex.: Maria, 8 anos"
              required
            />
          </label>

          <SeletorImagem
            id="imagem-cartinha"
            rotulo="Imagem da cartinha"
            arquivo={arquivo}
            urlAtual={form.imagemUrl}
            onArquivo={setArquivo}
            onRemoverAtual={() =>
              setForm((atual) => ({ ...atual, imagemUrl: '' }))
            }
            onErro={setErro}
          />

          <label>
            Mensagem (opcional)
            <textarea
              name="mensagem"
              rows={3}
              value={form.mensagem}
              onChange={atualizarCampo}
              placeholder="Se a imagem já tem o pedido, pode deixar em branco."
            />
          </label>

          <label>
            Sugestão de presente (opcional)
            <input
              name="sugestaoPresente"
              value={form.sugestaoPresente}
              onChange={atualizarCampo}
              placeholder="Ex.: Um tênis tamanho 30"
            />
          </label>

          <p className="gc-aviso">
            Por segurança, na imagem use só o primeiro nome e a idade da pessoa atendida. Não coloque sobrenome, endereço nem foto.
          </p>

          <div className="gc-form-acoes">
            <button type="submit" className="gc-botao-principal" disabled={salvando}>
              {salvando ? 'Salvando...' : 'Salvar alterações'}
            </button>
            <button
              type="button"
              className="gc-botao-secundario"
              onClick={fecharForm}
              disabled={salvando}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="gc-filtros" role="tablist" aria-label="Filtrar por status">
        {[
          ['TODAS', 'Todas'],
          ['DISPONIVEL', 'Disponíveis'],
          ['APADRINHADA', 'Apadrinhadas'],
          ['ENTREGUE', 'Entregues'],
        ].map(([valor, rotulo]) => (
          <button
            key={valor}
            type="button"
            role="tab"
            aria-selected={filtroStatus === valor}
            className={filtroStatus === valor ? 'ativo' : ''}
            onClick={() => setFiltroStatus(valor)}
          >
            {rotulo} ({contagem[valor]})
          </button>
        ))}
      </div>

      {carregando ? (
        <p className="gc-dica">Carregando cartinhas...</p>
      ) : visiveis.length === 0 ? (
        <p className="gc-dica">
          {cartinhas.length === 0
            ? 'Você ainda não cadastrou nenhuma cartinha.'
            : 'Nenhuma cartinha neste filtro.'}
        </p>
      ) : (
        <ul className="gc-lista">
          {visiveis.map((cartinha) => {
            const imagem = !imagensQuebradas[cartinha.id]
              ? urlImagem(cartinha.imagemUrl)
              : ''
            const dias = diasAguardando(cartinha.dataApadrinhamento)
            const telefoneFormatado = cartinha.padrinhoTelefone
              ? formatarTelefone(cartinha.padrinhoTelefone)
              : ''
            const wa = linkWhatsappTelefone(
              cartinha.padrinhoTelefone,
              `Olá, ${cartinha.padrinhoNome || ''}! Aqui é da ONG, sobre a cartinha de "${cartinha.titulo}".`
            )

            return (
              <li key={cartinha.id} className="gc-item">
                <div className="gc-item-imagem">
                  {imagem ? (
                    <img
                      src={imagem}
                      alt={cartinha.titulo}
                      onError={() =>
                        setImagensQuebradas((prev) => ({
                          ...prev,
                          [cartinha.id]: true,
                        }))
                      }
                    />
                  ) : (
                    <span>💌</span>
                  )}
                </div>

                <div className="gc-item-corpo">
                  <div className="gc-item-cabecalho">
                    <strong>Cartinha de {cartinha.titulo}</strong>
                    <span className={`gc-status gc-status-${cartinha.status}`}>
                      {STATUS_CARTINHA[cartinha.status] || cartinha.status}
                    </span>
                  </div>

                  <p className="gc-item-campanha">
                    {titulosCampanhas[cartinha.campanhaId] || cartinha.campanhaTitulo}
                  </p>

                  {cartinha.status === 'DISPONIVEL' && (
                    <p className="gc-item-detalhe">
                      Falta apadrinhar · Disponível para reserva
                    </p>
                  )}

                  {cartinha.sugestaoPresente && (
                    <p className="gc-item-detalhe">🎁 {cartinha.sugestaoPresente}</p>
                  )}

                  {cartinha.status !== 'DISPONIVEL' && (
                    <div className="gc-padrinho">
                      <div className="gc-padrinho-linha">
                        <div className="gc-padrinho-dado">
                          <strong>Padrinho(a):</strong>
                          <span>{cartinha.padrinhoNome || 'Padrinho(a)'}</span>
                        </div>

                        {cartinha.status === 'APADRINHADA' && dias !== null && (
                          <span className="gc-padrinho-espera">
                            Aguardando há {dias} {dias === 1 ? 'dia' : 'dias'}
                          </span>
                        )}
                      </div>

                      <div className="gc-padrinho-dado">
                        <strong>Telefone:</strong>
                        <span>{telefoneFormatado || 'Não informado'}</span>
                      </div>

                      {cartinha.dataApadrinhamento && (
                        <div className="gc-padrinho-data">
                          Reservada em {formatarDataHora(cartinha.dataApadrinhamento)}
                        </div>
                      )}

                      {wa && (
                        <div className="gc-padrinho-whatsapp-wrap">
                          <a
                            href={wa}
                            target="_blank"
                            rel="noreferrer"
                            className="gc-padrinho-whatsapp"
                          >
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path d="M20.52 3.48A11.82 11.82 0 0 0 12.07 0C5.5 0 .16 5.34.16 11.91c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.87 11.87 0 0 0 5.77 1.47h.01c6.57 0 11.91-5.34 11.91-11.91 0-3.18-1.24-6.17-3.47-8.43Zm-8.44 18.33h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.23-.37a9.85 9.85 0 0 1-1.51-5.23c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 7c0 5.45-4.44 9.89-9.9 9.89Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.1 3.21 5.1 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.89.12.58-.09 1.76-.72 2.01-1.41.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
                            </svg>
                            <span>Chamar no WhatsApp</span>
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="gc-item-acoes">
                    {cartinha.status === 'APADRINHADA' && (
                      <>
                        <button
                          type="button"
                          className="gc-botao-principal gc-pequeno"
                          onClick={() => setParaEntregar(cartinha)}
                        >
                          Marcar como entregue
                        </button>
                        <button
                          type="button"
                          className="gc-botao-secundario gc-pequeno"
                          onClick={() => setParaCancelar(cartinha)}
                        >
                          Cancelar apadrinhamento
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      className="gc-botao-secundario gc-pequeno"
                      onClick={() => abrirEdicao(cartinha)}
                    >
                      Editar
                    </button>

                    {cartinha.status !== 'APADRINHADA' && (
                      <button
                        type="button"
                        className="gc-botao-perigo gc-pequeno"
                        onClick={() => setParaExcluir(cartinha)}
                      >
                        Excluir
                      </button>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <ModalConfirmacao
        aberto={Boolean(paraCancelar)}
        titulo="Cancelar apadrinhamento?"
        mensagem={`A cartinha de "${paraCancelar?.titulo || ''}" deixa de ser de ${paraCancelar?.padrinhoNome || 'quem apadrinhou'} e volta a ficar disponível para a próxima pessoa.`}
        textoConfirmar="Sim, cancelar"
        perigo
        carregando={processando}
        onConfirmar={confirmarCancelamento}
        onCancelar={() => setParaCancelar(null)}
      />

      <ModalConfirmacao
        aberto={Boolean(paraEntregar)}
        titulo="Presente entregue?"
        mensagem={`Confirme que o presente da cartinha de "${paraEntregar?.titulo || ''}" já chegou até a ONG.`}
        textoConfirmar="Sim, foi entregue"
        carregando={processando}
        onConfirmar={confirmarEntrega}
        onCancelar={() => setParaEntregar(null)}
      />

      <ModalConfirmacao
        aberto={Boolean(paraExcluir)}
        titulo="Excluir cartinha?"
        mensagem={`A cartinha de "${paraExcluir?.titulo || ''}" deixará de aparecer no site.`}
        textoConfirmar="Sim, excluir"
        perigo
        carregando={processando}
        onConfirmar={confirmarExclusao}
        onCancelar={() => setParaExcluir(null)}
      />
    </div>
  )
}

export default GerenciarCartinhas