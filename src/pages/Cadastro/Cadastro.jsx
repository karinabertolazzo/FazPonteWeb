import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import SeletorImagem from '../../components/SeletorImagem/SeletorImagem'
import { enviarImagem } from '../../utils/cartinhasUtils'
import './Cadastro.css'

const camposONG = {
  nome: '',
  descricao: '',
  cnpj: '',
  emailInstitucional: '',
  whatsapp: '',
  cep: '',
  estado: '',
  cidade: '',
  bairro: '',
  rua: '',
  numero: '',
  complemento: '',
  logoUrl: '',
  nomeResponsavel: '',
  emailAcesso: '',
  senha: '',
  confirmarSenha: '',
}

function IconeOlho({ aberto }) {
  if (aberto) {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    )
  }

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.85 21.85 0 0 1-2.16 3.19" />
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  )
}

function Cadastro() {
  const [tipoCadastro, setTipoCadastro] = useState('AJUDANTE')
  const [nomeCompleto, setNomeCompleto] = useState('')
  const [emailAcesso, setEmailAcesso] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmarSenha, setConfirmarSenha] = useState('')
  const [senhasVisiveis, setSenhasVisiveis] = useState({})
  const [dadosONG, setDadosONG] = useState(camposONG)
  const [logoArquivo, setLogoArquivo] = useState(null)
  const [logoErro, setLogoErro] = useState('')
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [errosCampos, setErrosCampos] = useState({})
  const [carregando, setCarregando] = useState(false)
  const [consultandoCEP, setConsultandoCEP] = useState(false)
  const [erroCEP, setErroCEP] = useState('')

  const requisicaoCEP = useRef(0)
  const camposRefs = useRef({})
  const navigate = useNavigate()
  const location = useLocation()

  function alternarVisibilidadeSenha(chave) {
    setSenhasVisiveis((anterior) => ({
      ...anterior,
      [chave]: !anterior[chave],
    }))
  }

  function limparErroCampo(nome) {
    setErrosCampos((anterior) => {
      const novosErros = { ...anterior }
      delete novosErros[nome]
      return novosErros
    })
  }

  function mudarTipo(tipo) {
    setTipoCadastro(tipo)
    setErro('')
    setSucesso('')
    setErroCEP('')
    setErrosCampos({})
    setSenhasVisiveis({})
  }

  function mostrarErros(novosErros) {
    setErrosCampos(novosErros)

    const primeiroCampo = Object.keys(novosErros)[0]

    if (primeiroCampo) {
      requestAnimationFrame(() => {
        const campo = camposRefs.current[primeiroCampo]

        campo?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        })

        campo?.focus()
      })
    }
  }

  async function buscarCEP(cep) {
    const numeroRequisicao = ++requisicaoCEP.current

    setConsultandoCEP(true)
    setErroCEP('')

    try {
      const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`)

      if (!resposta.ok) {
        throw new Error('Não foi possível consultar o CEP.')
      }

      const endereco = await resposta.json()

      if (numeroRequisicao !== requisicaoCEP.current) return

      if (endereco.erro) {
        setErroCEP('CEP não encontrado. Confira os números digitados.')
        setErrosCampos((anterior) => ({
          ...anterior,
          cep: 'CEP não encontrado. Confira os números digitados.',
        }))
        return
      }

      setDadosONG((anterior) => ({
        ...anterior,
        estado: endereco.uf || '',
        cidade: endereco.localidade || '',
        bairro: endereco.bairro || '',
        rua: endereco.logradouro || '',
      }))
    } catch {
      if (numeroRequisicao === requisicaoCEP.current) {
        setErroCEP('Não foi possível consultar o CEP. Tente novamente.')
      }
    } finally {
      if (numeroRequisicao === requisicaoCEP.current) {
        setConsultandoCEP(false)
      }
    }
  }

  function atualizarCampoONG(event) {
    const { name, value } = event.target

    if (name === 'cep') {
      const numeros = value.replace(/\D/g, '').slice(0, 8)
      const cepFormatado = numeros.length > 5
        ? `${numeros.slice(0, 5)}-${numeros.slice(5)}`
        : numeros

      setDadosONG((anterior) => ({
        ...anterior,
        cep: cepFormatado,
      }))

      setErroCEP('')
      limparErroCampo('cep')

      if (numeros.length === 8) {
        buscarCEP(numeros)
      } else {
        requisicaoCEP.current++
        setConsultandoCEP(false)

        setDadosONG((anterior) => ({
          ...anterior,
          cep: cepFormatado,
          estado: '',
          cidade: '',
          bairro: '',
          rua: '',
        }))
      }

      return
    }

    setDadosONG((anterior) => ({
      ...anterior,
      [name]: value,
    }))

    limparErroCampo(name)

    if (name === 'confirmarSenha' || name === 'senha') {
      limparErroCampo('confirmarSenha')
    }
  }

  function validarEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  function validarCadastroAjudante() {
    const novosErros = {}

    if (!nomeCompleto.trim()) {
      novosErros.nomeCompleto = 'Informe seu nome completo.'
    }

    if (!emailAcesso.trim()) {
      novosErros.emailAcesso = 'Informe seu e-mail.'
    } else if (!validarEmail(emailAcesso)) {
      novosErros.emailAcesso = 'Digite um e-mail válido.'
    }

    if (!senha) {
      novosErros.senha = 'Informe uma senha.'
    } else if (senha.length < 8) {
      novosErros.senha = 'A senha deve ter pelo menos 8 caracteres.'
    } else if (senha.length > 72) {
      novosErros.senha = 'A senha deve ter no máximo 72 caracteres.'
    }

    if (!confirmarSenha) {
      novosErros.confirmarSenha = 'Confirme sua senha.'
    } else if (senha !== confirmarSenha) {
      novosErros.confirmarSenha = 'As senhas não são iguais.'
    }

    return novosErros
  }

  function validarCadastroONG() {
    const novosErros = {}

    const obrigatorios = {
      nome: 'Informe o nome da ONG.',
      descricao: 'Informe uma descrição da ONG.',
      emailInstitucional: 'Informe o e-mail institucional.',
      whatsapp: 'Informe o WhatsApp da ONG.',
      cep: 'Informe um CEP válido com 8 números.',
      estado: 'Informe o estado.',
      cidade: 'Informe a cidade.',
      bairro: 'Informe o bairro.',
      rua: 'Informe a rua.',
      numero: 'Informe o número.',
      nomeResponsavel: 'Informe o nome do responsável.',
      emailAcesso: 'Informe o e-mail de acesso.',
      senha: 'Informe uma senha.',
      confirmarSenha: 'Confirme a senha.',
    }

    Object.entries(obrigatorios).forEach(([campo, mensagem]) => {
      if (!String(dadosONG[campo] || '').trim()) {
        novosErros[campo] = mensagem
      }
    })

    if (dadosONG.emailInstitucional.trim() && !validarEmail(dadosONG.emailInstitucional)) {
      novosErros.emailInstitucional = 'Digite um e-mail institucional válido.'
    }

    if (dadosONG.emailAcesso.trim() && !validarEmail(dadosONG.emailAcesso)) {
      novosErros.emailAcesso = 'Digite um e-mail de acesso válido.'
    }

    if (dadosONG.cep.replace(/\D/g, '').length !== 8) {
      novosErros.cep = 'Digite um CEP válido com 8 números.'
    }

    if (dadosONG.estado.trim() && dadosONG.estado.trim().length !== 2) {
      novosErros.estado = 'Informe a sigla do estado com 2 letras.'
    }

    if (dadosONG.cnpj.trim() && !/^[0-9./-]{1,18}$/.test(dadosONG.cnpj)) {
      novosErros.cnpj = 'Confira o CNPJ. Use apenas números, pontos, barra e hífen.'
    }

    if (dadosONG.whatsapp.trim() && !/^[0-9()+\s-]{8,20}$/.test(dadosONG.whatsapp)) {
      novosErros.whatsapp = 'Confira o número de WhatsApp informado.'
    }

    if (dadosONG.senha.length < 8) {
      novosErros.senha = 'A senha deve ter pelo menos 8 caracteres.'
    } else if (dadosONG.senha.length > 72) {
      novosErros.senha = 'A senha deve ter no máximo 72 caracteres.'
    }

    if (
      dadosONG.confirmarSenha &&
      dadosONG.senha !== dadosONG.confirmarSenha
    ) {
      novosErros.confirmarSenha = 'As senhas não são iguais.'
    }

    return novosErros
  }

  async function cadastrar(event) {
    event.preventDefault()
    setErro('')
    setSucesso('')

    const novosErros = tipoCadastro === 'AJUDANTE'
      ? validarCadastroAjudante()
      : validarCadastroONG()

    if (tipoCadastro === 'ONG' && consultandoCEP) {
      setErro('Aguarde a consulta do CEP terminar.')
      return
    }

    if (tipoCadastro === 'ONG' && erroCEP) {
      novosErros.cep = erroCEP
    }

    if (Object.keys(novosErros).length > 0) {
      mostrarErros(novosErros)
      return
    }

    const senhaAtual = tipoCadastro === 'ONG' ? dadosONG.senha : senha
    const emailAtual = tipoCadastro === 'ONG'
      ? dadosONG.emailAcesso
      : emailAcesso

    setCarregando(true)

    // Garante que nenhum login antigo atrapalhe o novo cadastro.
    localStorage.removeItem('token')
    localStorage.removeItem('usuarioId')
    localStorage.removeItem('ongId')

    try {
      if (tipoCadastro === 'AJUDANTE') {
        await api.post('/usuarios', {
          nomeCompleto: nomeCompleto.trim(),
          emailAcesso: emailAcesso.trim(),
          senha,
        })
      } else {
        await api.post('/ongs', {
          ...dadosONG,
          nome: dadosONG.nome.trim(),
          descricao: dadosONG.descricao.trim(),
          emailInstitucional: dadosONG.emailInstitucional.trim(),
          emailAcesso: dadosONG.emailAcesso.trim(),
          cep: dadosONG.cep.trim(),
          estado: dadosONG.estado.trim().toUpperCase(),
        })
      }

      const respostaLogin = await api.post('/auth/login', {
        emailAcesso: emailAtual.trim(),
        senha: senhaAtual,
      })

      localStorage.setItem('token', respostaLogin.data.token)
      localStorage.setItem('usuarioId', respostaLogin.data.usuarioId)

      if (respostaLogin.data.ongId) {
        localStorage.setItem('ongId', respostaLogin.data.ongId)
      }

      // A logo é opcional e só pode subir depois do login (o envio exige token).
      // Se falhar, o cadastro continua e a ONG pode enviar a logo no painel.
      if (tipoCadastro === 'ONG' && logoArquivo) {
        try {
          const logoUrl = await enviarImagem(logoArquivo)

          await api.put('/ongs/minha', {
            nome: dadosONG.nome.trim(),
            descricao: dadosONG.descricao.trim(),
            cnpj: dadosONG.cnpj.trim(),
            emailInstitucional: dadosONG.emailInstitucional.trim(),
            whatsapp: dadosONG.whatsapp,
            cep: dadosONG.cep.trim(),
            estado: dadosONG.estado.trim().toUpperCase(),
            cidade: dadosONG.cidade,
            bairro: dadosONG.bairro,
            rua: dadosONG.rua,
            numero: dadosONG.numero,
            complemento: dadosONG.complemento,
            logoUrl,
          })
        } catch (erroLogo) {
          console.error('Não foi possível salvar a logo no cadastro:', erroLogo)
        }
      }

      setSucesso('Cadastro realizado! Redirecionando...')

      // Volta para a página que a pessoa tentou abrir; ONG cai no painel.
      const paginaPedida = location.state?.from?.pathname

      navigate(
        paginaPedida || (respostaLogin.data.ongId ? '/painel-ong' : '/')
      )
    } catch (error) {
      if (error.response?.status === 401) {
        setErro('Cadastro realizado, mas não foi possível entrar automaticamente. Faça login com seus dados.')
      } else {
        setErro(
          error.response?.data?.mensagem ||
          error.response?.data?.detail ||
          'Não foi possível realizar o cadastro. Verifique os dados informados.'
        )
      }
    } finally {
      setCarregando(false)
    }
  }

  function campoONG(nome, titulo, placeholder, tipo = 'text', obrigatorio = true, largo = false) {
    const mensagemErro = errosCampos[nome]
    const ehSenha = tipo === 'password'
    const visivel = Boolean(senhasVisiveis[`ong_${nome}`])
    const tipoInput = ehSenha ? (visivel ? 'text' : 'password') : tipo
    const acaoTexto = visivel
      ? `Ocultar ${titulo.toLowerCase()}`
      : `Mostrar ${titulo.toLowerCase()}`

    const inputElement = (
      <input
        ref={(element) => {
          camposRefs.current[nome] = element
        }}
        id={nome}
        name={nome}
        type={tipoInput}
        value={dadosONG[nome]}
        onChange={atualizarCampoONG}
        placeholder={placeholder}
        required={obrigatorio}
        aria-invalid={Boolean(mensagemErro)}
        className={mensagemErro ? 'cad-input cad-input--invalid' : 'cad-input'}
      />
    )

    return (
      <div className={largo ? 'cad-field cad-field--full' : 'cad-field'} key={nome}>
        <label className="cad-label" htmlFor={nome}>
          {titulo}
          {!obrigatorio && <span className="cad-optional">opcional</span>}
        </label>

        {ehSenha ? (
          <div className="cad-password">
            {inputElement}
            <button
              type="button"
              className="cad-toggle"
              onClick={() => alternarVisibilidadeSenha(`ong_${nome}`)}
              aria-pressed={visivel}
              aria-label={acaoTexto}
              title={acaoTexto}
            >
              <IconeOlho aberto={visivel} />
            </button>
          </div>
        ) : (
          inputElement
        )}

        {nome === 'cep' && consultandoCEP && (
          <small className="cad-hint">Consultando CEP...</small>
        )}

        {mensagemErro && (
          <small className="cad-field-error">{mensagemErro}</small>
        )}

        {nome === 'cep' && erroCEP && !mensagemErro && (
          <small className="cad-field-error">{erroCEP}</small>
        )}
      </div>
    )
  }

  function campoAjudante(nome, titulo, valor, alterar, placeholder, tipo = 'text') {
    const mensagemErro = errosCampos[nome]
    const ehSenha = tipo === 'password'
    const visivel = Boolean(senhasVisiveis[`aj_${nome}`])
    const tipoInput = ehSenha ? (visivel ? 'text' : 'password') : tipo
    const acaoTexto = visivel
      ? `Ocultar ${titulo.toLowerCase()}`
      : `Mostrar ${titulo.toLowerCase()}`

    const inputElement = (
      <input
        ref={(element) => {
          camposRefs.current[nome] = element
        }}
        id={nome}
        type={tipoInput}
        value={valor}
        onChange={(event) => {
          alterar(event.target.value)
          limparErroCampo(nome)

          if (nome === 'senha' || nome === 'confirmarSenha') {
            limparErroCampo('confirmarSenha')
          }
        }}
        placeholder={placeholder}
        required
        aria-invalid={Boolean(mensagemErro)}
        className={mensagemErro ? 'cad-input cad-input--invalid' : 'cad-input'}
      />
    )

    return (
      <div className="cad-field">
        <label className="cad-label" htmlFor={nome}>{titulo}</label>

        {ehSenha ? (
          <div className="cad-password">
            {inputElement}
            <button
              type="button"
              className="cad-toggle"
              onClick={() => alternarVisibilidadeSenha(`aj_${nome}`)}
              aria-pressed={visivel}
              aria-label={acaoTexto}
              title={acaoTexto}
            >
              <IconeOlho aberto={visivel} />
            </button>
          </div>
        ) : (
          inputElement
        )}

        {mensagemErro && (
          <small className="cad-field-error">{mensagemErro}</small>
        )}
      </div>
    )
  }

  const ehONG = tipoCadastro === 'ONG'

  return (
    <main className="cad-page">
      <div className={ehONG ? 'cad-shell cad-shell--ong' : 'cad-shell'}>
        {/* Lado escuro com a mensagem de boas-vindas */}
        <aside className="cad-aside">
          <Link to="/" className="cad-brand">
            Faz<span>Ponte</span>
          </Link>

          <div className="cad-aside-body">
            <p className="cad-eyebrow">Crie sua conta</p>
            <h1 className="cad-title">
              O amor faz <span>a ponte</span>
            </h1>
            <p className="cad-lead">
              Escolha como deseja participar: ajudando campanhas perto de você
              ou cadastrando a sua ONG.
            </p>
          </div>

          <ul className="cad-points">
            <li>Doe para quem precisa</li>
            <li>Seja voluntário</li>
            <li>Apadrinhe uma causa</li>
          </ul>
        </aside>

        {/* Formulário */}
        <section className="cad-card">
          <p className="cad-eyebrow">Cadastro</p>
          <h2 className="cad-card-title">
            Faça parte do <span>FazPonte</span>
          </h2>
          <p className="cad-card-text">
            O amor faz a ponte. Escolha como deseja participar.
          </p>

          <div className="cad-options" role="group" aria-label="Tipo de cadastro">
            <button
              type="button"
              className={ehONG ? 'cad-option' : 'cad-option cad-option--selected'}
              aria-pressed={!ehONG}
              onClick={() => mudarTipo('AJUDANTE')}
            >
              Quero ajudar
            </button>

            <button
              type="button"
              className={ehONG ? 'cad-option cad-option--selected' : 'cad-option'}
              aria-pressed={ehONG}
              onClick={() => mudarTipo('ONG')}
            >
              Sou uma ONG
            </button>
          </div>

          <form className="cad-form" onSubmit={cadastrar} noValidate>
            {!ehONG ? (
              <div className="cad-stack">
                {campoAjudante(
                  'nomeCompleto',
                  'Nome completo',
                  nomeCompleto,
                  setNomeCompleto,
                  'Digite seu nome completo'
                )}

                {campoAjudante(
                  'emailAcesso',
                  'E-mail',
                  emailAcesso,
                  setEmailAcesso,
                  'seuemail@exemplo.com',
                  'email'
                )}

                {campoAjudante(
                  'senha',
                  'Senha',
                  senha,
                  setSenha,
                  'Crie uma senha',
                  'password'
                )}

                {campoAjudante(
                  'confirmarSenha',
                  'Confirmar senha',
                  confirmarSenha,
                  setConfirmarSenha,
                  'Digite a senha novamente',
                  'password'
                )}
              </div>
            ) : (
              <>
                <div className="cad-ong-intro">
                  <h3 className="cad-ong-title">Cadastro de ONG</h3>
                  <p>Preencha os dados da sua instituição.</p>
                </div>

                <div className="cad-section">
                  <div className="cad-section-head">
                    <span className="cad-step">01</span>
                    <h3 className="cad-section-title">Dados da instituição</h3>
                  </div>

                  <div className="cad-grid">
                    {campoONG('nome', 'Nome da ONG', 'Nome da instituição')}
                    {campoONG('cnpj', 'CNPJ', '00.000.000/0000-00', 'text', false)}
                    {campoONG('emailInstitucional', 'E-mail institucional', 'contato@ong.org.br', 'email')}
                    {campoONG('whatsapp', 'WhatsApp', '(00) 00000-0000')}

                    <div className="cad-field cad-field--full">
                      <label className="cad-label" htmlFor="descricao">
                        Descrição da ONG
                      </label>
                      <textarea
                        ref={(element) => {
                          camposRefs.current.descricao = element
                        }}
                        id="descricao"
                        name="descricao"
                        value={dadosONG.descricao}
                        onChange={atualizarCampoONG}
                        placeholder="Conte um pouco sobre a atuação da instituição"
                        required
                        aria-invalid={Boolean(errosCampos.descricao)}
                        className={
                          errosCampos.descricao
                            ? 'cad-input cad-textarea cad-input--invalid'
                            : 'cad-input cad-textarea'
                        }
                      />
                      {errosCampos.descricao && (
                        <small className="cad-field-error">
                          {errosCampos.descricao}
                        </small>
                      )}
                    </div>
                  </div>
                </div>

                <div className="cad-section">
                  <div className="cad-section-head">
                    <span className="cad-step">02</span>
                    <h3 className="cad-section-title">Endereço</h3>
                  </div>

                  <div className="cad-grid">
                    {campoONG('cep', 'CEP', '00000-000')}
                    {campoONG('estado', 'Estado', 'Ex.: RJ')}
                    {campoONG('cidade', 'Cidade', 'Cidade')}
                    {campoONG('bairro', 'Bairro', 'Bairro')}
                    {campoONG('rua', 'Rua', 'Rua ou avenida')}
                    {campoONG('numero', 'Número', 'Número')}
                    {campoONG('complemento', 'Complemento', 'Sala, bloco, referência', 'text', false, true)}

                    <div className="cad-field cad-field--full">
                      <SeletorImagem
                        id="logoArquivo"
                        rotulo="Logo da ONG (opcional)"
                        arquivo={logoArquivo}
                        urlAtual=""
                        onArquivo={setLogoArquivo}
                        onErro={setLogoErro}
                      />

                      {logoErro && (
                        <small className="cad-field-error">{logoErro}</small>
                      )}
                    </div>
                  </div>
                </div>

                <div className="cad-section">
                  <div className="cad-section-head">
                    <span className="cad-step">03</span>
                    <h3 className="cad-section-title">Responsável e acesso</h3>
                  </div>

                  <div className="cad-grid">
                    {campoONG('nomeResponsavel', 'Nome do responsável', 'Nome completo')}
                    {campoONG('emailAcesso', 'E-mail de acesso', 'E-mail para entrar na plataforma', 'email')}
                    {campoONG('senha', 'Senha', 'Crie uma senha', 'password')}
                    {campoONG('confirmarSenha', 'Confirmar senha', 'Digite novamente', 'password')}
                  </div>
                </div>
              </>
            )}

            {erro && (
              <p className="cad-alert cad-alert--error" role="alert">
                {erro}
              </p>
            )}
            {sucesso && (
              <p className="cad-alert cad-alert--success" role="status">
                {sucesso}
              </p>
            )}

            <button type="submit" className="cad-button" disabled={carregando}>
              {carregando ? 'Criando sua conta...' : 'Criar minha conta'}
            </button>
          </form>

          <p className="cad-login">
            Já tem uma conta? <Link to="/login">Entrar</Link>
          </p>
        </section>
      </div>
    </main>
  )
}

export default Cadastro