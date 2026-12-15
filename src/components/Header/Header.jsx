import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { aoPerfilAtualizado, lerFotoLocal } from '../../utils/fotoUsuario'
import MenuUsuario from '../MenuUsuario/MenuUsuario'
import logoFazPonte from '../../assets/logo5.png'
import './Header.css'

const classeLink = ({ isActive }) => (isActive ? 'is-active' : '')

function Header() {
  const [logado, setLogado] = useState(
    Boolean(localStorage.getItem('token'))
  )
  // Nome e imagem mostrados no menu (da ONG ou da pessoa logada).
  const [nomeMenu, setNomeMenu] = useState('')
  const [imagemMenu, setImagemMenu] = useState('')
  const [menuAberto, setMenuAberto] = useState(false)
  const [rolou, setRolou] = useState(false)
  const [versaoPerfil, setVersaoPerfil] = useState(0)

  const location = useLocation()
  const navigate = useNavigate()

  const temOng = Boolean(localStorage.getItem('ongId'))

  function limparSessao() {
    localStorage.removeItem('token')
    localStorage.removeItem('usuarioId')
    localStorage.removeItem('ongId')
    setLogado(false)
    setNomeMenu('')
    setImagemMenu('')
  }

  function sair() {
    limparSessao()
    navigate('/')
  }

  useEffect(() => {
    setLogado(Boolean(localStorage.getItem('token')))
  }, [location.pathname])

  useEffect(() => {
    setMenuAberto(false)
  }, [location.pathname])

  useEffect(() => {
    if (!menuAberto) return

    function aoTeclar(event) {
      if (event.key === 'Escape') setMenuAberto(false)
    }

    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [menuAberto])

  useEffect(() => {
    function aoRolar() {
      setRolou(window.scrollY > 8)
    }

    aoRolar()
    window.addEventListener('scroll', aoRolar, { passive: true })
    return () => window.removeEventListener('scroll', aoRolar)
  }, [])

  // Quando o perfil é editado, busca nome e foto de novo.
  useEffect(() => {
    return aoPerfilAtualizado(() => setVersaoPerfil((atual) => atual + 1))
  }, [])

  // Busca nome e imagem para o menu: da ONG ou da pessoa logada.
  useEffect(() => {
    if (!logado) return

    let ativo = true

    api
      .get(temOng ? '/ongs/minha' : '/usuarios/me')
      .then((resposta) => {
        if (!ativo) return

        const dados = resposta.data

        if (temOng) {
          setNomeMenu(dados?.nome || '')
          setImagemMenu(dados?.logoUrl || '')
        } else {
          setNomeMenu(
            String(dados?.nomeCompleto || '').trim().split(/\s+/)[0] || ''
          )
          setImagemMenu(dados?.fotoUrl || lerFotoLocal(dados?.id))
        }
      })
      .catch((error) => {
        if (ativo && error.response?.status === 401) {
          limparSessao()
        }
      })

    return () => {
      ativo = false
    }
  }, [logado, temOng, location.pathname, versaoPerfil])

  return (
    <header className={`header ${rolou ? 'is-rolou' : ''}`}>
      <div className="header-inner">
        <Link to="/" className="logo" aria-label="FazPonte - Início">
          <img src={logoFazPonte} alt="FazPonte" />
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
              nome={nomeMenu}
              logoUrl={imagemMenu}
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