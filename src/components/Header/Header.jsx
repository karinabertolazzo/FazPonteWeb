import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import MenuUsuarioOng from '../MenuUsuarioOng/MenuUsuarioOng'
import './Header.css'

function Header() {
  const [logado, setLogado] = useState(
    Boolean(localStorage.getItem('token'))
  )

  const location = useLocation()

  useEffect(() => {
    setLogado(Boolean(localStorage.getItem('token')))
  }, [location.pathname])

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
          <MenuUsuarioOng />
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