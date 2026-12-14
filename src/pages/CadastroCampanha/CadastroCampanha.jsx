import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../services/api'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import { urlImagem } from '../../utils/campanhasUtils'
import './CadastroCampanha.css'

const TIPOS_CAMPANHA = [
  { valor: 'APADRINHAMENTO_NATAL', rotulo: 'Apadrinhamento de Natal' },
  { valor: 'QUENTINHAS_SOLIDARIAS', rotulo: 'Quentinhas solidárias' },
  { valor: 'ARRECADACAO_ROUPAS', rotulo: 'Arrecadação de roupas' },
  { valor: 'ARRECADACAO_ALIMENTOS', rotulo: 'Arrecadação de alimentos' },
  { valor: 'CAMPANHA_DOACOES', rotulo: 'Campanha de doações' },
  { valor: 'OUTRAS_ACOES_SOCIAIS', rotulo: 'Outras ações sociais' },
]

const TIPOS_PARTICIPACAO = [
  { valor: 'DOACAO', rotulo: 'Doação', selo: 'Doações' },
  { valor: 'VOLUNTARIADO', rotulo: 'Voluntariado', selo: 'Voluntariado' },
  { valor: 'AMBOS', rotulo: 'Doação e voluntariado', selo: 'Doações e voluntariado' },
]

const MODALIDADES = [
  { valor: 'CONTINUA', rotulo: 'Campanha contínua' },
  { valor: 'EVENTO_UM_DIA', rotulo: 'Evento de um dia' },
  { valor: 'EVENTO_VARIOS_DIAS', rotulo: 'Evento de vários dias' },
]

const TIPOS_LOCAL = [
  { valor: 'ENDERECO_SEDE', rotulo: 'Sede da ONG' },
  { valor: 'OUTRO_ENDERECO', rotulo: 'Outro endereço' },
  { valor: 'WHATSAPP', rotulo: 'Combinar por WhatsApp' },
]

const TIPOS_IMAGEM = ['image/jpeg', 'image/png', 'image/webp']
const TAMANHO_MAXIMO_IMAGEM = 5 * 1024 * 1024 // 5 MB

function dataBR(iso) {
  if (!iso) return ''
  const [ano, mes, dia] = iso.split('-')
  return `${dia}/${mes}/${ano}`
}

const campanhaInicial = {
  titulo: '',
  descricao: '',
  tipoCampanha: '',
  tipoParticipacao: 'AMBOS',
  modalidade: 'CONTINUA',
  dataInicio: '',
  dataFim: '',
  horarioInicio: '',
  horarioFim: '',
  prazoParticipacao: '',
  tipoLocal: 'ENDERECO_SEDE',
  localCidade: '',
  localEstado: '',
  localBairro: '',
  localRua: '',
  localNumero: '',
  localComplemento: '',
  imagemUrl: '',
}

function hojeISO() {
  const agora = new Date()
  const mes = String(agora.getMonth() + 1).padStart(2, '0')
  const dia = String(agora.getDate()).padStart(2, '0')
  return `${agora.getFullYear()}-${mes}-${dia}`
}

