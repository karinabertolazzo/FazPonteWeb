import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import './Header.css'

function Header() {
  const [logado, setLogado] = useState(
    Boolean(localStorage.getItem('token'))
  )

  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setLogado(Boolean(localStorage.getItem('token')))
  }, [location.pathname])

  function sair() {
    localStorage.removeItem('token')
    setLogado(false)
    navigate('/')
  }

  return (
    <header className="header">
      <Link to="/" className="logo">
        <span className="logo-icon">♡</span>
        <span>Faz<strong>Ponte</strong></span>
      </Link>

      <nav className="navigation">
        <Link to="/">Início</Link>
        <Link to="/campanhas">Campanhas</Link>
        <Link to="/ongs">ONGs</Link>
        <Link to="/sobre">Sobre</Link>
        <Link to="/contato">Contato</Link>
      </nav>

      <div className="header-actions">
        {logado ? (
          <button
            type="button"
            className="login-link"
            onClick={sair}
          >
            Sair
          </button>
        ) : (
          <>
            <Link to="/login" className="login-link">
              Entrar
            </Link>

            <Link to="/cadastro" className="register-button">
              Cadastrar
            </Link>
          </>
        )}
      </div>
    </header>
  )
}

export default Header