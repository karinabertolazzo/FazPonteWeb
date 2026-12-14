import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import MenuUsuario from '../MenuUsuario/MenuUsuario'
import './Header.css'

function Header() {
  const [logado, setLogado] = useState(
    Boolean(localStorage.getItem('token'))
  )
  const [nomeOng, setNomeOng] = useState('')
  const [logoOng, setLogoOng] = useState('')

  const location = useLocation()
  const navigate = useNavigate()

  const temOng = Boolean(localStorage.getItem('ongId'))

  function limparSessao() {
    localStorage.removeItem('token')
    localStorage.removeItem('usuarioId')
    localStorage.removeItem('ongId')
    setLogado(false)
    setNomeOng('')
    setLogoOng('')
  }

  function sair() {
    limparSessao()
    navigate('/')
  }

  // Atualiza o estado de login a cada troca de página.
  useEffect(() => {
    setLogado(Boolean(localStorage.getItem('token')))
  }, [location.pathname])

  // Busca o nome e a logo da ONG para mostrar no menu.
  useEffect(() => {
    if (!logado || !temOng) return

    let ativo = true

    api
      .get('/ongs/minha')
      .then((resposta) => {
        if (ativo) {
          setNomeOng(resposta.data?.nome || '')
          setLogoOng(resposta.data?.logoUrl || '')
        }
      })
      .catch((error) => {
        // Token vencido: encerra a sessão.
        if (ativo && error.response?.status === 401) {
          limparSessao()
        }
      })

    return () => {
      ativo = false
    }
  }, [logado, temOng, location.pathname])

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
          <MenuUsuario
            nome={nomeOng}
            logoUrl={logoOng}
            temOng={temOng}
            onSair={sair}
          />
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