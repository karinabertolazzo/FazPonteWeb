import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { urlImagem } from '../../utils/campanhasUtils'
import './MenuUsuarioOng.css'

function obterIniciais(nome) {
  if (!nome || typeof nome !== 'string') return 'ONG'
  const limpo = nome.trim()
  if (!limpo || limpo.toLowerCase() === 'minha ong') return 'ONG'

  const partes = limpo.split(/\s+/)
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase()
  return `${partes[0][0] || ''}${partes[1][0] || ''}`.toUpperCase()
}

function extrairNomeOng(obj) {
  if (!obj) return ''
  if (typeof obj === 'string') {
    try {
      return extrairNomeOng(JSON.parse(obj))
    } catch {
      return obj.trim()
    }
  }
  if (typeof obj === 'object') {
    return (
      obj.nome ||
      obj.nomeFantasia ||
      obj.razaoSocial ||
      obj.ong?.nome ||
      obj.usuario?.nome ||
      obj.user?.nome ||
      obj.data?.nome ||
      obj.data?.ong?.nome ||
      ''
    )
  }
  return ''
}

function extrairLogoOng(obj) {
  if (!obj) return ''
  if (typeof obj === 'string') {
    try {
      return extrairLogoOng(JSON.parse(obj))
    } catch {
      return ''
    }
  }
  if (typeof obj === 'object') {
    return (
      obj.logoUrl ||
      obj.logo_url ||
      obj.ong?.logoUrl ||
      obj.ong?.logo_url ||
      obj.usuario?.logoUrl ||
      obj.user?.logoUrl ||
      obj.data?.logoUrl ||
      obj.data?.ong?.logoUrl ||
      ''
    )
  }
  return ''
}

function lerOngSalva() {
  const chaves = ['ong', 'usuario', 'user', 'nomeOng', 'ongNome']
  for (const chave of chaves) {
    const bruto = localStorage.getItem(chave) || sessionStorage.getItem(chave)
    if (!bruto) continue
    const nome = extrairNomeOng(bruto)
    const logoUrl = extrairLogoOng(bruto)
    if (nome || logoUrl) return { nome, logoUrl }
  }
  return null
}

function possuiSessaoAtiva() {
  const chavesToken = ['token', 'authToken', 'accessToken']
  const temToken = chavesToken.some(
    (chave) => Boolean(localStorage.getItem(chave) || sessionStorage.getItem(chave))
  )
  return temToken || Boolean(lerOngSalva())
}

function MenuUsuarioOng({ ong: ongProp }) {
  const [aberto, setAberto] = useState(false)
  const [ongLocal, setOngLocal] = useState(() => ongProp || lerOngSalva())
  const [logado, setLogado] = useState(() => Boolean(ongProp) || possuiSessaoAtiva())
  const [erroLogo, setErroLogo] = useState(false)
  const containerRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (ongProp) {
      setOngLocal(ongProp)
      setLogado(true)
    }
  }, [ongProp])

  useEffect(() => {
    let ativo = true

    async function sincronizarOng() {
      const salva = lerOngSalva()
      const temSessao = Boolean(ongProp) || possuiSessaoAtiva()
      if (ativo) {
        setLogado(temSessao)
        if (salva && !ongProp) setOngLocal((atual) => atual || salva)
      }
      if (!temSessao || ongProp) return

      try {
        const resposta = await api.get('/ongs/minha')
        const dados = resposta.data?.data || resposta.data?.ong || resposta.data
        if (ativo && dados) {
          setOngLocal(dados)
          setLogado(true)
        }
      } catch {
        // mantém dados locais se a requisição falhar
      }
    }

    sincronizarOng()
    return () => {
      ativo = false
    }
  }, [ongProp])

  useEffect(() => {
    function aoClicarFora(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setAberto(false)
      }
    }

    document.addEventListener('mousedown', aoClicarFora)
    return () => document.removeEventListener('mousedown', aoClicarFora)
  }, [])

  const dadosOng = ongProp || ongLocal
  const nomeExibicao = extrairNomeOng(dadosOng) || 'ONG'
  const logoBruta = extrairLogoOng(dadosOng)
  const logoUrl = logoBruta ? urlImagem(logoBruta) : ''

  useEffect(() => {
    setErroLogo(false)
  }, [logoUrl])

  function sair() {
    const chaves = [
      'token',
      'authToken',
      'accessToken',
      'usuario',
      'user',
      'ong',
      'nomeOng',
      'ongNome',
    ]
    chaves.forEach((chave) => {
      localStorage.removeItem(chave)
      sessionStorage.removeItem(chave)
    })

    if (api.defaults?.headers?.common?.Authorization) {
      delete api.defaults.headers.common.Authorization
    }

    setAberto(false)
    setLogado(false)
    navigate('/login')
  }

  if (!logado) return null

  return (
    <div className="fp-user-menu" ref={containerRef}>
      <button
        type="button"
        className="fp-user-trigger"
        onClick={() => setAberto((prev) => !prev)}
        aria-expanded={aberto}
        aria-haspopup="menu"
      >
        <span className="fp-user-avatar" aria-hidden="true">
          {logoUrl && !erroLogo ? (
            <img
              src={logoUrl}
              alt={nomeExibicao}
              onError={() => setErroLogo(true)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                borderRadius: 'inherit',
                display: 'block',
              }}
            />
          ) : (
            obterIniciais(nomeExibicao)
          )}
        </span>
        <span className="fp-user-nome">{nomeExibicao}</span>
        <span className="fp-user-seta" aria-hidden="true">
          {aberto ? '▴' : '▾'}
        </span>
      </button>

      {aberto && (
        <div className="fp-user-dropdown" role="menu">
          <Link
            to="/painel-ong"
            className="fp-user-item"
            role="menuitem"
            onClick={() => setAberto(false)}
          >
            Meu painel e perfil
          </Link>
          <Link
            to="/cadastro-campanha"
            className="fp-user-item"
            role="menuitem"
            onClick={() => setAberto(false)}
          >
            + Nova campanha
          </Link>
          <button
            type="button"
            className="fp-user-item fp-user-item--sair"
            role="menuitem"
            onClick={sair}
          >
            Sair da conta
          </button>
        </div>
      )}
    </div>
  )
}

export default MenuUsuarioOng