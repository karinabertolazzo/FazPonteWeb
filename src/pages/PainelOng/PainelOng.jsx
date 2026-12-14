import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import api from '../../services/api'
import ModalConfirmacao from '../../components/ModalConfirmacao/ModalConfirmacao'
import GerenciarCartinhas from '../../components/Cartinhas/GerenciarCartinhas'
import SeletorImagem from '../../components/SeletorImagem/SeletorImagem'
import DadosResponsavel from '../../components/DadosResponsavel/DadosResponsavel'
import { enviarImagem } from '../../utils/cartinhasUtils'
import {
  diasRestantes,
  formatarHorario,
  formatarLocal,
  formatarPeriodo,
  formatarPrazoParticipacao,
  urlImagem,
} from '../../utils/campanhasUtils'
import './PainelOng.css'

function mensagemDeErro(error, padrao) {
  const dados = error.response?.data

  if (typeof dados === 'string' && dados) return dados
  return dados?.message || dados?.erro || padrao
}

function iniciaisDaOng(nome) {
  if (!nome) return 'ONG'
  const partes = nome.trim().split(/\s+/)
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase()
  return `${partes[0][0] || ''}${partes[1][0] || ''}`.toUpperCase()
}

function extrairCampanhaAtualizada(respostaData, campanhaAnterior, proximoStatus) {
  const payload = respostaData?.campanha || respostaData?.data || respostaData
  if (!payload || typeof payload !== 'object') {
    return { ...campanhaAnterior, status: proximoStatus }
  }

  return {
    ...campanhaAnterior,
    ...payload,
    id: payload.id ?? campanhaAnterior.id,
    status: payload.status ?? proximoStatus,
  }
}

function DescricaoCampanha({ id, texto, expandida, onToggle }) {
  const pRef = useRef(null)
  const [precisaBotao, setPrecisaBotao] = useState(false)

  useLayoutEffect(() => {
    function verificarCorte() {
      const el = pRef.current
      if (!el) return

      if (expandida) {
        setPrecisaBotao(true)
        return
      }

      setPrecisaBotao(el.scrollHeight > el.clientHeight + 1)
    }

    verificarCorte()
    window.addEventListener('resize', verificarCorte)
    return () => window.removeEventListener('resize', verificarCorte)
  }, [texto, expandida])

  if (!texto) return null

  return (
    <div className="fp-campanha-descricao-wrap">
      <p
        ref={pRef}
        className={`fp-campanha-descricao ${expandida ? 'is-expandida' : ''}`}
      >
        {texto}
      </p>

      {precisaBotao && (
        <button
          type="button"
          className="fp-ver-mais-btn"
          onClick={() => onToggle(id)}
        >
          {expandida ? 'Ver menos' : 'Ver mais'}
        </button>
      )}
    </div>
  )
}

