import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'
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

function lerOngSalva() {
  const chaves = ['ong', 'usuario', 'user', 'nomeOng', 'ongNome']
  for (const chave of chaves) {
    const bruto = localStorage.getItem(chave) || sessionStorage.getItem(chave)
    if (!bruto) continue
    const nome = extrairNomeOng(bruto)
    if (nome) return { nome }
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

  const dadosOng = ongProp || ongLocal
  const nomeExibicao = extrairNomeOng(dadosOng) || 'ONG'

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
          {obterIniciais(nomeExibicao)}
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