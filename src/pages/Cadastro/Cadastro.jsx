
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'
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

function Cadastro() {
  const [tipoCadastro, setTipoCadastro] = useState('AJUDANTE')
  const [nomeCompleto, setNomeCompleto] = useState('')
  const [emailAcesso, setEmailAcesso] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmarSenha, setConfirmarSenha] = useState('')
  const [dadosONG, setDadosONG] = useState(camposONG)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [errosCampos, setErrosCampos] = useState({})
  const [carregando, setCarregando] = useState(false)
  const [consultandoCEP, setConsultandoCEP] = useState(false)
  const [erroCEP, setErroCEP] = useState('')

  const requisicaoCEP = useRef(0)
  const camposRefs = useRef({})
  const navigate = useNavigate()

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

    if (dadosONG.logoUrl.trim()) {
      try {
        new URL(dadosONG.logoUrl)
      } catch {
        novosErros.logoUrl = 'Digite uma URL válida.'
      }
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

      setSucesso('Cadastro realizado! Redirecionando...')
      navigate('/')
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

  function campoONG(nome, titulo, placeholder, tipo = 'text', obrigatorio = true) {
    const mensagemErro = errosCampos[nome]

    return (
      <div className="register-field" key={nome}>
        <label htmlFor={nome}>{titulo}</label>
        <input
          ref={(element) => {
            camposRefs.current[nome] = element
          }}
          id={nome}
          name={nome}
          type={tipo}
          value={dadosONG[nome]}
          onChange={atualizarCampoONG}
          placeholder={placeholder}
          required={obrigatorio}
          aria-invalid={Boolean(mensagemErro)}
          className={mensagemErro ? 'field-invalid' : ''}
        />

        {nome === 'cep' && consultandoCEP && (
          <small>Consultando CEP...</small>
        )}

        {mensagemErro && (
          <small className="field-error-message">{mensagemErro}</small>
        )}

        {nome === 'cep' && erroCEP && !mensagemErro && (
          <small className="field-error-message">{erroCEP}</small>
        )}
      </div>
    )
  }

  function campoAjudante(nome, titulo, valor, alterar, placeholder, tipo = 'text') {
    const mensagemErro = errosCampos[nome]

    return (
      <div className="register-field">
        <label htmlFor={nome}>{titulo}</label>
        <input
          ref={(element) => {
            camposRefs.current[nome] = element
          }}
          id={nome}
          type={tipo}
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
          className={mensagemErro ? 'field-invalid' : ''}
        />

        {mensagemErro && (
          <small className="field-error-message">{mensagemErro}</small>
        )}
      </div>
    )
  }

  return (
    <main className="register-page">
      <section className="register-card">
        <h1>Faça parte do FazPonte</h1>
        <p>O amor faz a ponte. Escolha como deseja participar.</p>

        {tipoCadastro === 'AJUDANTE' ? (
          <div className="register-options">
            <button
              type="button"
              className="selected"
              onClick={() => mudarTipo('AJUDANTE')}
            >
              Quero ajudar
            </button>

            <button
              type="button"
              onClick={() => mudarTipo('ONG')}
            >
              Sou uma ONG
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              className="back-register"
              onClick={() => mudarTipo('AJUDANTE')}
            >
              ← Voltar para quem quer ajudar
            </button>

            <h2>Cadastro de ONG</h2>
            <p>Preencha os dados da sua instituição.</p>
          </>
        )}

        <form onSubmit={cadastrar} noValidate>
          {tipoCadastro === 'AJUDANTE' ? (
            <>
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
            </>
          ) : (
            <>
              <h3>Dados da instituição</h3>

              <div className="register-grid">
                {campoONG('nome', 'Nome da ONG', 'Nome da instituição')}
                {campoONG('cnpj', 'CNPJ', '00.000.000/0000-00', 'text', false)}
                {campoONG('emailInstitucional', 'E-mail institucional', 'contato@ong.org.br', 'email')}
                {campoONG('whatsapp', 'WhatsApp', '(00) 00000-0000')}
              </div>

              <div className="register-field">
                <label htmlFor="descricao">Descrição da ONG</label>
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
                  className={errosCampos.descricao ? 'field-invalid' : ''}
                />
                {errosCampos.descricao && (
                  <small className="field-error-message">
                    {errosCampos.descricao}
                  </small>
                )}
              </div>

              <h3>Endereço</h3>

              <div className="register-grid">
                {campoONG('cep', 'CEP', '00000-000')}
                {campoONG('estado', 'Estado', 'Ex.: RJ')}
                {campoONG('cidade', 'Cidade', 'Cidade')}
                {campoONG('bairro', 'Bairro', 'Bairro')}
                {campoONG('rua', 'Rua', 'Rua ou avenida')}
                {campoONG('numero', 'Número', 'Número')}
              </div>

              {campoONG('complemento', 'Complemento', 'Sala, bloco, referência (opcional)', 'text', false)}
              {campoONG('logoUrl', 'URL da logo', 'https://...', 'url', false)}

              <h3>Responsável e acesso</h3>

              <div className="register-grid">
                {campoONG('nomeResponsavel', 'Nome do responsável', 'Nome completo')}
                {campoONG('emailAcesso', 'E-mail de acesso', 'E-mail para entrar na plataforma', 'email')}
                {campoONG('senha', 'Senha', 'Crie uma senha', 'password')}
                {campoONG('confirmarSenha', 'Confirmar senha', 'Digite novamente', 'password')}
              </div>
            </>
          )}

          {erro && <p className="register-form-error">{erro}</p>}
          {sucesso && <p className="register-success">{sucesso}</p>}

          <button
            type="submit"
            className="register-submit"
            disabled={carregando}
          >
            {carregando ? 'Criando sua conta...' : 'Criar minha conta'}
          </button>
        </form>

        <p className="register-login">
          Já tem uma conta? <Link to="/login">Entrar</Link>
        </p>
      </section>
    </main>
  )
}

export default Cadastro
