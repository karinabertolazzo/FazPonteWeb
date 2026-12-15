import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { urlImagem } from '../../utils/campanhasUtils'
import './MenuUsuario.css'

// Menu do usuário logado (dropdown no cabeçalho).
function MenuUsuario({ nome, temOng, logoUrl, onSair }) {
  const [aberto, setAberto] = useState(false)
  const [logoQuebrada, setLogoQuebrada] = useState(false)
  const raiz = useRef(null)
  const location = useLocation()

  // Fecha ao trocar de página (ou de aba do painel).
  useEffect(() => {
    setAberto(false)
  }, [location.pathname, location.search])

  // Se a logo mudar, tenta carregar de novo.
  useEffect(() => {
    setLogoQuebrada(false)
  }, [logoUrl])

  // Fecha ao clicar fora ou apertar Esc.
  useEffect(() => {
    if (!aberto) return

    function aoClicarFora(event) {
      if (raiz.current && !raiz.current.contains(event.target)) {
        setAberto(false)
      }
    }

    function aoTeclar(event) {
      if (event.key === 'Escape') setAberto(false)
    }

    document.addEventListener('mousedown', aoClicarFora)
    document.addEventListener('keydown', aoTeclar)

    return () => {
      document.removeEventListener('mousedown', aoClicarFora)
      document.removeEventListener('keydown', aoTeclar)
    }
  }, [aberto])

  const rotulo = nome || (temOng ? 'Minha ONG' : 'Minha conta')
  const inicial = rotulo.trim().charAt(0).toUpperCase()
  const mostrarLogo = Boolean(logoUrl) && !logoQuebrada

  return (
    <div className="menu-usuario" ref={raiz}>
      <button
        type="button"
        className="menu-usuario-botao"
        onClick={() => setAberto((atual) => !atual)}
        aria-haspopup="menu"
        aria-expanded={aberto}
      >
        <span
          className={`menu-usuario-avatar ${mostrarLogo ? 'tem-logo' : ''}`}
          aria-hidden="true"
        >
          {mostrarLogo ? (
            <img
              src={urlImagem(logoUrl)}
              alt=""
              onError={() => setLogoQuebrada(true)}
            />
          ) : (
            inicial
          )}
        </span>
        <span className="menu-usuario-nome">{rotulo}</span>
        <span
          className={`menu-usuario-seta ${aberto ? 'is-aberto' : ''}`}
          aria-hidden="true"
        >
          ▾
        </span>
      </button>

      {aberto && (
        <div className="menu-usuario-lista" role="menu">
          {temOng ? (
            <>
              <span className="menu-usuario-titulo">Área da ONG</span>

              <Link to="/painel-ong?aba=campanhas" role="menuitem">
                Minhas campanhas
              </Link>

              <Link to="/cadastro-campanha" role="menuitem">
                + Nova campanha
              </Link>

              <Link to="/painel-ong?aba=cartinhas" role="menuitem">
                Cartinhas
              </Link>

              <Link to="/painel-ong?aba=perfil" role="menuitem">
                Meu perfil
              </Link>

              <hr />
            </>
          ) : (
            <>
              <span className="menu-usuario-titulo">Minha conta</span>

              <Link to="/meu-perfil" role="menuitem">
                Meu perfil
              </Link>
            </>
          )}

          <Link to="/minhas-cartinhas" role="menuitem">
            Minhas cartinhas apadrinhadas
          </Link>

          <hr />

          <button
            type="button"
            className="menu-usuario-sair"
            role="menuitem"
            onClick={onSair}
          >
            Sair
          </button>
        </div>
      )}
    </div>
  )
}

export default MenuUsuario