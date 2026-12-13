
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

// Aba "Cartinhas" do painel da ONG.
// campanhas: lista de campanhas da ONG (a mesma do painel).
function GerenciarCartinhas({ campanhas }) {
  const [cartinhas, setCartinhas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')

  const [formAberto, setFormAberto] = useState(false)
  const [form, setForm] = useState(FORM_VAZIO)
  const [arquivo, setArquivo] = useState(null)
  const [salvando, setSalvando] = useState(false)

  const [filtroStatus, setFiltroStatus] = useState('TODAS')
  const [paraExcluir, setParaExcluir] = useState(null)
  const [paraCancelar, setParaCancelar] = useState(null)
  const [paraEntregar, setParaEntregar] = useState(null)
  const [processando, setProcessando] = useState(false)

  // Só campanhas de apadrinhamento de Natal aceitam cartinhas.
  const campanhasNatal = useMemo(
    () => campanhas.filter((c) => c.tipoCampanha === 'APADRINHAMENTO_NATAL'),
    [campanhas]
  )

  const campanhasAtivasNatal = campanhasNatal.filter(
    (c) => c.status === 'ATIVA'
  )

  async function carregar() {
    try {
      const resposta = await api.get('/cartinhas/ong/minhas')
      setCartinhas(Array.isArray(resposta.data) ? resposta.data : [])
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

  function abrirNova() {
    setForm({
      ...FORM_VAZIO,
      campanhaId: campanhasAtivasNatal[0]?.id || '',
    })
    setArquivo(null)
    setMensagem('')
    setErro('')
    setFormAberto(true)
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
    setMensagem('')
    setErro('')

    if (!form.titulo.trim()) {
      setErro('Informe um título para a cartinha. Ex.: "Cartinha do João, 8 anos".')
      return
    }

    if (!form.id && !form.campanhaId) {
      setErro('Escolha a campanha da cartinha.')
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

      if (form.id) {
        await api.put(`/cartinhas/${form.id}`, payload)
        avisar('Cartinha atualizada!')
      } else {
        await api.post(`/cartinhas/campanha/${form.campanhaId}`, payload)
        avisar('Cartinha cadastrada e já disponível para apadrinhamento!')
      }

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

  // ---------- sem campanha de Natal ainda ----------
  if (campanhasNatal.length === 0) {
    return (
      <div className="gc-vazio">
        <h3>Cartinhas de Natal</h3>
        <p>
          Para cadastrar cartinhas, primeiro crie uma campanha do tipo{' '}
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
            Cadastre as cartinhas em imagem. Quem apadrinha precisa estar
            logado, e você vê o nome e o telefone da pessoa aqui.
          </p>
        </div>

        {!formAberto && (
          <button
            type="button"
            className="gc-botao-principal"
            onClick={abrirNova}
            disabled={campanhasAtivasNatal.length === 0}
            title={
              campanhasAtivasNatal.length === 0
                ? 'Ative uma campanha de apadrinhamento para cadastrar cartinhas.'
                : undefined
            }
          >
            + Nova cartinha
          </button>
        )}
      </div>

      {mensagem && <p className="gc-sucesso">{mensagem}</p>}
      {erro && <p className="gc-erro">{erro}</p>}

      {formAberto && (
        <form className="gc-form" onSubmit={salvar}>
          <h4>{form.id ? 'Editar cartinha' : 'Nova cartinha'}</h4>

          {!form.id && (
            <label>
              Campanha
              <select
                name="campanhaId"
                value={form.campanhaId}
                onChange={atualizarCampo}
              >
                {campanhasAtivasNatal.map((campanha) => (
                  <option key={campanha.id} value={campanha.id}>
                    {campanha.titulo}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label>
            Título
            <input
              name="titulo"
              value={form.titulo}
              onChange={atualizarCampo}
              maxLength={150}
              placeholder='Ex.: Cartinha do João, 8 anos'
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
            Por segurança, na imagem use só o primeiro nome e a idade. Não
            coloque sobrenome, endereço nem foto da criança.
          </p>

          <div className="gc-form-acoes">
            <button type="submit" className="gc-botao-principal" disabled={salvando}>
              {salvando ? 'Salvando...' : form.id ? 'Salvar alterações' : 'Cadastrar cartinha'}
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
            const imagem = urlImagem(cartinha.imagemUrl)
            const wa = linkWhatsappTelefone(
              cartinha.padrinhoTelefone,
              `Olá, ${cartinha.padrinhoNome || ''}! Aqui é da ONG, sobre a cartinha "${cartinha.titulo}".`
            )

            return (
              <li key={cartinha.id} className="gc-item">
                <div className="gc-item-imagem">
                  {imagem ? (
                    <img src={imagem} alt={cartinha.titulo} />
                  ) : (
                    <span>💌</span>
                  )}
                </div>

                <div className="gc-item-corpo">
                  <div className="gc-item-cabecalho">
                    <strong>{cartinha.titulo}</strong>
                    <span className={`gc-status gc-status-${cartinha.status}`}>
                      {STATUS_CARTINHA[cartinha.status] || cartinha.status}
                    </span>
                  </div>

                  <p className="gc-item-campanha">
                    {titulosCampanhas[cartinha.campanhaId] || cartinha.campanhaTitulo}
                  </p>

                  {cartinha.sugestaoPresente && (
                    <p className="gc-item-detalhe">🎁 {cartinha.sugestaoPresente}</p>
                  )}

                  {cartinha.status !== 'DISPONIVEL' && (
                    <div className="gc-padrinho">
                      <strong>Padrinho(a):</strong> {cartinha.padrinhoNome}
                      <br />
                      <strong>Telefone:</strong>{' '}
                      {formatarTelefone(cartinha.padrinhoTelefone)}
                      {cartinha.dataApadrinhamento && (
                        <>
                          <br />
                          <small>
                            Apadrinhada em {formatarDataHora(cartinha.dataApadrinhamento)}
                          </small>
                        </>
                      )}
                      {wa && (
                        <>
                          <br />
                          <a href={wa} target="_blank" rel="noreferrer">
                            Chamar no WhatsApp
                          </a>
                        </>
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
        mensagem={`A cartinha "${paraCancelar?.titulo || ''}" deixa de ser de ${paraCancelar?.padrinhoNome || 'quem apadrinhou'} e volta a ficar disponível para a próxima pessoa.`}
        textoConfirmar="Sim, cancelar"
        perigo
        carregando={processando}
        onConfirmar={confirmarCancelamento}
        onCancelar={() => setParaCancelar(null)}
      />

      <ModalConfirmacao
        aberto={Boolean(paraEntregar)}
        titulo="Presente entregue?"
        mensagem={`Confirme que o presente da cartinha "${paraEntregar?.titulo || ''}" já chegou até a ONG.`}
        textoConfirmar="Sim, foi entregue"
        carregando={processando}
        onConfirmar={confirmarEntrega}
        onCancelar={() => setParaEntregar(null)}
      />

      <ModalConfirmacao
        aberto={Boolean(paraExcluir)}
        titulo="Excluir cartinha?"
        mensagem={`A cartinha "${paraExcluir?.titulo || ''}" deixará de aparecer no site.`}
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