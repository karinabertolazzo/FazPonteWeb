import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import MenuUsuario from '../MenuUsuario/MenuUsuario'
import './Header.css'

const classeLink = ({ isActive }) => (isActive ? 'is-active' : '')

function Header() {
  const [logado, setLogado] = useState(
    Boolean(localStorage.getItem('token'))
  )
  const [nomeOng, setNomeOng] = useState('')
  const [logoOng, setLogoOng] = useState('')
  const [menuAberto, setMenuAberto] = useState(false)
  const [rolou, setRolou] = useState(false)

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

  // Fecha o menu do celular ao trocar de página.
  useEffect(() => {
    setMenuAberto(false)
  }, [location.pathname])

  // Fecha o menu do celular com a tecla Esc.
  useEffect(() => {
    if (!menuAberto) return

    function aoTeclar(event) {
      if (event.key === 'Escape') setMenuAberto(false)
    }

    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [menuAberto])

  // Mostra uma sombra no cabeçalho quando a página rola.
  useEffect(() => {
    function aoRolar() {
      setRolou(window.scrollY > 8)
    }

    aoRolar()
    window.addEventListener('scroll', aoRolar, { passive: true })
    return () => window.removeEventListener('scroll', aoRolar)
  }, [])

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
    <header className={`header ${rolou ? 'is-rolou' : ''}`}>
      <div className="header-inner">
        <Link to="/" className="logo">
          <span className="logo-icon">♡</span>
          <span>Faz<strong>Ponte</strong></span>
        </Link>

        <nav
          id="navegacao-principal"
          className={`navigation ${menuAberto ? 'is-aberto' : ''}`}
          aria-label="Navegação principal"
        >
          <NavLink to="/" end className={classeLink}>Início</NavLink>
          <NavLink to="/campanhas" className={classeLink}>Campanhas</NavLink>
          <NavLink to="/ongs" className={classeLink}>ONGs</NavLink>
          <NavLink to="/sobre" className={classeLink}>Sobre</NavLink>
          <NavLink to="/contato" className={classeLink}>Contato</NavLink>

          {!logado && (
            <div className="navigation-auth">
              <Link to="/login" className="login-link">
                Entrar
              </Link>

              <Link to="/cadastro" className="register-button">
                Cadastrar
              </Link>
            </div>
          )}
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
            <div className="header-visitante">
              <Link to="/login" className="login-link">
                Entrar
              </Link>

              <Link to="/cadastro" className="register-button">
                Cadastrar
              </Link>
            </div>
          )}

          <button
            type="button"
            className={`header-toggle ${menuAberto ? 'is-aberto' : ''}`}
            onClick={() => setMenuAberto((atual) => !atual)}
            aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuAberto}
            aria-controls="navegacao-principal"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header