function PainelOng() {
  const navigate = useNavigate()
  // A aba fica na URL (?aba=cartinhas), para o menu do cabeçalho abrir a certa.
  const [searchParams, setSearchParams] = useSearchParams()
  const abaUrl = searchParams.get('aba')
  const abaAtiva =
    abaUrl === 'perfil' || abaUrl === 'cartinhas' ? abaUrl : 'campanhas'

  function setAbaAtiva(aba) {
    setSearchParams({ aba })
  }
  const [menuAberto, setMenuAberto] = useState(false)
  const [ong, setOng] = useState(null)
  const [campanhas, setCampanhas] = useState([])
  const [busca, setBusca] = useState('')
  const [filtroStatus, setFiltroStatus] = useState('TODAS')
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')
  const [campanhaParaExcluir, setCampanhaParaExcluir] = useState(null)
  const [acaoEmAndamento, setAcaoEmAndamento] = useState(null)
  const [logoArquivo, setLogoArquivo] = useState(null)
  const [erroLogo, setErroLogo] = useState('')
  const [descricoesExpandidas, setDescricoesExpandidas] = useState({})

  function toggleDescricao(id) {
    setDescricoesExpandidas((prev) => ({
      ...prev,
      [id]: !prev[id],
    }))
  }

  useEffect(() => {
    carregarDados()
  }, [])

  function sairDaConta() {
    const chaves = [
      'token',
      'authToken',
      'accessToken',
      'usuario',
      'usuarioId',
      'ongId',
      'user',
      'ong',
    ]
    chaves.forEach((chave) => {
      localStorage.removeItem(chave)
      sessionStorage.removeItem(chave)
    })

    if (api.defaults?.headers?.common?.Authorization) {
      delete api.defaults.headers.common.Authorization
    }

    setMenuAberto(false)
    navigate('/login')
  }

  async function carregarDados() {
    setCarregando(true)
    setErro('')

    try {
      const [respostaOng, respostaCampanhas] = await Promise.all([
        api.get('/ongs/minha'),
        api.get('/campanhas/minhas'),
      ])

      setOng(respostaOng.data?.data || respostaOng.data)
      const lista =
        respostaCampanhas.data?.campanhas ||
        respostaCampanhas.data?.data ||
        respostaCampanhas.data
      setCampanhas(Array.isArray(lista) ? lista : [])
    } catch (error) {
      console.error('Erro ao carregar área da ONG:', error)
      setErro('Não foi possível carregar os dados. Verifique seu acesso e tente novamente.')
    } finally {
      setCarregando(false)
    }
  }

  async function alternarStatus(campanha) {
    const desativar = campanha.status === 'ATIVA'
    const proximoStatus = desativar ? 'ENCERRADA' : 'ATIVA'

    setAcaoEmAndamento(campanha.id)
    setMensagem('')
    setErro('')

    try {
      const resposta = await api.patch(
        `/campanhas/${campanha.id}/${desativar ? 'desativar' : 'ativar'}`
      )

      setCampanhas((lista) =>
        lista.map((item) =>
          item.id === campanha.id
            ? extrairCampanhaAtualizada(resposta.data, item, proximoStatus)
            : item
        )
      )

      setMensagem(
        desativar
          ? 'Campanha desativada. Ela não aparece mais na lista pública.'
          : 'Campanha ativada! Ela voltou para a lista pública.'
      )
    } catch (error) {
      console.error('Erro ao alterar status da campanha:', error)
      setErro(mensagemDeErro(error, 'Não foi possível alterar o status da campanha.'))
    } finally {
      setAcaoEmAndamento(null)
    }
  }

  async function excluirCampanha() {
    if (!campanhaParaExcluir) return

    setAcaoEmAndamento(campanhaParaExcluir.id)
    setMensagem('')
    setErro('')

    try {
      await api.delete(`/campanhas/${campanhaParaExcluir.id}`)

      setCampanhas((lista) =>
        lista.filter((item) => item.id !== campanhaParaExcluir.id)
      )

      setMensagem('Campanha excluída.')
    } catch (error) {
      console.error('Erro ao excluir campanha:', error)
      setErro(mensagemDeErro(error, 'Não foi possível excluir a campanha.'))
    } finally {
      setAcaoEmAndamento(null)
      setCampanhaParaExcluir(null)
    }
  }

  function atualizarCampo(event) {
    const { name, value } = event.target

    setOng((dadosAtuais) => ({
      ...dadosAtuais,
      [name]: value,
    }))
  }

  async function salvarPerfil(event) {
    event.preventDefault()
    setSalvando(true)
    setMensagem('')
    setErro('')

    try {
      let logoFinal = ong.logoUrl || ''

      if (logoArquivo) {
        try {
          logoFinal = await enviarImagem(logoArquivo)
        } catch (error) {
          console.error('Erro ao enviar logo:', error)
          setErro('Não foi possível enviar a logo. Use JPG, PNG ou WebP de até 5 MB.')
          setSalvando(false)
          return
        }
      }

      const resposta = await api.put('/ongs/minha', {
        nome: ong.nome,
        descricao: ong.descricao,
        cnpj: ong.cnpj,
        emailInstitucional: ong.emailInstitucional,
        whatsapp: ong.whatsapp,
        cep: ong.cep,
        estado: ong.estado,
        cidade: ong.cidade,
        bairro: ong.bairro,
        rua: ong.rua,
        numero: ong.numero,
        complemento: ong.complemento,
        logoUrl: logoFinal || null,
      })

      setLogoArquivo(null)
      setOng(resposta.data?.data || resposta.data)
      setMensagem('Dados da ONG atualizados com sucesso!')
    } catch (error) {
      console.error('Erro ao salvar perfil:', error)
      setErro(mensagemDeErro(error, 'Não foi possível salvar as alterações.'))
    } finally {
      setSalvando(false)
    }
  }

  const metricas = useMemo(() => {
    let ativas = 0
    let desativadas = 0
    let vencidas = 0

    for (const campanha of campanhas) {
      const dias = diasRestantes(campanha.dataFim)
      const vencida = dias !== null && dias < 0
      if (vencida) vencidas += 1
      else if (campanha.status === 'ATIVA') ativas += 1
      else desativadas += 1
    }

    return {
      total: campanhas.length,
      ativas,
      desativadas,
      vencidas,
    }
  }, [campanhas])

  const campanhasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase()

    return campanhas.filter((campanha) => {
      const dias = diasRestantes(campanha.dataFim)
      const vencida = dias !== null && dias < 0
      const ativaNoSite = campanha.status === 'ATIVA' && !vencida

      if (filtroStatus === 'ATIVAS' && !ativaNoSite) return false
      if (filtroStatus === 'DESATIVADAS' && (campanha.status === 'ATIVA' || vencida)) {
        return false
      }
      if (filtroStatus === 'VENCIDAS' && !vencida) return false

      if (!termo) return true

      const titulo = (campanha.titulo || '').toLowerCase()
      const descricao = (campanha.descricao || '').toLowerCase()
      const local = (formatarLocal(campanha) || '').toLowerCase()

      return titulo.includes(termo) || descricao.includes(termo) || local.includes(termo)
    })
  }, [campanhas, busca, filtroStatus])

  const localizacaoOng = [ong?.bairro, ong?.cidade, ong?.estado].filter(Boolean).join(' • ')

  if (carregando) {
    return (
      <div className="fp-painel is-menu-closed">
        <main className="fp-main">
          <p>Carregando área da ONG...</p>
        </main>
      </div>
    )
  }

  if (erro && !ong) {
    return (
      <div className="fp-painel is-menu-closed">
        <main className="fp-main">
          <p className="fp-alert fp-alert--error">{erro}</p>
          <button type="button" className="fp-btn fp-btn--primary" onClick={carregarDados}>
            Tentar novamente
          </button>
        </main>
      </div>
    )
  }

  return (
    <div className={`fp-painel ${menuAberto ? 'is-menu-open' : 'is-menu-closed'}`}>
      <aside className="fp-sidebar" aria-label="Navegação da área da ONG">
        <div className="fp-sidebar-topo">
          <Link to="/" className="fp-marca" onClick={() => setMenuAberto(false)}>
            <span className="fp-marca-icone" aria-hidden="true">♡</span>
            <span>Faz</span>Ponte
          </Link>

          <button
            type="button"
            className="fp-sidebar-toggle"
            aria-expanded={menuAberto}
            aria-label="Fechar menu lateral"
            onClick={() => setMenuAberto(false)}
          >
            ✕ Fechar
          </button>
        </div>

        <div className="fp-sidebar-corpo">
          <div className="fp-sidebar-org">
            <div className="fp-org-badge" aria-hidden="true">
              {iniciaisDaOng(ong?.nome)}
            </div>
            <p className="fp-org-nome">{ong?.nome || 'Organização'}</p>
            {localizacaoOng && <p className="fp-org-cidade">{localizacaoOng}</p>}
          </div>

          <span className="fp-sidebar-rotulo">Gerenciamento</span>

          <nav className="fp-nav" aria-label="Seções do painel">
            <button
              type="button"
              className={`fp-btn fp-btn--ghost ${abaAtiva === 'campanhas' ? 'is-active' : ''}`}
              onClick={() => {
                setAbaAtiva('campanhas')
                setMenuAberto(false)
                setMensagem('')
                setErro('')
              }}
            >
              Minhas campanhas
            </button>

            <button
              type="button"
              className={`fp-btn fp-btn--ghost ${abaAtiva === 'cartinhas' ? 'is-active' : ''}`}
              onClick={() => {
                setAbaAtiva('cartinhas')
                setMenuAberto(false)
                setMensagem('')
                setErro('')
              }}
            >
              Cartinhas
            </button>

            <button
              type="button"
              className={`fp-btn fp-btn--ghost ${abaAtiva === 'perfil' ? 'is-active' : ''}`}
              onClick={() => {
                setAbaAtiva('perfil')
                setMenuAberto(false)
                setMensagem('')
                setErro('')
              }}
            >
              Meu perfil
            </button>
          </nav>

          <div className="fp-sidebar-foot">
            <Link to="/campanhas" className="fp-btn fp-btn--ghost" onClick={() => setMenuAberto(false)}>
              Ver lista pública
            </Link>
            <Link to="/" className="fp-btn fp-btn--ghost" onClick={() => setMenuAberto(false)}>
              Voltar ao início
            </Link>
            <button
              type="button"
              className="fp-btn fp-btn--ghost fp-sidebar-sair"
              onClick={sairDaConta}
            >
              Sair
            </button>
          </div>
        </div>
      </aside>

      <div className="fp-conteudo">
        <header className="fp-topbar">
          <div className="fp-topbar-esq">
            {!menuAberto && (
              <button
                type="button"
                className="fp-btn fp-btn--outline fp-btn--sm"
                aria-expanded={menuAberto}
                aria-label="Abrir menu lateral"
                onClick={() => setMenuAberto(true)}
              >
                ☰ Menu
              </button>
            )}

            <p className="fp-breadcrumb">
              Área da ONG <span>/</span>
              <strong>
                {abaAtiva === 'campanhas'
                  ? 'Minhas campanhas'
                  : abaAtiva === 'cartinhas'
                    ? 'Cartinhas'
                    : 'Meu perfil'}
              </strong>
            </p>
          </div>

          <div className="fp-topbar-acoes">
            {ong?.cnpj && <span className="fp-tag-demo">CNPJ {ong.cnpj}</span>}
          </div>
        </header>

        <main className="fp-main">
          <section className="fp-heroi">
            <div>
              <h1 className="fp-h1">
                OLÁ, <span className="fp-destaque">{ong?.nome || 'ONG'}</span>!
              </h1>
              <p className="fp-sub">
                Gerencie o perfil da sua organização e suas campanhas para facilitar doações e voluntariado.
              </p>
            </div>

            <Link to="/cadastro-campanha" className="fp-btn fp-btn--primary fp-btn--lg">
              + Nova campanha
            </Link>
          </section>

          <div className="fp-aviso" role="note">
            <span className="fp-aviso-icone" aria-hidden="true">i</span>
            <span className="fp-aviso-texto">
              Manter datas, horários, endereço e necessidades claros ajuda voluntários e doadores a participarem perto de casa.
            </span>
          </div>

          <section className="fp-resumo" aria-label="Resumo das campanhas">
            <div className="fp-resumo-item">
              <div>
                <p className="fp-resumo-valor">{metricas.total}</p>
                <p className="fp-resumo-rotulo">Total cadastradas</p>
              </div>
              <span className="fp-resumo-icone" aria-hidden="true">●</span>
            </div>

            <div className="fp-resumo-item">
              <div>
                <p className="fp-resumo-valor">{metricas.ativas}</p>
                <p className="fp-resumo-rotulo">Ativas no site</p>
              </div>
              <span className="fp-resumo-icone" aria-hidden="true">↗</span>
            </div>

            <div className="fp-resumo-item">
              <div>
                <p className="fp-resumo-valor">{metricas.desativadas}</p>
                <p className="fp-resumo-rotulo">Desativadas</p>
              </div>
              <span className="fp-resumo-icone" aria-hidden="true">⏸</span>
            </div>

            <div className="fp-resumo-item">
              <div>
                <p className="fp-resumo-valor">{metricas.vencidas}</p>
                <p className="fp-resumo-rotulo">Vencidas</p>
              </div>
              <span className="fp-resumo-icone" aria-hidden="true">⌛</span>
            </div>
          </section>

          {mensagem && (
            <p className="fp-alert fp-alert--success" role="status">
              {mensagem}
            </p>
          )}

          {erro && (
            <p className="fp-alert fp-alert--error" role="alert">
              {erro}
            </p>
          )}

          {abaAtiva === 'campanhas' && (
            <section aria-label="Minhas campanhas">
              <div className="fp-filtros-cabecalho">
                <div>
                  <h2 className="fp-titulo">
                    Minhas <span className="fp-destaque">campanhas</span>
                  </h2>
                </div>

                <label className="fp-busca">
                  <span className="fp-busca-icone" aria-hidden="true">⌕</span>
                  <input
                    type="search"
                    value={busca}
                    onChange={(event) => setBusca(event.target.value)}
                    placeholder="Buscar por título, item ou local..."
                    aria-label="Buscar campanhas"
                  />
                </label>
              </div>

              <div className="fp-filtros" role="group" aria-label="Filtrar por status">
                {[
                  { id: 'TODAS', rotulo: 'Todas' },
                  { id: 'ATIVAS', rotulo: 'Ativas' },
                  { id: 'DESATIVADAS', rotulo: 'Desativadas' },
                  { id: 'VENCIDAS', rotulo: 'Vencidas' },
                ].map((opcao) => (
                  <button
                    key={opcao.id}
                    type="button"
                    className={`fp-btn fp-btn--sm ${
                      filtroStatus === opcao.id ? 'fp-btn--primary' : 'fp-btn--outline'
                    }`}
                    onClick={() => setFiltroStatus(opcao.id)}
                  >
                    {opcao.rotulo}
                  </button>
                ))}
              </div>

              {campanhas.length === 0 ? (
                <div className="fp-vazio">
                  <div className="fp-vazio-icone" aria-hidden="true">♡</div>
                  <h3 className="fp-titulo">Você ainda não possui campanhas</h3>
                  <p className="fp-sub">
                    Crie sua primeira campanha (doação de alimentos, agasalhos, voluntariado ou cartinhas) e conecte sua ONG a quem quer ajudar.
                  </p>
                  <Link to="/cadastro-campanha" className="fp-btn fp-btn--primary">
                    Criar primeira campanha
                  </Link>
                </div>
              ) : campanhasFiltradas.length === 0 ? (
                <div className="fp-vazio">
                  <h3 className="fp-titulo">Nenhuma campanha encontrada</h3>
                  <p className="fp-sub">
                    Tente limpar a busca ou trocar o filtro de status.
                  </p>
                  <button
                    type="button"
                    className="fp-btn fp-btn--outline"
                    onClick={() => {
                      setBusca('')
                      setFiltroStatus('TODAS')
                    }}
                  >
                    Limpar filtros
                  </button>
                </div>
              ) : (
                <div className="fp-lista">
                  {campanhasFiltradas.map((campanha) => {
                    const dias = diasRestantes(campanha.dataFim)
                    const vencida = dias !== null && dias < 0
                    const ativaNoSite = campanha.status === 'ATIVA' && !vencida
                    const horario = formatarHorario(campanha)
                    const prazo = formatarPrazoParticipacao(campanha)
                    const ocupada = acaoEmAndamento === campanha.id
                    const expandida = Boolean(descricoesExpandidas[campanha.id])

                    let rotuloStatus = 'Ativa'
                    if (campanha.status !== 'ATIVA') rotuloStatus = 'Desativada'
                    else if (vencida) rotuloStatus = 'Vencida'

                    return (
                      <article className="fp-campanha" key={campanha.id}>
                        {campanha.imagemUrl && (
                          <img
                            className="fp-campanha-foto"
                            src={urlImagem(campanha.imagemUrl)}
                            alt={campanha.titulo}
                            loading="lazy"
                            decoding="async"
                          />
                        )}

                        <div className="fp-campanha-corpo">
                          <div className="fp-campanha-marcas">
                            <span
                              className={`fp-status ${ativaNoSite ? 'is-ativo' : ''}`}
                            >
                              {rotuloStatus}
                            </span>
                            {campanha.tipo && (
                              <span className="fp-tipo">{campanha.tipo}</span>
                            )}
                          </div>

                          <h3 className="fp-campanha-titulo">{campanha.titulo}</h3>

                          <DescricaoCampanha
                            id={campanha.id}
                            texto={campanha.descricao}
                            expandida={expandida}
                            onToggle={toggleDescricao}
                          />

                          <div className="fp-campanha-meta">
                            <span>
                              <strong className="fp-meta-forte">Período:</strong>{' '}
                              {formatarPeriodo(campanha)}
                            </span>
                            {horario && (
                              <span>
                                <strong className="fp-meta-forte">Horário:</strong> {horario}
                              </span>
                            )}
                            {prazo && (
                              <span>
                                <strong className="fp-meta-forte">Prazo:</strong> {prazo}
                              </span>
                            )}
                            <span>
                              <strong className="fp-meta-forte">Local:</strong>{' '}
                              {formatarLocal(campanha)}
                            </span>
                          </div>

                          <div className="fp-campanha-acoes">
                            <Link
                              to={`/campanhas/${campanha.id}/editar`}
                              className="fp-btn fp-btn--outline fp-btn--sm"
                            >
                              Editar
                            </Link>

                            {ativaNoSite && (
                              <>
                                <Link
                                  to={`/campanhas/${campanha.id}`}
                                  className="fp-btn fp-btn--ghost fp-btn--sm"
                                >
                                  Visualizar
                                </Link>

                                <button
                                  type="button"
                                  className="fp-btn fp-btn--ghost fp-btn--sm"
                                  onClick={() => alternarStatus(campanha)}
                                  disabled={ocupada}
                                >
                                  Desativar
                                </button>
                              </>
                            )}

                            {campanha.status !== 'ATIVA' && !vencida && (
                              <button
                                type="button"
                                className="fp-btn fp-btn--outline fp-btn--sm"
                                onClick={() => alternarStatus(campanha)}
                                disabled={ocupada}
                              >
                                Ativar
                              </button>
                            )}

                            <button
                              type="button"
                              className="fp-btn fp-btn--ghost fp-btn--sm fp-campanha-excluir"
                              onClick={() => setCampanhaParaExcluir(campanha)}
                              disabled={ocupada}
                            >
                              Excluir
                            </button>
                          </div>

                          {vencida && (
                            <p className="fp-dica">
                              Campanha vencida. Edite as datas para voltar a divulgá-la.
                            </p>
                          )}
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </section>
          )}

          {abaAtiva === 'cartinhas' && (
            <section aria-label="Cartinhas de Natal">
              <GerenciarCartinhas campanhas={campanhas} />
            </section>
          )}

          {abaAtiva === 'perfil' && (
            <section className="fp-perfil" aria-label="Meu perfil da ONG">
              <div className="fp-secao">
                <span className="fp-secao-icone" aria-hidden="true">■</span>
                <div>
                  <h2 className="fp-titulo">
                    Dados da <span className="fp-destaque">organização</span>
                  </h2>
                  <p className="fp-sub">
                    Ao mudar o endereço ou o WhatsApp, as campanhas que usam a sede ou o WhatsApp como local passam a mostrar os novos dados automaticamente.
                  </p>
                </div>
              </div>

              <form className="fp-form" onSubmit={salvarPerfil}>
                <div className="fp-grade">
                  <label className="fp-field">
                    Nome da ONG
                    <input
                      className="fp-input"
                      name="nome"
                      value={ong?.nome || ''}
                      onChange={atualizarCampo}
                      required
                    />
                  </label>

                  <label className="fp-field">
                    CNPJ
                    <input
                      className="fp-input"
                      name="cnpj"
                      value={ong?.cnpj || ''}
                      readOnly
                      title="O CNPJ não pode ser alterado"
                    />
                  </label>
                </div>

                <label className="fp-field">
                  Descrição
                  <textarea
                    className="fp-input"
                    name="descricao"
                    value={ong?.descricao || ''}
                    onChange={atualizarCampo}
                    rows="4"
                  />
                </label>

                <div className="fp-grade">
                  <label className="fp-field">
                    E-mail institucional
                    <input
                      className="fp-input"
                      name="emailInstitucional"
                      type="email"
                      value={ong?.emailInstitucional || ''}
                      onChange={atualizarCampo}
                      required
                    />
                  </label>

                  <label className="fp-field">
                    WhatsApp
                    <input
                      className="fp-input"
                      name="whatsapp"
                      value={ong?.whatsapp || ''}
                      onChange={atualizarCampo}
                    />
                  </label>
                </div>

                <div className="fp-secao fp-secao--dividida">
                  <span className="fp-secao-icone" aria-hidden="true">■</span>
                  <div>
                    <h2 className="fp-titulo">
                      Endereço <span className="fp-destaque"></span>
                    </h2>
                  </div>
                </div>

                <div className="fp-grade">
                  <label className="fp-field">
                    CEP
                    <input
                      className="fp-input"
                      name="cep"
                      value={ong?.cep || ''}
                      onChange={atualizarCampo}
                    />
                  </label>

                  <label className="fp-field">
                    Estado
                    <input
                      className="fp-input"
                      name="estado"
                      maxLength={2}
                      placeholder="Ex.: RJ"
                      value={ong?.estado || ''}
                      onChange={atualizarCampo}
                    />
                  </label>
                </div>

                <div className="fp-grade">
                  <label className="fp-field">
                    Cidade
                    <input
                      className="fp-input"
                      name="cidade"
                      value={ong?.cidade || ''}
                      onChange={atualizarCampo}
                    />
                  </label>

                  <label className="fp-field">
                    Bairro
                    <input
                      className="fp-input"
                      name="bairro"
                      value={ong?.bairro || ''}
                      onChange={atualizarCampo}
                    />
                  </label>
                </div>

                <label className="fp-field">
                  Rua
                  <input
                    className="fp-input"
                    name="rua"
                    value={ong?.rua || ''}
                    onChange={atualizarCampo}
                  />
                </label>

                <div className="fp-grade">
                  <label className="fp-field">
                    Número
                    <input
                      className="fp-input"
                      name="numero"
                      value={ong?.numero || ''}
                      onChange={atualizarCampo}
                    />
                  </label>

                  <label className="fp-field">
                    Complemento
                    <input
                      className="fp-input"
                      name="complemento"
                      value={ong?.complemento || ''}
                      onChange={atualizarCampo}
                    />
                  </label>
                </div>

                <SeletorImagem
                  id="logo-ong"
                  rotulo="Logo da ONG (opcional)"
                  arquivo={logoArquivo}
                  urlAtual={ong?.logoUrl || ''}
                  onArquivo={setLogoArquivo}
                  onRemoverAtual={() =>
                    setOng((atual) => ({ ...atual, logoUrl: '' }))
                  }
                  onErro={setErroLogo}
                />

                {erroLogo && (
                  <p className="fp-alert fp-alert--error" role="alert">
                    {erroLogo}
                  </p>
                )}

                <div className="fp-perfil-salvar">
                  <button
                    type="submit"
                    className="fp-btn fp-btn--primary fp-btn--lg"
                    disabled={salvando}
                  >
                    {salvando ? 'Salvando...' : 'Salvar alterações'}
                  </button>
                </div>
              </form>
              <DadosResponsavel />
            </section>
          )}

          <footer className="fp-rodape">
            <span>FazPonte • Área da ONG</span>
            <Link to="/contato" className="fp-rodape-link">
              Precisa de ajuda com sua conta?
            </Link>
          </footer>
        </main>
      </div>

      <ModalConfirmacao
        aberto={Boolean(campanhaParaExcluir)}
        titulo="Excluir campanha?"
        mensagem={`A campanha "${campanhaParaExcluir?.titulo || ''}" deixará de aparecer para todos e não poderá ser recuperada pelo painel. Se quiser apenas pausar, use "Desativar".`}
        textoConfirmar="Sim, excluir"
        perigo
        carregando={Boolean(acaoEmAndamento)}
        onConfirmar={excluirCampanha}
        onCancelar={() => setCampanhaParaExcluir(null)}
      />
    </div>
  )
}

export default PainelOng