function criarItemCartinha(arquivo, previaUrl) {
  const nomeBase = (arquivo.name || '')
    .replace(/\.[^/.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .trim()
  return {
    idLocal: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    titulo: nomeBase,
    sugestaoPresente: '',
    arquivo,
    previaUrl,
  }
}

function CadastroCampanha() {
  const navigate = useNavigate()

  const { id } = useParams()
  const editando = Boolean(id)

  const [dados, setDados] = useState(campanhaInicial)

  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [novoTipoPendente, setNovoTipoPendente] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [carregandoCampanha, setCarregandoCampanha] = useState(editando)

  const [inicioOriginal, setInicioOriginal] = useState('')

  const [arquivoImagem, setArquivoImagem] = useState(null)
  const [previaImagem, setPreviaImagem] = useState('')
  const inputImagem = useRef(null)

  // Cartinhas já salvas na campanha (na edição) e novas cartinhas a adicionar
  const [cartinhasExistentes, setCartinhasExistentes] = useState([])
  const [cartinhasParaRemover, setCartinhasParaRemover] = useState([])
  const [cartinhasRascunho, setCartinhasRascunho] = useState([])
  const inputCartinhas = useRef(null)

  const [titulosAlternados, setTitulosAlternados] = useState({
    hero: false,
    form: false,
    etapa1: false,
    etapa2: false,
    etapa3: false,
  })

  function alternarTitulo(chave) {
    setTitulosAlternados((prev) => ({
      ...prev,
      [chave]: !prev[chave],
    }))
  }

  const ongId = localStorage.getItem('ongId')
  const hoje = hojeISO()

  const ehApadrinhamentoNatal = dados.tipoCampanha === 'APADRINHAMENTO_NATAL'
  const continua = dados.modalidade === 'CONTINUA'
  const umDia = dados.modalidade === 'EVENTO_UM_DIA'
  const variosDias = dados.modalidade === 'EVENTO_VARIOS_DIAS'

  const minData =
    editando && inicioOriginal && inicioOriginal < hoje ? inicioOriginal : hoje

  useEffect(() => {
    if (!editando) return

    let ativo = true

    async function carregarCampanha() {
      try {
        const { data } = await api.get(`/campanhas/minhas/${id}`)

        if (!ativo) return

        let modalidade = data.modalidade
        if (!modalidade) {
          if (!data.dataInicio) modalidade = 'CONTINUA'
          else if (data.dataInicio === data.dataFim) modalidade = 'EVENTO_UM_DIA'
          else modalidade = 'EVENTO_VARIOS_DIAS'
        }

        setInicioOriginal(data.dataInicio || '')
        setNovoTipoPendente('')

        setDados({
          titulo: data.titulo || '',
          descricao: data.descricao || '',
          tipoCampanha: data.tipoCampanha || '',
          tipoParticipacao: data.tipoParticipacao || 'AMBOS',
          modalidade,
          dataInicio: data.dataInicio || '',
          dataFim: data.dataFim || '',
          horarioInicio: (data.horarioInicio || '').slice(0, 5),
          horarioFim: (data.horarioFim || '').slice(0, 5),
          prazoParticipacao: (data.prazoParticipacao || '').slice(0, 16),
          tipoLocal: data.tipoLocal || 'ENDERECO_SEDE',
          localCidade: data.localCidade || '',
          localEstado: data.localEstado || '',
          localBairro: data.localBairro || '',
          localRua: data.localRua || '',
          localNumero: data.localNumero || '',
          localComplemento: data.localComplemento || '',
          imagemUrl: data.imagemUrl || '',
        })

        if (data.tipoCampanha === 'APADRINHAMENTO_NATAL') {
          try {
            const respCartinhas = await api.get(`/cartinhas/campanha/${id}`)
            if (ativo) {
              setCartinhasExistentes(
                Array.isArray(respCartinhas.data) ? respCartinhas.data : []
              )
              setCartinhasParaRemover([])
            }
          } catch (errCartinhas) {
            console.error('Erro ao carregar cartinhas da campanha:', errCartinhas)
          }
        }
      } catch (error) {
        console.error('Erro ao carregar campanha:', error)

        if (ativo) {
          setErro('Não foi possível carregar a campanha para edição.')
        }
      } finally {
        if (ativo) setCarregandoCampanha(false)
      }
    }

    carregarCampanha()

    return () => {
      ativo = false
    }
  }, [editando, id])

  useEffect(() => {
    return () => {
      if (previaImagem) URL.revokeObjectURL(previaImagem)
    }
  }, [previaImagem])

  useEffect(() => {
    return () => {
      cartinhasRascunho.forEach((item) => {
        if (item.previaUrl) URL.revokeObjectURL(item.previaUrl)
      })
    }
  }, [cartinhasRascunho])

  useEffect(() => {
    if (!novoTipoPendente) return
    function aoPressionarEsc(e) {
      if (e.key === 'Escape') {
        setNovoTipoPendente('')
      }
    }
    window.addEventListener('keydown', aoPressionarEsc)
    return () => window.removeEventListener('keydown', aoPressionarEsc)
  }, [novoTipoPendente])

  function escolherImagem(event) {
    const arquivo = event.target.files?.[0]

    if (!arquivo) return

    if (!TIPOS_IMAGEM.includes(arquivo.type)) {
      setErro('Escolha uma imagem JPG, PNG ou WebP.')
      event.target.value = ''
      return
    }

    if (arquivo.size > TAMANHO_MAXIMO_IMAGEM) {
      setErro('A imagem deve ter no máximo 5 MB.')
      event.target.value = ''
      return
    }

    setErro('')
    setArquivoImagem(arquivo)
    setPreviaImagem(URL.createObjectURL(arquivo))
  }

  function removerImagem() {
    setArquivoImagem(null)
    setPreviaImagem('')
    setDados((anterior) => ({ ...anterior, imagemUrl: '' }))

    if (inputImagem.current) inputImagem.current.value = ''
  }

  function escolherCartinhas(event) {
    const arquivos = Array.from(event.target.files || [])
    if (arquivos.length === 0) return

    const validos = []
    for (const arquivo of arquivos) {
      if (!TIPOS_IMAGEM.includes(arquivo.type)) {
        setErro('Todas as cartinhas devem ser JPG, PNG ou WebP.')
        event.target.value = ''
        return
      }
      if (arquivo.size > TAMANHO_MAXIMO_IMAGEM) {
        setErro('Cada imagem de cartinha deve ter no máximo 5 MB.')
        event.target.value = ''
        return
      }
      validos.push(criarItemCartinha(arquivo, URL.createObjectURL(arquivo)))
    }

    setErro('')
    setCartinhasRascunho((anterior) => [...anterior, ...validos])
    event.target.value = ''
  }

  function atualizarCartinhaItem(idLocal, campo, valor) {
    setCartinhasRascunho((anterior) =>
      anterior.map((item) =>
        item.idLocal === idLocal ? { ...item, [campo]: valor } : item
      )
    )
  }

  function removerCartinhaItem(idLocal) {
    setCartinhasRascunho((anterior) => {
      const alvo = anterior.find((item) => item.idLocal === idLocal)
      if (alvo?.previaUrl) URL.revokeObjectURL(alvo.previaUrl)
      return anterior.filter((item) => item.idLocal !== idLocal)
    })
  }

  function marcarCartinhaExistenteParaRemocao(cartinhaId) {
    const totalRestante =
      cartinhasExistentes.length -
      cartinhasParaRemover.length -
      1 +
      cartinhasRascunho.length

    if (totalRestante < 1) {
      setErro('A campanha precisa manter pelo menos 1 cartinha.')
      return
    }

    setErro('')
    setCartinhasParaRemover((anterior) =>
      anterior.includes(cartinhaId) ? anterior : [...anterior, cartinhaId]
    )
  }

  function desfazerRemocaoCartinhaExistente(cartinhaId) {
    setErro('')
    setCartinhasParaRemover((anterior) =>
      anterior.filter((itemId) => itemId !== cartinhaId)
    )
  }

  function atualizarCampo(event) {
    const { name, value } = event.target

    setDados((anterior) => ({
      ...anterior,
      [name]: value,
    }))
  }

  async function trocarTipoCampanha(event) {
    const tipoAnterior = dados.tipoCampanha
    const novoTipo = event.target.value

    if (
      tipoAnterior === 'APADRINHAMENTO_NATAL' &&
      novoTipo !== 'APADRINHAMENTO_NATAL'
    ) {
      setNovoTipoPendente(novoTipo)
      return
    }

    setDados((anterior) => ({
      ...anterior,
      tipoCampanha: novoTipo,
    }))

    if (
      novoTipo === 'APADRINHAMENTO_NATAL' &&
      editando &&
      id &&
      cartinhasExistentes.length === 0
    ) {
      try {
        const respCartinhas = await api.get(`/cartinhas/campanha/${id}`)
        setCartinhasExistentes(
          Array.isArray(respCartinhas.data) ? respCartinhas.data : []
        )
      } catch (error) {
        console.error('Erro ao carregar cartinhas da campanha:', error)
      }
    }
  }

  function confirmarTrocaDeCategoria() {
    if (!novoTipoPendente) return

    cartinhasRascunho.forEach((item) => {
      if (item.previaUrl) URL.revokeObjectURL(item.previaUrl)
    })
    setCartinhasRascunho([])
    setCartinhasParaRemover([])

    setDados((anterior) => ({
      ...anterior,
      tipoCampanha: novoTipoPendente,
    }))
    setNovoTipoPendente('')
  }

  function cancelarTrocaDeCategoria() {
    setNovoTipoPendente('')
  }

  function trocarModalidade(event) {
    const modalidade = event.target.value

    setDados((anterior) => ({
      ...anterior,
      modalidade,
      dataInicio: '',
      dataFim: '',
      horarioInicio: '',
      horarioFim: '',
    }))
  }

  function cancelarEdicao() {
    setNovoTipoPendente('')
    navigate(-1)
  }

  async function enviarArquivoImagem(arquivo) {
    const formData = new FormData()
    formData.append('file', arquivo)

    const resposta = await api.post('/imagens', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })

    return resposta.data.url
  }

  function montarPayload(imagemUrl, cartinhasEnviadas = []) {
    const outroEndereco = dados.tipoLocal === 'OUTRO_ENDERECO'

    const payload = {
      titulo: dados.titulo.trim(),
      descricao: dados.descricao.trim(),

      tipoCampanha: dados.tipoCampanha,
      tipoParticipacao: dados.tipoParticipacao,
      modalidade: dados.modalidade,

      dataInicio: continua ? null : dados.dataInicio || null,
      dataFim: continua
        ? null
        : umDia
          ? dados.dataInicio || null
          : dados.dataFim || null,

      horarioInicio: continua ? null : dados.horarioInicio || null,
      horarioFim: continua ? null : dados.horarioFim || null,

      prazoParticipacao: dados.prazoParticipacao
        ? `${dados.prazoParticipacao}:00`
        : null,

      tipoLocal: dados.tipoLocal,

      localCidade: outroEndereco ? dados.localCidade.trim() : null,
      localEstado: outroEndereco
        ? dados.localEstado.trim().toUpperCase()
        : null,
      localBairro: outroEndereco ? dados.localBairro.trim() : null,
      localRua: outroEndereco ? dados.localRua.trim() : null,
      localNumero: outroEndereco ? dados.localNumero.trim() : null,
      localComplemento: outroEndereco
        ? dados.localComplemento.trim() || null
        : null,

      imagemUrl,
    }

    if (!editando && dados.tipoCampanha === 'APADRINHAMENTO_NATAL') {
      payload.cartinhas = cartinhasEnviadas
    }

    return payload
  }

  async function cadastrarCampanha(event) {
    event.preventDefault()

    setErro('')
    setSucesso('')

    if (!editando && !ongId) {
      setErro(
        'Não encontramos a ONG vinculada ao seu login. Entre novamente na sua conta.'
      )
      return
    }

    if (!dados.tipoCampanha) {
      setErro('Escolha o tipo da campanha.')
      return
    }

    if (!dados.titulo.trim() || !dados.descricao.trim()) {
      setErro('Preencha o título e a descrição da campanha.')
      return
    }

    if (ehApadrinhamentoNatal) {
      const totalCartinhasFinais =
        cartinhasExistentes.length -
        cartinhasParaRemover.length +
        cartinhasRascunho.length

      if (totalCartinhasFinais < 1) {
        setErro(
          'Adicione pelo menos uma imagem de cartinha para campanhas de Apadrinhamento de Natal.'
        )
        return
      }

      const semNome = cartinhasRascunho.some((item) => !item.titulo.trim())
      if (semNome) {
        setErro(
          'Informe o nome (e idade, se houver) de quem escreveu cada cartinha.'
        )
        return
      }
    }

    if (umDia && !dados.dataInicio) {
      setErro('Informe a data do evento.')
      return
    }

    if (variosDias && (!dados.dataInicio || !dados.dataFim)) {
      setErro('Informe as datas de início e término do evento.')
      return
    }

    if (
      !continua &&
      dados.dataInicio < hoje &&
      !(editando && dados.dataInicio === inicioOriginal)
    ) {
      setErro('A data de início não pode estar no passado.')
      return
    }

    if (!continua && (!dados.horarioInicio || !dados.horarioFim)) {
      setErro('Informe o horário de início e o horário de término do evento.')
      return
    }

    if (!continua && dados.horarioFim <= dados.horarioInicio) {
      setErro('O horário de término deve ser depois do horário de início.')
      return
    }

    if (variosDias && dados.dataFim <= dados.dataInicio) {
      setErro('A data de término deve ser posterior à data de início.')
      return
    }

    if (dados.prazoParticipacao && !continua) {
      const dataFimEfetiva = umDia ? dados.dataInicio : dados.dataFim

      if (dados.prazoParticipacao.slice(0, 10) > dataFimEfetiva) {
        setErro(
          'O prazo para participar não pode ser depois do encerramento da campanha.'
        )
        return
      }
    }

    if (dados.tipoLocal === 'OUTRO_ENDERECO') {
      const enderecoIncompleto =
        !dados.localCidade.trim() ||
        !dados.localEstado.trim() ||
        !dados.localBairro.trim() ||
        !dados.localRua.trim() ||
        !dados.localNumero.trim()

      if (enderecoIncompleto) {
        setErro('Preencha os dados do endereço da campanha.')
        return
      }

      if (dados.localEstado.trim().length !== 2) {
        setErro('Informe o estado com a sigla de 2 letras (UF).')
        return
      }
    }

    try {
      setCarregando(true)

      let imagemUrl = dados.imagemUrl.trim() || null

      if (arquivoImagem) {
        try {
          imagemUrl = await enviarArquivoImagem(arquivoImagem)
        } catch (error) {
          console.error('Erro ao enviar imagem:', error)
          setErro(
            'Não foi possível enviar a imagem. Use JPG, PNG ou WebP de até 5 MB.'
          )
          return
        }
      }

      let cartinhasEnviadas = []
      if (ehApadrinhamentoNatal && cartinhasRascunho.length > 0) {
        try {
          cartinhasEnviadas = await Promise.all(
            cartinhasRascunho.map(async (item) => {
              const urlCartinha = await enviarArquivoImagem(item.arquivo)
              return {
                titulo: item.titulo.trim(),
                sugestaoPresente: item.sugestaoPresente.trim() || null,
                imagemUrl: urlCartinha,
              }
            })
          )
        } catch (error) {
          console.error('Erro ao enviar imagem de cartinha:', error)
          setErro(
            'Não foi possível enviar uma ou mais imagens das cartinhas. Verifique o tamanho (até 5 MB) e o formato.'
          )
          return
        }
      }

      const payload = montarPayload(imagemUrl, cartinhasEnviadas)

      if (editando) {
        await api.put(`/campanhas/${id}`, payload)

        if (ehApadrinhamentoNatal) {
          for (const cartinhaId of cartinhasParaRemover) {
            await api.delete(`/cartinhas/${cartinhaId}`)
          }
          for (const novaCartinha of cartinhasEnviadas) {
            await api.post(`/cartinhas/campanha/${id}`, novaCartinha)
          }
        }
      } else {
        await api.post(`/campanhas/ong/${ongId}`, payload)
      }

      setSucesso(
        editando
          ? 'Campanha atualizada com sucesso!'
          : 'Campanha cadastrada com sucesso!'
      )

      setTimeout(() => {
        navigate(editando ? -1 : '/campanhas')
      }, 1200)
    } catch (error) {
      console.error('Erro ao cadastrar campanha:', error)

      const respostaBackend = error.response?.data

      let mensagemErro = editando
        ? 'Não foi possível salvar as alterações.'
        : 'Não foi possível cadastrar a campanha.'

      if (typeof respostaBackend === 'string') {
        mensagemErro = respostaBackend
      } else if (respostaBackend) {
        mensagemErro =
          respostaBackend.message ||
          respostaBackend.erro ||
          respostaBackend.error ||
          mensagemErro
      }

      setErro(mensagemErro)
    } finally {
      setCarregando(false)
    }
  }

  const tipoCampanhaRotulo =
    TIPOS_CAMPANHA.find((item) => item.valor === dados.tipoCampanha)?.rotulo ||
    'Tipo da campanha'
  const seloParticipacao = TIPOS_PARTICIPACAO.find(
    (item) => item.valor === dados.tipoParticipacao
  )?.selo

  let periodoPrevia = 'Campanha contínua'
  if (umDia) periodoPrevia = dataBR(dados.dataInicio) || 'Data a definir'
  if (variosDias) {
    periodoPrevia =
      dados.dataInicio && dados.dataFim
        ? `${dataBR(dados.dataInicio)} a ${dataBR(dados.dataFim)}`
        : 'Datas a definir'
  }

  if (!continua && dados.horarioInicio && dados.horarioFim) {
    periodoPrevia = `${periodoPrevia} · ${dados.horarioInicio} às ${dados.horarioFim}`
  }

  let localPrevia = 'Sede da ONG'
  if (dados.tipoLocal === 'WHATSAPP') localPrevia = 'Local por WhatsApp'
  if (dados.tipoLocal === 'OUTRO_ENDERECO') {
    localPrevia =
      [dados.localCidade.trim(), dados.localEstado.trim().toUpperCase()]
        .filter(Boolean)
        .join(', ') || 'Endereço a definir'
  }

  const rotuloNovaCategoria =
    TIPOS_CAMPANHA.find((item) => item.valor === novoTipoPendente)?.rotulo ||
    'outra categoria'

  return (
    <div className="cc-page">
      <Header />

      <main>
        <div className="cc-container">
          <header className="cc-hero">
            <div>
              <p className="cc-eyebrow">Área da ONG</p>
              <h1
                className={`cc-title ${titulosAlternados.hero ? 'is-toggled' : ''}`}
                onMouseEnter={() => alternarTitulo('hero')}
                style={{ cursor: 'pointer' }}
              >
                {editando ? 'Edite' : 'Cadastre'}
                <br />
                sua <span>campanha.</span>
              </h1>
              <p className="cc-lead">
                {editando
                  ? 'Atualize as informações da sua campanha. As mudanças aparecem na lista de campanhas assim que você salvar.'
                  : 'Preencha as informações para divulgar uma nova campanha. Ela aparece na lista de campanhas assim que for cadastrada.'}
              </p>
            </div>

            <aside className="cc-tips">
              <p className="cc-eyebrow">Para uma boa campanha</p>
              <ul>
                <li>
                  <span className="cc-tip-num">01</span>
                  <div>
                    <strong>Título direto</strong>
                    <span>Diga em poucas palavras o que a campanha faz.</span>
                  </div>
                </li>
                <li>
                  <span className="cc-tip-num">02</span>
                  <div>
                    <strong>Descrição completa</strong>
                    <span>
                      Itens aceitos, horários e orientações para quem quer
                      ajudar.
                    </span>
                  </div>
                </li>
                <li>
                  <span className="cc-tip-num">03</span>
                  <div>
                    <strong>Datas e local claros</strong>
                    <span>Quem participa precisa saber quando e onde ir.</span>
                  </div>
                </li>
              </ul>
            </aside>
          </header>

          <div className="cc-layout">
            <form className="cc-form" onSubmit={cadastrarCampanha}>
              <p className="cc-eyebrow">
                {editando ? 'Editar campanha' : 'Nova campanha'}
              </p>

              {carregandoCampanha && (
                <p className="cc-note">Carregando campanha...</p>
              )}
              <h2
                className={`cc-form-title ${titulosAlternados.form ? 'is-toggled' : ''}`}
                onMouseEnter={() => alternarTitulo('form')}
                style={{ cursor: 'pointer' }}
              >
                {editando ? (
                  <>
                    Revise o que <span>vai acontecer</span>
                  </>
                ) : (
                  <>
                    Conte o que <span>vai acontecer</span>
                  </>
                )}
              </h2>

              <section className="cc-section">
                <div className="cc-section-head">
                  <span className="cc-step">01</span>
                  <h3
                    className={`cc-section-title ${
                      titulosAlternados.etapa1 ? 'is-toggled' : ''
                    }`}
                    onMouseEnter={() => alternarTitulo('etapa1')}
                    style={{ cursor: 'pointer' }}
                  >
                    Informações <span>da campanha</span>
                  </h3>
                </div>

                <div className="cc-grid">
                  <div className="cc-field cc-field--full">
                    <label className="cc-label" htmlFor="titulo">
                      Título
                    </label>
                    <input
                      className="cc-input"
                      id="titulo"
                      name="titulo"
                      value={dados.titulo}
                      onChange={atualizarCampo}
                      placeholder="Ex.: Campanha do agasalho"
                      required
                    />
                  </div>

                  <div className="cc-field cc-field--full">
                    <label className="cc-label" htmlFor="descricao">
                      Descrição
                    </label>
                    <textarea
                      className="cc-textarea"
                      id="descricao"
                      name="descricao"
                      value={dados.descricao}
                      onChange={atualizarCampo}
                      placeholder="Conte o que será arrecadado ou feito, como participar, itens aceitos, horários e orientações."
                      required
                    />
                  </div>

                  <div className="cc-field">
                    <label className="cc-label" htmlFor="tipoCampanha">
                      Tipo de campanha
                    </label>
                    <select
                      className="cc-select"
                      id="tipoCampanha"
                      name="tipoCampanha"
                      value={dados.tipoCampanha}
                      onChange={trocarTipoCampanha}
                      required
                    >
                      <option value="">Escolha o tipo</option>
                      {TIPOS_CAMPANHA.map((item) => (
                        <option key={item.valor} value={item.valor}>
                          {item.rotulo}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="cc-field">
                    <label className="cc-label" htmlFor="imagem">
                      Imagem da campanha
                      <span className="cc-optional">opcional</span>
                    </label>
                    <input
                      className="cc-input"
                      id="imagem"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      ref={inputImagem}
                      onChange={escolherImagem}
                    />
                    {(previaImagem || dados.imagemUrl) && (
                      <img
                        className="cc-imagem-previa"
                        src={previaImagem || urlImagem(dados.imagemUrl)}
                        alt="Imagem escolhida para a campanha"
                      />
                    )}
                    <p className="cc-hint">
                      {arquivoImagem
                        ? arquivoImagem.name
                        : dados.imagemUrl
                          ? 'Imagem atual mantida.'
                          : 'JPG, PNG ou WebP, até 5 MB.'}
                      {(arquivoImagem || dados.imagemUrl) && (
                        <>
                          {' '}
                          <button
                            type="button"
                            onClick={removerImagem}
                            style={{
                              border: 'none',
                              background: 'none',
                              padding: 0,
                              color: 'inherit',
                              font: 'inherit',
                              textDecoration: 'underline',
                              cursor: 'pointer',
                            }}
                          >
                            Remover imagem
                          </button>
                        </>
                      )}
                    </p>
                  </div>

                  {ehApadrinhamentoNatal && (
                    <div className="cc-field cc-field--full">
                      <label className="cc-label" htmlFor="imagensCartinhas">
                        {editando
                          ? 'Cartinhas da campanha (mínimo 1)'
                          : 'Imagens das cartinhas (mínimo 1)'}
                      </label>

                      {editando && cartinhasExistentes.length > 0 && (
                        <div style={{ marginBottom: '0.75rem', display: 'grid', gap: '0.5rem' }}>
                          {cartinhasExistentes.map((cartinha) => {
                            const marcada = cartinhasParaRemover.includes(cartinha.id)
                            const podeRemover = cartinha.status === 'DISPONIVEL'
                            return (
                              <div
                                key={cartinha.id}
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  gap: '0.75rem',
                                  padding: '0.6rem 0.75rem',
                                  border: '1px solid rgba(0,0,0,0.12)',
                                  borderRadius: '8px',
                                  opacity: marcada ? 0.55 : 1,
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                                  {cartinha.imagemUrl && (
                                    <img
                                      src={urlImagem(cartinha.imagemUrl)}
                                      alt={cartinha.titulo}
                                      style={{
                                        width: '44px',
                                        height: '44px',
                                        objectFit: 'cover',
                                        borderRadius: '6px',
                                      }}
                                    />
                                  )}
                                  <div>
                                    <strong>{cartinha.titulo}</strong>
                                    {marcada && (
                                      <span style={{ marginLeft: '0.5rem', fontSize: '0.85rem' }}>
                                        (será removida ao salvar)
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {podeRemover ? (
                                  marcada ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        desfazerRemocaoCartinhaExistente(cartinha.id)
                                      }
                                      style={{
                                        border: 'none',
                                        background: 'none',
                                        color: 'inherit',
                                        textDecoration: 'underline',
                                        cursor: 'pointer',
                                      }}
                                    >
                                      Desfazer
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        marcarCartinhaExistenteParaRemocao(cartinha.id)
                                      }
                                      style={{
                                        border: 'none',
                                        background: 'none',
                                        color: 'inherit',
                                        textDecoration: 'underline',
                                        cursor: 'pointer',
                                      }}
                                    >
                                      Remover
                                    </button>
                                  )
                                ) : (
                                  <span style={{ fontSize: '0.85rem' }}>
                                    Já reservada/entregue
                                  </span>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      )}

                      <input
                        id="imagensCartinhas"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        hidden
                        ref={inputCartinhas}
                        onChange={escolherCartinhas}
                      />
                      <div className="cc-arquivo">
                        <button
                          type="button"
                          className="cc-arquivo-btn"
                          onClick={() => inputCartinhas.current?.click()}
                        >
                          Escolher arquivos
                        </button>
                        <span className="cc-arquivo-nome">
                          {cartinhasRascunho.length === 0
                            ? 'Nenhum arquivo escolhido'
                            : cartinhasRascunho.length === 1
                              ? cartinhasRascunho[0].arquivo.name
                              : `${cartinhasRascunho.length} arquivos selecionados`}
                        </span>
                      </div>
                      <p className="cc-hint">
                        Selecione uma ou mais imagens (JPG, PNG ou WebP, até 5 MB cada). Na imagem, use só o primeiro nome e a idade da pessoa atendida — sem sobrenome, endereço ou foto.
                      </p>

                      {cartinhasRascunho.length > 0 && (
                        <div className="cc-cartinhas-lista">
                          {cartinhasRascunho.map((item) => (
                            <div key={item.idLocal} className="cc-cartinha-item">
                              <img
                                className="cc-cartinha-img"
                                src={item.previaUrl}
                                alt={item.titulo || 'Cartinha'}
                              />

                              <button
                                type="button"
                                className="cc-cartinha-remover"
                                onClick={() => removerCartinhaItem(item.idLocal)}
                              >
                                Remover
                              </button>

                              <div className="cc-cartinha-campos">
                                <label className="cc-label cc-label--coluna">
                                  Nome (e idade) de quem escreveu a cartinha
                                  <input
                                    className="cc-input"
                                    type="text"
                                    value={item.titulo}
                                    onChange={(e) =>
                                      atualizarCartinhaItem(
                                        item.idLocal,
                                        'titulo',
                                        e.target.value
                                      )
                                    }
                                    placeholder="Ex.: Maria, 8 anos"
                                    required
                                  />
                                </label>

                                <label className="cc-label cc-label--coluna">
                                  Sugestão de presente (opcional)
                                  <input
                                    className="cc-input"
                                    type="text"
                                    value={item.sugestaoPresente}
                                    onChange={(e) =>
                                      atualizarCartinhaItem(
                                        item.idLocal,
                                        'sugestaoPresente',
                                        e.target.value
                                      )
                                    }
                                    placeholder="Ex.: Tênis tamanho 30"
                                  />
                                </label>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <fieldset className="cc-field cc-field--full">
                    <legend>Como as pessoas podem participar?</legend>
                    <div className="cc-chips">
                      {TIPOS_PARTICIPACAO.map((item) => (
                        <label className="cc-chip" key={item.valor}>
                          <input
                            type="radio"
                            name="tipoParticipacao"
                            value={item.valor}
                            checked={dados.tipoParticipacao === item.valor}
                            onChange={atualizarCampo}
                          />
                          <span>{item.rotulo}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>
              </section>

              <section className="cc-section">
                <div className="cc-section-head">
                  <span className="cc-step">02</span>
                  <h3
                    className={`cc-section-title ${
                      titulosAlternados.etapa2 ? 'is-toggled' : ''
                    }`}
                    onMouseEnter={() => alternarTitulo('etapa2')}
                    style={{ cursor: 'pointer' }}
                  >
                    Período <span>da ação</span>
                  </h3>
                </div>

                <div className="cc-grid">
                  <fieldset className="cc-field cc-field--full">
                    <legend>Modalidade</legend>
                    <div className="cc-chips">
                      {MODALIDADES.map((item) => (
                        <label className="cc-chip" key={item.valor}>
                          <input
                            type="radio"
                            name="modalidade"
                            value={item.valor}
                            checked={dados.modalidade === item.valor}
                            onChange={trocarModalidade}
                          />
                          <span>{item.rotulo}</span>
                        </label>
                      ))}
                    </div>
                    {continua && (
                      <p className="cc-hint">Sem data para acabar.</p>
                    )}
                  </fieldset>

                  {umDia && (
                    <div className="cc-field">
                      <label className="cc-label" htmlFor="dataInicio">
                        Data do evento
                      </label>
                      <input
                        className="cc-input"
                        id="dataInicio"
                        name="dataInicio"
                        type="date"
                        min={minData}
                        value={dados.dataInicio}
                        onChange={atualizarCampo}
                        required
                      />
                    </div>
                  )}

                  {variosDias && (
                    <>
                      <div className="cc-field">
                        <label className="cc-label" htmlFor="dataInicio">
                          Data de início
                        </label>
                        <input
                          className="cc-input"
                          id="dataInicio"
                          name="dataInicio"
                          type="date"
                          min={minData}
                          value={dados.dataInicio}
                          onChange={atualizarCampo}
                          required
                        />
                      </div>

                      <div className="cc-field">
                        <label className="cc-label" htmlFor="dataFim">
                          Data de término
                        </label>
                        <input
                          className="cc-input"
                          id="dataFim"
                          name="dataFim"
                          type="date"
                          min={dados.dataInicio || hoje}
                          value={dados.dataFim}
                          onChange={atualizarCampo}
                          required
                        />
                      </div>
                    </>
                  )}

                  {!continua && (
                    <>
                      <div className="cc-field">
                        <label className="cc-label" htmlFor="horarioInicio">
                          Horário de início
                        </label>
                        <input
                          className="cc-input"
                          id="horarioInicio"
                          name="horarioInicio"
                          type="time"
                          value={dados.horarioInicio}
                          onChange={atualizarCampo}
                          required
                        />
                      </div>

                      <div className="cc-field">
                        <label className="cc-label" htmlFor="horarioFim">
                          Horário de término
                        </label>
                        <input
                          className="cc-input"
                          id="horarioFim"
                          name="horarioFim"
                          type="time"
                          value={dados.horarioFim}
                          onChange={atualizarCampo}
                          required
                        />
                      </div>
                    </>
                  )}

                  <div className="cc-field">
                    <label className="cc-label" htmlFor="prazoParticipacao">
                      Prazo para participar
                      <span className="cc-optional">opcional</span>
                    </label>
                    <input
                      className="cc-input"
                      id="prazoParticipacao"
                      name="prazoParticipacao"
                      type="datetime-local"
                      value={dados.prazoParticipacao}
                      onChange={atualizarCampo}
                    />
                  </div>
                </div>
              </section>

              <section className="cc-section">
                <div className="cc-section-head">
                  <span className="cc-step">03</span>
                  <h3
                    className={`cc-section-title ${
                      titulosAlternados.etapa3 ? 'is-toggled' : ''
                    }`}
                    onMouseEnter={() => alternarTitulo('etapa3')}
                    style={{ cursor: 'pointer' }}
                  >
                    Local <span>da campanha</span>
                  </h3>
                </div>

                <div className="cc-grid">
                  <fieldset className="cc-field cc-field--full">
                    <legend>Onde acontecerá?</legend>
                    <div className="cc-chips">
                      {TIPOS_LOCAL.map((item) => (
                        <label className="cc-chip" key={item.valor}>
                          <input
                            type="radio"
                            name="tipoLocal"
                            value={item.valor}
                            checked={dados.tipoLocal === item.valor}
                            onChange={atualizarCampo}
                          />
                          <span>{item.rotulo}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  {dados.tipoLocal === 'ENDERECO_SEDE' && (
                    <p className="cc-note cc-field--full">
                      A campanha usará o endereço da sede cadastrado na sua ONG.
                    </p>
                  )}

                  {dados.tipoLocal === 'OUTRO_ENDERECO' && (
                    <>
                      <div className="cc-field">
                        <label className="cc-label" htmlFor="localRua">
                          Rua
                        </label>
                        <input
                          className="cc-input"
                          id="localRua"
                          name="localRua"
                          value={dados.localRua}
                          onChange={atualizarCampo}
                          required
                        />
                      </div>

                      <div className="cc-field">
                        <label className="cc-label" htmlFor="localNumero">
                          Número
                        </label>
                        <input
                          className="cc-input"
                          id="localNumero"
                          name="localNumero"
                          value={dados.localNumero}
                          onChange={atualizarCampo}
                          required
                        />
                      </div>

                      <div className="cc-field">
                        <label className="cc-label" htmlFor="localBairro">
                          Bairro
                        </label>
                        <input
                          className="cc-input"
                          id="localBairro"
                          name="localBairro"
                          value={dados.localBairro}
                          onChange={atualizarCampo}
                          required
                        />
                      </div>

                      <div className="cc-field">
                        <label className="cc-label" htmlFor="localComplemento">
                          Complemento
                          <span className="cc-optional">opcional</span>
                        </label>
                        <input
                          className="cc-input"
                          id="localComplemento"
                          name="localComplemento"
                          value={dados.localComplemento}
                          onChange={atualizarCampo}
                        />
                      </div>

                      <div className="cc-field">
                        <label className="cc-label" htmlFor="localCidade">
                          Cidade
                        </label>
                        <input
                          className="cc-input"
                          id="localCidade"
                          name="localCidade"
                          value={dados.localCidade}
                          onChange={atualizarCampo}
                          required
                        />
                      </div>

                      <div className="cc-field">
                        <label className="cc-label" htmlFor="localEstado">
                          Estado (UF)
                        </label>
                        <input
                          className="cc-input"
                          id="localEstado"
                          name="localEstado"
                          maxLength={2}
                          placeholder="Ex.: RJ"
                          value={dados.localEstado}
                          onChange={atualizarCampo}
                          required
                        />
                      </div>
                    </>
                  )}

                  {dados.tipoLocal === 'WHATSAPP' && (
                    <p className="cc-note cc-field--full">
                      Os participantes combinarão o ponto de entrega ou encontro
                      diretamente pelo WhatsApp cadastrado na ONG.
                    </p>
                  )}
                </div>
              </section>

              {erro && <p className="cc-alert cc-alert--error">{erro}</p>}
              {sucesso && (
                <p className="cc-alert cc-alert--success">{sucesso}</p>
              )}

              <div className="cc-actions">
                <button
                  className="cc-button"
                  type="submit"
                  disabled={carregando || carregandoCampanha}
                >
                  {carregando
                    ? editando
                      ? 'Salvando...'
                      : 'Publicando...'
                    : editando
                      ? 'Salvar alterações'
                      : 'Publicar campanha'}
                </button>

                {editando && (
                  <button
                    className="cc-button-secondary"
                    type="button"
                    disabled={carregando}
                    onClick={cancelarEdicao}
                  >
                    Cancelar
                  </button>
                )}

                <p className="cc-actions-note">
                  {editando
                    ? 'As alterações aparecem na lista de campanhas assim que forem salvas.'
                    : 'Ela ficará visível imediatamente na lista de campanhas.'}
                </p>
              </div>
            </form>

            <aside className="cc-side" aria-label="Prévia da campanha">
              <p className="cc-eyebrow">Prévia do card</p>

              <article className="cc-preview">
                <div className="cc-preview-media">
                  {(previaImagem || dados.imagemUrl.trim()) && (
                    <img
                      src={previaImagem || urlImagem(dados.imagemUrl.trim())}
                      alt=""
                    />
                  )}
                  <span className="cc-preview-badge">{seloParticipacao}</span>
                </div>

                <div className="cc-preview-body">
                  <p className="cc-preview-type">{tipoCampanhaRotulo}</p>
                  <h3 className="cc-preview-title">
                    {dados.titulo.trim() || 'Título da sua campanha'}
                  </h3>
                  <p className="cc-preview-text">
                    {dados.descricao.trim() ||
                      'A descrição que você escrever aparecerá aqui para os participantes.'}
                  </p>

                  <ul className="cc-preview-meta">
                    <li>
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="3" y="4" width="18" height="18" rx="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      <span>{periodoPrevia}</span>
                    </li>
                    <li>
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                      <span>{localPrevia}</span>
                    </li>
                  </ul>
                </div>
              </article>
            </aside>
          </div>
        </div>
      </main>

      {novoTipoPendente && (
        <div
          className="cc-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cc-modal-titulo"
          onClick={cancelarTrocaDeCategoria}
        >
          <div className="cc-modal" onClick={(e) => e.stopPropagation()}>
            <p className="cc-eyebrow">Atenção</p>
            <h3 id="cc-modal-titulo" className="cc-modal-title">
              Alterar categoria para <span>{rotuloNovaCategoria}</span>?
            </h3>
            <p className="cc-modal-text">
              Ao alterar a categoria desta campanha de Apadrinhamento de Natal
              para outra opção e salvar, as cartinhas adicionadas ou vinculadas
              serão removidas.
            </p>
            <div className="cc-modal-actions">
              <button
                type="button"
                className="cc-button"
                onClick={confirmarTrocaDeCategoria}
              >
                Sim, alterar categoria
              </button>
              <button
                type="button"
                className="cc-button-secondary"
                onClick={cancelarTrocaDeCategoria}
              >
                Manter Natal
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}

export default CadastroCampanha