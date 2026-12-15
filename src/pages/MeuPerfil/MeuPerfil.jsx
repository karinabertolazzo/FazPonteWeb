import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import api from '../../services/api'
import { urlImagem } from '../../utils/campanhasUtils'
import {
  avisarPerfilAtualizado,
  guardarFotoLocal,
  lerFotoLocal,
} from '../../utils/fotoUsuario'
import './MeuPerfil.css'

const TIPOS_IMAGEM = ['image/jpeg', 'image/png', 'image/webp']
const TAMANHO_MAXIMO = 5 * 1024 * 1024 // 5 MB

function mensagemDeErro(error, padrao) {
  const dados = error?.response?.data

  if (typeof dados === 'string' && dados) return dados
  return dados?.message || dados?.erro || padrao
}

function IconeOlho({ aberto }) {
  if (aberto) {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    )
  }

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  )
}

function MeuPerfil() {
  const navigate = useNavigate()
  const inputFoto = useRef(null)

  const [carregando, setCarregando] = useState(true)
  const [erroCarga, setErroCarga] = useState('')

  const [usuarioId, setUsuarioId] = useState(null)
  const [ongId, setOngId] = useState(null)

  // Dados já salvos (usados também ao salvar só a foto).
  const [salvos, setSalvos] = useState({ nome: '', email: '' })

  const [nomeCompleto, setNomeCompleto] = useState('')
  const [emailAcesso, setEmailAcesso] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')

  const [fotoUrl, setFotoUrl] = useState('')
  const [novaFoto, setNovaFoto] = useState(null)
  const [previa, setPrevia] = useState('')
  const [salvandoFoto, setSalvandoFoto] = useState(false)
  const [mensagemFoto, setMensagemFoto] = useState('')
  const [erroFoto, setErroFoto] = useState('')

  const [senhaAtual, setSenhaAtual] = useState('')
  const [novaSenha, setNovaSenha] = useState('')
  const [confirmarSenha, setConfirmarSenha] = useState('')
  const [verSenhaAtual, setVerSenhaAtual] = useState(false)
  const [verNovaSenha, setVerNovaSenha] = useState(false)
  const [verConfirmarSenha, setVerConfirmarSenha] = useState(false)
  const [salvandoSenha, setSalvandoSenha] = useState(false)
  const [mensagemSenha, setMensagemSenha] = useState('')
  const [erroSenha, setErroSenha] = useState('')

  useEffect(() => {
    let ativo = true

    async function carregar() {
      try {
        const { data } = await api.get('/usuarios/me')

        if (!ativo) return

        setUsuarioId(data.id)
        setOngId(data.ongId || null)
        setNomeCompleto(data.nomeCompleto || '')
        setEmailAcesso(data.emailAcesso || '')
        setSalvos({
          nome: data.nomeCompleto || '',
          email: data.emailAcesso || '',
        })
        setFotoUrl(data.fotoUrl || lerFotoLocal(data.id))
      } catch (error) {
        console.error('Erro ao carregar perfil:', error)

        if (ativo) {
          setErroCarga(
            mensagemDeErro(error, 'Não foi possível carregar o seu perfil.')
          )
        }
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    carregar()

    return () => {
      ativo = false
    }
  }, [])

  // Prévia da foto escolhida (antes de salvar).
  useEffect(() => {
    if (!novaFoto) {
      setPrevia('')
      return undefined
    }

    const url = URL.createObjectURL(novaFoto)
    setPrevia(url)

    return () => URL.revokeObjectURL(url)
  }, [novaFoto])

  function sairDaConta() {
    ;['token', 'usuarioId', 'ongId'].forEach((chave) => {
      localStorage.removeItem(chave)
      sessionStorage.removeItem(chave)
    })

    navigate('/login')
  }

  // ---------- Foto ----------

  function escolherFoto(event) {
    const arquivo = event.target.files?.[0]
    event.target.value = ''

    if (!arquivo) return

    setMensagemFoto('')

    if (!TIPOS_IMAGEM.includes(arquivo.type)) {
      setErroFoto('Use uma imagem JPG, PNG ou WebP.')
      return
    }

    if (arquivo.size > TAMANHO_MAXIMO) {
      setErroFoto('A imagem deve ter até 5 MB.')
      return
    }

    setErroFoto('')
    setNovaFoto(arquivo)
  }

  function cancelarFoto() {
    setNovaFoto(null)
    setErroFoto('')
  }

  async function enviarArquivoImagem(arquivo) {
    const formData = new FormData()
    formData.append('file', arquivo)

    const resposta = await api.post('/imagens', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })

    return resposta.data.url
  }

  async function gravarFoto(url) {
    await api.put('/usuarios/me', {
      nomeCompleto: salvos.nome,
      emailAcesso: salvos.email,
      // Texto vazio = remover a foto no servidor.
      fotoUrl: url || '',
    })

    guardarFotoLocal(usuarioId, url)
    setFotoUrl(url || '')
    avisarPerfilAtualizado()
  }

  async function salvarFoto() {
    if (!novaFoto) return

    setMensagemFoto('')
    setErroFoto('')
    setSalvandoFoto(true)

    try {
      const url = await enviarArquivoImagem(novaFoto)
      await gravarFoto(url)

      setNovaFoto(null)
      setMensagemFoto('Foto atualizada com sucesso!')
    } catch (error) {
      console.error('Erro ao salvar foto:', error)
      setErroFoto(mensagemDeErro(error, 'Não foi possível salvar a foto.'))
    } finally {
      setSalvandoFoto(false)
    }
  }

  async function removerFoto() {
    setMensagemFoto('')
    setErroFoto('')
    setSalvandoFoto(true)

    try {
      await gravarFoto(null)
      setMensagemFoto('Foto removida.')
    } catch (error) {
      console.error('Erro ao remover foto:', error)
      setErroFoto(mensagemDeErro(error, 'Não foi possível remover a foto.'))
    } finally {
      setSalvandoFoto(false)
    }
  }

  // ---------- Dados pessoais ----------

  async function salvarDados(event) {
    event.preventDefault()
    setMensagem('')
    setErro('')

    const nome = nomeCompleto.trim()
    const email = emailAcesso.trim()

    if (!nome || !email) {
      setErro('Preencha o nome e o e-mail.')
      return
    }

    const emailMudou = email.toLowerCase() !== salvos.email.toLowerCase()

    setSalvando(true)

    try {
      const { data } = await api.put('/usuarios/me', {
        nomeCompleto: nome,
        emailAcesso: email,
      })

      const nomeSalvo = data.nomeCompleto || nome
      const emailSalvo = data.emailAcesso || email

      setNomeCompleto(nomeSalvo)
      setEmailAcesso(emailSalvo)
      setSalvos({ nome: nomeSalvo, email: emailSalvo })
      avisarPerfilAtualizado()

      if (emailMudou) {
        // O login usa o e-mail: é preciso entrar de novo com o novo e-mail.
        setMensagem(
          'Dados atualizados! Como o e-mail mudou, entre novamente com o novo e-mail.'
        )
        setTimeout(sairDaConta, 2500)
        return
      }

      setMensagem('Dados atualizados com sucesso!')
    } catch (error) {
      console.error('Erro ao salvar dados:', error)
      setErro(mensagemDeErro(error, 'Não foi possível salvar os seus dados.'))
    } finally {
      setSalvando(false)
    }
  }

  // ---------- Senha ----------

  async function trocarSenha(event) {
    event.preventDefault()
    setMensagemSenha('')
    setErroSenha('')

    if (!senhaAtual || !novaSenha || !confirmarSenha) {
      setErroSenha('Preencha a senha atual, a nova senha e a confirmação.')
      return
    }

    if (novaSenha.length < 8) {
      setErroSenha('A nova senha deve ter no mínimo 8 caracteres.')
      return
    }

    if (novaSenha !== confirmarSenha) {
      setErroSenha('A confirmação não é igual à nova senha.')
      return
    }

    if (novaSenha === senhaAtual) {
      setErroSenha('A nova senha deve ser diferente da senha atual.')
      return
    }

    setSalvandoSenha(true)

    try {
      await api.put('/usuarios/me/senha', { senhaAtual, novaSenha })

      setSenhaAtual('')
      setNovaSenha('')
      setConfirmarSenha('')
      setVerSenhaAtual(false)
      setVerNovaSenha(false)
      setVerConfirmarSenha(false)
      setMensagemSenha('Senha alterada com sucesso!')
    } catch (error) {
      console.error('Erro ao alterar senha:', error)
      setErroSenha(mensagemDeErro(error, 'Não foi possível alterar a senha.'))
    } finally {
      setSalvandoSenha(false)
    }
  }

  // ---------- Tela ----------

  const nomeExibido = salvos.nome || 'Minha conta'
  const inicial = nomeExibido.trim().charAt(0).toUpperCase()
  const imagemAvatar = previa || (fotoUrl ? urlImagem(fotoUrl) : '')
  const tipoRotulo = ongId ? 'Responsável de ONG' : 'Participante'

  return (
    <div className="mp-page">
      <Header />

      <main className="mp-main">
        <header className="mp-hero">
          <p className="mp-eyebrow">Minha conta</p>
          <h1 className="mp-title">
            Meu <span>perfil.</span>
          </h1>
          <p className="mp-lead">
            Veja e atualize seus dados, sua foto e sua senha.
          </p>
        </header>

        {carregando && <p className="mp-estado">Carregando seu perfil...</p>}

        {!carregando && erroCarga && (
          <div className="mp-estado mp-estado--erro" role="alert">
            <p>{erroCarga}</p>
            <button
              type="button"
              className="mp-btn mp-btn--primario"
              onClick={() => window.location.reload()}
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!carregando && !erroCarga && (
          <div className="mp-grid">
            <aside className="mp-card mp-lateral" aria-label="Sua foto">
              <div className={`mp-avatar ${imagemAvatar ? 'mp-avatar--foto' : ''}`}>
                {imagemAvatar ? (
                  <img src={imagemAvatar} alt={`Foto de ${nomeExibido}`} />
                ) : (
                  <span aria-hidden="true">{inicial}</span>
                )}
              </div>

              <h2 className="mp-nome">{nomeExibido}</h2>
              <p className="mp-email">{salvos.email}</p>
              <span className="mp-selo">{tipoRotulo}</span>

              <input
                ref={inputFoto}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={escolherFoto}
              />

              <div className="mp-foto-acoes">
                {novaFoto ? (
                  <>
                    <button
                      type="button"
                      className="mp-btn mp-btn--primario"
                      onClick={salvarFoto}
                      disabled={salvandoFoto}
                    >
                      {salvandoFoto ? 'Salvando...' : 'Salvar foto'}
                    </button>
                    <button
                      type="button"
                      className="mp-btn mp-btn--suave"
                      onClick={cancelarFoto}
                      disabled={salvandoFoto}
                    >
                      Cancelar
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="mp-btn mp-btn--primario"
                      onClick={() => inputFoto.current?.click()}
                      disabled={salvandoFoto}
                    >
                      {fotoUrl ? 'Trocar foto' : 'Enviar foto'}
                    </button>

                    {fotoUrl && (
                      <button
                        type="button"
                        className="mp-btn mp-btn--perigo"
                        onClick={removerFoto}
                        disabled={salvandoFoto}
                      >
                        {salvandoFoto ? 'Removendo...' : 'Remover foto'}
                      </button>
                    )}
                  </>
                )}
              </div>

              <p className="mp-dica">JPG, PNG ou WebP, até 5 MB.</p>

              {mensagemFoto && (
                <p className="mp-alerta mp-alerta--ok" role="status">
                  {mensagemFoto}
                </p>
              )}

              {erroFoto && (
                <p className="mp-alerta mp-alerta--erro" role="alert">
                  {erroFoto}
                </p>
              )}

              <nav className="mp-atalhos" aria-label="Atalhos">
                <Link to="/minhas-cartinhas" className="mp-atalho">
                  <span aria-hidden="true">💜</span>
                  <span>Minhas cartinhas apadrinhadas</span>
                  <span aria-hidden="true">→</span>
                </Link>

                {ongId && (
                  <Link to="/painel-ong?aba=perfil" className="mp-atalho">
                    <span aria-hidden="true">🏢</span>
                    <span>Painel da minha ONG</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                )}
              </nav>
            </aside>

            <div className="mp-coluna">
              <section className="mp-card" aria-labelledby="mp-titulo-dados">
                <div className="mp-secao-topo">
                  <span className="mp-passo">01</span>
                  <h2 id="mp-titulo-dados" className="mp-secao-titulo">
                    Dados <span>pessoais</span>
                  </h2>
                </div>

                <form onSubmit={salvarDados} noValidate>
                  <div className="mp-campos">
                    <div className="mp-campo">
                      <label htmlFor="mp-nome">Nome completo</label>
                      <input
                        id="mp-nome"
                        className="mp-input"
                        value={nomeCompleto}
                        onChange={(e) => setNomeCompleto(e.target.value)}
                        autoComplete="name"
                      />
                    </div>

                    <div className="mp-campo">
                      <label htmlFor="mp-email">E-mail de acesso</label>
                      <input
                        id="mp-email"
                        className="mp-input"
                        type="email"
                        value={emailAcesso}
                        onChange={(e) => setEmailAcesso(e.target.value)}
                        autoComplete="email"
                      />
                    </div>
                  </div>

                  <p className="mp-dica">
                    Se você mudar o e-mail de acesso, será preciso entrar
                    novamente com o novo e-mail.
                  </p>

                  {mensagem && (
                    <p className="mp-alerta mp-alerta--ok" role="status">
                      {mensagem}
                    </p>
                  )}

                  {erro && (
                    <p className="mp-alerta mp-alerta--erro" role="alert">
                      {erro}
                    </p>
                  )}

                  <div className="mp-acoes">
                    <button
                      type="submit"
                      className="mp-btn mp-btn--primario mp-btn--grande"
                      disabled={salvando}
                    >
                      {salvando ? 'Salvando...' : 'Salvar dados'}
                    </button>
                  </div>
                </form>
              </section>

              <section className="mp-card" aria-labelledby="mp-titulo-senha">
                <div className="mp-secao-topo">
                  <span className="mp-passo">02</span>
                  <h2 id="mp-titulo-senha" className="mp-secao-titulo">
                    Alterar <span>senha</span>
                  </h2>
                </div>

                <form onSubmit={trocarSenha} noValidate>
                  <div className="mp-campos">
                    <div className="mp-campo mp-campo--cheio">
                      <label htmlFor="mp-senha-atual">Senha atual</label>
                      <div className="mp-senha-wrap">
                        <input
                          id="mp-senha-atual"
                          className="mp-input mp-input--senha"
                          type={verSenhaAtual ? 'text' : 'password'}
                          value={senhaAtual}
                          onChange={(e) => setSenhaAtual(e.target.value)}
                          autoComplete="current-password"
                        />
                        <button
                          type="button"
                          className="mp-olho-btn"
                          onClick={() => setVerSenhaAtual((v) => !v)}
                          aria-label={
                            verSenhaAtual
                              ? 'Ocultar senha atual'
                              : 'Mostrar senha atual'
                          }
                          aria-pressed={verSenhaAtual}
                        >
                          <IconeOlho aberto={verSenhaAtual} />
                        </button>
                      </div>
                    </div>

                    <div className="mp-campo">
                      <label htmlFor="mp-nova-senha">Nova senha</label>
                      <div className="mp-senha-wrap">
                        <input
                          id="mp-nova-senha"
                          className="mp-input mp-input--senha"
                          type={verNovaSenha ? 'text' : 'password'}
                          value={novaSenha}
                          onChange={(e) => setNovaSenha(e.target.value)}
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          className="mp-olho-btn"
                          onClick={() => setVerNovaSenha((v) => !v)}
                          aria-label={
                            verNovaSenha
                              ? 'Ocultar nova senha'
                              : 'Mostrar nova senha'
                          }
                          aria-pressed={verNovaSenha}
                        >
                          <IconeOlho aberto={verNovaSenha} />
                        </button>
                      </div>
                    </div>

                    <div className="mp-campo">
                      <label htmlFor="mp-confirmar-senha">
                        Confirmar nova senha
                      </label>
                      <div className="mp-senha-wrap">
                        <input
                          id="mp-confirmar-senha"
                          className="mp-input mp-input--senha"
                          type={verConfirmarSenha ? 'text' : 'password'}
                          value={confirmarSenha}
                          onChange={(e) => setConfirmarSenha(e.target.value)}
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          className="mp-olho-btn"
                          onClick={() => setVerConfirmarSenha((v) => !v)}
                          aria-label={
                            verConfirmarSenha
                              ? 'Ocultar confirmação de senha'
                              : 'Mostrar confirmação de senha'
                          }
                          aria-pressed={verConfirmarSenha}
                        >
                          <IconeOlho aberto={verConfirmarSenha} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <p className="mp-dica">Use pelo menos 8 caracteres.</p>

                  {mensagemSenha && (
                    <p className="mp-alerta mp-alerta--ok" role="status">
                      {mensagemSenha}
                    </p>
                  )}

                  {erroSenha && (
                    <p className="mp-alerta mp-alerta--erro" role="alert">
                      {erroSenha}
                    </p>
                  )}

                  <div className="mp-acoes">
                    <button
                      type="submit"
                      className="mp-btn mp-btn--primario mp-btn--grande"
                      disabled={salvandoSenha}
                    >
                      {salvandoSenha ? 'Alterando...' : 'Alterar senha'}
                    </button>
                  </div>
                </form>
              </section>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default MeuPerfil