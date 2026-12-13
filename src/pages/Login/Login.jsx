import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import './Login.css'

function Login() {
  const [emailAcesso, setEmailAcesso] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()

  async function fazerLogin(event) {
    event.preventDefault()
    setErro('')
    setCarregando(true)

    // Garante que o login não envia um token antigo ou vencido.
    localStorage.removeItem('token')
    localStorage.removeItem('usuarioId')
    localStorage.removeItem('ongId')

    try {
      const resposta = await api.post('/auth/login', {
        emailAcesso,
        senha,
      })

      localStorage.setItem('token', resposta.data.token)
      localStorage.setItem('usuarioId', resposta.data.usuarioId)

      if (resposta.data.ongId) {
        localStorage.setItem('ongId', resposta.data.ongId)
      }

      // Volta para a página que a pessoa tentou abrir; ONG cai no painel.
      const paginaPedida = location.state?.from?.pathname

      navigate(paginaPedida || (resposta.data.ongId ? '/painel-ong' : '/'))
    } catch (error) {
      setErro('E-mail ou senha inválidos. Verifique seus dados.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <main className="lg-page">
      <div className="lg-shell">
        {/* Lado escuro com a mensagem de boas-vindas */}
        <aside className="lg-aside">
          <Link to="/" className="lg-brand">
            Faz<span>Ponte</span>
          </Link>

          <div className="lg-aside-body">
            <p className="lg-eyebrow">Bem-vindo de volta</p>
            <h1 className="lg-title">
              Sua ponte para <span>fazer o bem</span>
            </h1>
            <p className="lg-lead">
              Entre para acompanhar campanhas, doar, ser voluntário ou cuidar
              das ações da sua ONG.
            </p>
          </div>

          <ul className="lg-points">
            <li>Doe para quem precisa</li>
            <li>Seja voluntário</li>
            <li>Apadrinhe uma causa</li>
          </ul>
        </aside>

        {/* Formulário */}
        <section className="lg-card">
          <p className="lg-eyebrow">Acesse sua conta</p>
          <h2 className="lg-card-title">
            Entrar no <span>FazPonte</span>
          </h2>
          <p className="lg-card-text">Que bom ter você de volta!</p>

          <form className="lg-form" onSubmit={fazerLogin}>
            <div className="lg-field">
              <label className="lg-label" htmlFor="emailAcesso">
                E-mail
              </label>
              <input
                className="lg-input"
                id="emailAcesso"
                type="email"
                autoComplete="email"
                value={emailAcesso}
                onChange={(event) => setEmailAcesso(event.target.value)}
                placeholder="Seu e-mail"
                required
              />
            </div>

            <div className="lg-field">
              <label className="lg-label" htmlFor="senha">
                Senha
              </label>
              <div className="lg-password">
                <input
                  className="lg-input"
                  id="senha"
                  type={mostrarSenha ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={senha}
                  onChange={(event) => setSenha(event.target.value)}
                  placeholder="Sua senha"
                  required
                />
                <button
                  type="button"
                  className="lg-toggle"
                  onClick={() => setMostrarSenha((atual) => !atual)}
                  aria-pressed={mostrarSenha}
                >
                  {mostrarSenha ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            {erro && (
              <p className="lg-error" role="alert">
                {erro}
              </p>
            )}

            <button className="lg-button" type="submit" disabled={carregando}>
              {carregando ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <p className="lg-register">
            Ainda não tem conta?{' '}
            <Link to="/cadastro" state={location.state}>
              Cadastre-se
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}

export default Login