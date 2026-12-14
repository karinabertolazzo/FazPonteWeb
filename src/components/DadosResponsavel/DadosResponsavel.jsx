import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'
import './DadosResponsavel.css'

function mensagemDeErro(error, padrao) {
  const dados = error?.response?.data

  if (typeof dados === 'string' && dados) return dados
  return dados?.message || dados?.erro || padrao
}

function IconeOlho({ aberto }) {
  if (aberto) {
    // Senha visível -> mostra olho aberto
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

  // Senha oculta -> mostra olho cortado/fechado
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

function CampoSenha({
  label,
  value,
  onChange,
  autoComplete,
  minLength,
  visivel,
  onToggleVisivel,
}) {
  const acaoTexto = visivel
    ? `Ocultar ${label.toLowerCase()}`
    : `Mostrar ${label.toLowerCase()}`

  return (
    <label className="fp-field">
      {label}
      <div className="dr-senha-caixa">
        <input
          className="fp-input"
          type={visivel ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          minLength={minLength}
        />
        <button
          type="button"
          className="dr-senha-olho"
          onClick={onToggleVisivel}
          aria-label={acaoTexto}
          title={acaoTexto}
        >
          <IconeOlho aberto={visivel} />
        </button>
      </div>
    </label>
  )
}

// Seção do perfil da ONG: dados da pessoa responsável pela conta
// (nome, e-mail de acesso e senha). Usa /usuarios/me.
function DadosResponsavel() {
  const navigate = useNavigate()

  const [carregando, setCarregando] = useState(true)
  const [nomeCompleto, setNomeCompleto] = useState('')
  const [emailAcesso, setEmailAcesso] = useState('')
  const [emailOriginal, setEmailOriginal] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')

  const [senhaAtual, setSenhaAtual] = useState('')
  const [novaSenha, setNovaSenha] = useState('')
  const [confirmarSenha, setConfirmarSenha] = useState('')
  const [mostrarSenhaAtual, setMostrarSenhaAtual] = useState(false)
  const [mostrarNovaSenha, setMostrarNovaSenha] = useState(false)
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false)
  const [salvandoSenha, setSalvandoSenha] = useState(false)
  const [mensagemSenha, setMensagemSenha] = useState('')
  const [erroSenha, setErroSenha] = useState('')

  useEffect(() => {
    let ativo = true

    async function carregar() {
      try {
        const { data } = await api.get('/usuarios/me')

        if (!ativo) return

        setNomeCompleto(data.nomeCompleto || '')
        setEmailAcesso(data.emailAcesso || '')
        setEmailOriginal(data.emailAcesso || '')
      } catch (error) {
        console.error('Erro ao carregar responsável:', error)

        if (ativo) {
          setErro(
            mensagemDeErro(error, 'Não foi possível carregar os dados do responsável.')
          )
        }
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    carregar()

    return () => {
      ativo = false
    }
  }, [])

  function sairDaConta() {
    ;['token', 'usuarioId', 'ongId'].forEach((chave) => {
      localStorage.removeItem(chave)
      sessionStorage.removeItem(chave)
    })

    navigate('/login')
  }

  async function salvarDados(event) {
    event.preventDefault()
    setMensagem('')
    setErro('')

    const nome = nomeCompleto.trim()
    const email = emailAcesso.trim()

    if (!nome || !email) {
      setErro('Preencha o nome e o e-mail do responsável.')
      return
    }

    const emailMudou = email.toLowerCase() !== emailOriginal.toLowerCase()

    setSalvando(true)

    try {
      const { data } = await api.put('/usuarios/me', {
        nomeCompleto: nome,
        emailAcesso: email,
      })

      setNomeCompleto(data.nomeCompleto || nome)
      setEmailAcesso(data.emailAcesso || email)
      setEmailOriginal(data.emailAcesso || email)

      if (emailMudou) {
        // O login usa o e-mail: é preciso entrar de novo com o novo e-mail.
        setMensagem(
          'Dados atualizados! Como o e-mail mudou, entre novamente com o novo e-mail.'
        )
        setTimeout(sairDaConta, 2500)
        return
      }

      setMensagem('Dados do responsável atualizados com sucesso!')
    } catch (error) {
      console.error('Erro ao salvar responsável:', error)
      setErro(mensagemDeErro(error, 'Não foi possível salvar os dados do responsável.'))
    } finally {
      setSalvando(false)
    }
  }

  async function trocarSenha(event) {
    event.preventDefault()
    setMensagemSenha('')
    setErroSenha('')

    if (!senhaAtual || !novaSenha || !confirmarSenha) {
      setErroSenha('Preencha a senha atual, a nova senha e a confirmação.')
      return
    }

    if (novaSenha.length < 8) {
      setErroSenha('A nova senha deve ter no mínimo 8 caracteres.')
      return
    }

    if (novaSenha !== confirmarSenha) {
      setErroSenha('A confirmação não é igual à nova senha.')
      return
    }

    if (novaSenha === senhaAtual) {
      setErroSenha('A nova senha deve ser diferente da senha atual.')
      return
    }

    setSalvandoSenha(true)

    try {
      await api.put('/usuarios/me/senha', { senhaAtual, novaSenha })

      setSenhaAtual('')
      setNovaSenha('')
      setConfirmarSenha('')
      setMostrarSenhaAtual(false)
      setMostrarNovaSenha(false)
      setMostrarConfirmarSenha(false)
      setMensagemSenha('Senha alterada com sucesso!')
    } catch (error) {
      console.error('Erro ao alterar senha:', error)
      setErroSenha(mensagemDeErro(error, 'Não foi possível alterar a senha.'))
    } finally {
      setSalvandoSenha(false)
    }
  }

  return (
    <>
      <div className="fp-secao fp-secao--dividida">
        <span className="fp-secao-icone" aria-hidden="true">■</span>
        <div>
          <h2 className="fp-titulo">
            Dados do <span className="fp-destaque">responsável</span>
          </h2>
          <p className="fp-sub">
            Pessoa que acessa e gerencia a conta da ONG no FazPonte.
          </p>
        </div>
      </div>

      {carregando ? (
        <p className="fp-sub">Carregando dados do responsável...</p>
      ) : (
        <form className="fp-form" onSubmit={salvarDados}>
          <div className="fp-grade">
            <label className="fp-field">
              Nome completo
              <input
                className="fp-input"
                name="nomeCompleto"
                value={nomeCompleto}
                onChange={(event) => setNomeCompleto(event.target.value)}
                autoComplete="name"
                required
              />
            </label>

            <label className="fp-field">
              E-mail de acesso
              <input
                className="fp-input"
                name="emailAcesso"
                type="email"
                value={emailAcesso}
                onChange={(event) => setEmailAcesso(event.target.value)}
                autoComplete="email"
                required
              />
            </label>
          </div>

          <p className="fp-sub">
            Se você mudar o e-mail de acesso, será preciso entrar novamente
            com o novo e-mail.
          </p>

          {mensagem && (
            <p className="fp-alert fp-alert--success" role="status">
              {mensagem}
            </p>
          )}

          {erro && (
            <p className="fp-alert fp-alert--error" role="alert">
              {erro}
            </p>
          )}

          <div className="fp-perfil-salvar">
            <button
              type="submit"
              className="fp-btn fp-btn--primary fp-btn--lg"
              disabled={salvando}
            >
              {salvando ? 'Salvando...' : 'Salvar dados do responsável'}
            </button>
          </div>
        </form>
      )}

      <div className="fp-secao fp-secao--dividida">
        <span className="fp-secao-icone" aria-hidden="true">■</span>
        <div>
          <h2 className="fp-titulo">
            Alterar <span className="fp-destaque">senha</span>
          </h2>
        </div>
      </div>

      <form className="fp-form" onSubmit={trocarSenha}>
        <div className="dr-senha-pilha">
          <CampoSenha
            label="Senha atual"
            value={senhaAtual}
            onChange={(event) => setSenhaAtual(event.target.value)}
            autoComplete="current-password"
            visivel={mostrarSenhaAtual}
            onToggleVisivel={() => setMostrarSenhaAtual((atual) => !atual)}
          />

          <CampoSenha
            label="Nova senha"
            value={novaSenha}
            onChange={(event) => setNovaSenha(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            visivel={mostrarNovaSenha}
            onToggleVisivel={() => setMostrarNovaSenha((atual) => !atual)}
          />

          <CampoSenha
            label="Confirmar nova senha"
            value={confirmarSenha}
            onChange={(event) => setConfirmarSenha(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            visivel={mostrarConfirmarSenha}
            onToggleVisivel={() => setMostrarConfirmarSenha((atual) => !atual)}
          />
        </div>

        {mensagemSenha && (
          <p className="fp-alert fp-alert--success" role="status">
            {mensagemSenha}
          </p>
        )}

        {erroSenha && (
          <p className="fp-alert fp-alert--error" role="alert">
            {erroSenha}
          </p>
        )}

        <div className="fp-perfil-salvar">
          <button
            type="submit"
            className="fp-btn fp-btn--primary fp-btn--lg"
            disabled={salvandoSenha}
          >
            {salvandoSenha ? 'Alterando...' : 'Alterar senha'}
          </button>
        </div>
      </form>
    </>
  )
}

export default DadosResponsavel