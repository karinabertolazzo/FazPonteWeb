
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'

function Login() {
  const [emailAcesso, setEmailAcesso] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  const navigate = useNavigate()

  async function fazerLogin(event) {
    event.preventDefault()
    setErro('')
    setCarregando(true)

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

      navigate('/')
    } catch (error) {
      setErro('E-mail ou senha inválidos. Verifique seus dados.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <h1>Entrar no FazPonte</h1>
        <p>Que bom ter você de volta!</p>

        <form onSubmit={fazerLogin}>
          <label htmlFor="emailAcesso">E-mail</label>
          <input
            id="emailAcesso"
            type="email"
            value={emailAcesso}
            onChange={(event) => setEmailAcesso(event.target.value)}
            placeholder="Seu e-mail"
            required
          />

          <label htmlFor="senha">Senha</label>
          <input
            id="senha"
            type="password"
            value={senha}
            onChange={(event) => setSenha(event.target.value)}
            placeholder="Sua senha"
            required
          />

          {erro && <p className="login-error">{erro}</p>}

          <button type="submit" disabled={carregando}>
            {carregando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="login-register">
          Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link>
        </p>
      </section>
    </main>
  )
}

export default Login
