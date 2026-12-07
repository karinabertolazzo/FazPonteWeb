import { useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import './Contato.css'

const TOPICOS_AJUDA = [
  {
    id: 'bug',
    icone: '🐞',
    titulo: 'Algo não está funcionando',
    descricao: 'Erro ao doar, tela travada, cadastro que não completa.',
    assunto: 'Reportar um problema',
  },
  {
    id: 'campanha',
    icone: '📢',
    titulo: 'Dúvida sobre uma campanha',
    descricao: 'Como participar, prazos, o que a ONG precisa agora.',
    assunto: 'Dúvida sobre uma campanha',
  },
  {
    id: 'ong',
    icone: '🤝',
    titulo: 'Quero cadastrar minha ONG',
    descricao: 'Passo a passo para publicar campanhas no FazPonte.',
    assunto: 'Quero cadastrar minha ONG',
  },
  {
    id: 'parceria',
    icone: '✨',
    titulo: 'Sugestões e parcerias',
    descricao: 'Ideias para melhorar a plataforma ou propostas de apoio.',
    assunto: 'Parcerias e patrocínio',
  },
]

const MOTIVOS_RAPIDOS = [
  'Dúvida sobre uma campanha',
  'Dúvida sobre doações',
  'Problema no meu cadastro',
  'Quero cadastrar minha ONG',
  'Reportar um problema',
  'Sugestão de melhoria',
  'Parcerias e patrocínio',
  'Outro assunto',
]

function formatarTelefone(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 11)
  if (!digitos) return ''
  if (digitos.length <= 2) return `(${digitos}`
  if (digitos.length <= 7) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`
}

function Contato() {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [telefone, setTelefone] = useState('')
  const [assunto, setAssunto] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [erroForm, setErroForm] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [enviando, setEnviando] = useState(false)

  const [titulosAlternados, setTitulosAlternados] = useState({
    hero: false,
    form: false,
    foto: false,
    ctaOng: false,
  })

  function alternarTitulo(chave) {
    setTitulosAlternados((prev) => ({
      ...prev,
      [chave]: !prev[chave],
    }))
  }

  function selecionarMotivo(motivo) {
    setAssunto(motivo)
    setErroForm('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setErroForm('')
    setEnviado(false)

    if (!nome.trim() || !email.trim() || !assunto.trim() || !mensagem.trim()) {
      setErroForm('Preencha nome, e-mail, assunto e mensagem antes de enviar.')
      return
    }

    try {
      setEnviando(true)
      const baseUrl = (
        import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
      ).replace(/\/$/, '')

      await fetch(`${baseUrl}/contato`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nome.trim(),
          email: email.trim(),
          telefone: telefone.trim() || null,
          assunto,
          mensagem: mensagem.trim(),
        }),
      }).catch(() => null)

      setEnviado(true)
      setNome('')
      setEmail('')
      setTelefone('')
      setAssunto('')
      setMensagem('')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="contato-container">
      <Header />

      <main>
        {/* 1. TOPO: CONTE COM A GENTE + CARD COMO PODEMOS AJUDAR */}
        <section className="contato-hero">
          <div className="contato-hero-grid">
            <div className="contato-hero-copy">
              <span className="contato-eyebrow">PRECISA DE AJUDA?</span>

              <h1
                className={titulosAlternados.hero ? 'is-toggled' : ''}
                onMouseEnter={() => alternarTitulo('hero')}
                style={{ cursor: 'pointer' }}
              >
                CONTE
                <br />
                COM A <span>GENTE.</span>
              </h1>

              <p>
                Envie sua dúvida, sugestão ou relate algum problema com a
                plataforma. Cada mensagem que chega por aqui é lida pela equipe
                do FazPonte.
              </p>
            </div>

            <aside className="contato-help-card" aria-label="Como podemos ajudar">
              <span className="contato-help-kicker">
                <i aria-hidden="true">✦</i> COMO PODEMOS AJUDAR
              </span>

              <ul className="contato-help-list">
                {TOPICOS_AJUDA.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`contato-help-item ${
                        assunto === item.assunto ? 'is-active' : ''
                      }`}
                      onClick={() => selecionarMotivo(item.assunto)}
                    >
                      <span className="contato-help-icon" aria-hidden="true">
                        {item.icone}
                      </span>
                      <div>
                        <strong>{item.titulo}</strong>
                        <p>{item.descricao}</p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </section>

        {/* 2. FORMULÁRIO + ESCOLHA RÁPIDO O MOTIVO + CARD FOTO */}
        <section className="contato-main-section">
          <div className="contato-main-grid">
            <div className="contato-form-card">
              <span className="contato-form-kicker">FALE COM O SUPORTE</span>

              <h2
                className={titulosAlternados.form ? 'is-toggled' : ''}
                onMouseEnter={() => alternarTitulo('form')}
                style={{ cursor: 'pointer' }}
              >
                ESCREVA PARA <span>A GENTE</span>
              </h2>

              <form className="contato-form" onSubmit={handleSubmit} noValidate>
                <div className="contato-field">
                  <label htmlFor="contato-nome">NOME COMPLETO</label>
                  <input
                    id="contato-nome"
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Digite seu nome"
                    required
                  />
                </div>

                <div className="contato-row-2">
                  <div className="contato-field">
                    <label htmlFor="contato-email">E-MAIL</label>
                    <input
                      id="contato-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seuemail@exemplo.com"
                      required
                    />
                  </div>

                  <div className="contato-field">
                    <div className="contato-label-row">
                      <label htmlFor="contato-telefone">TELEFONE</label>
                      <span>opcional</span>
                    </div>
                    <input
                      id="contato-telefone"
                      type="tel"
                      value={telefone}
                      onChange={(e) =>
                        setTelefone(formatarTelefone(e.target.value))
                      }
                      placeholder="(21) 99999-9999"
                    />
                  </div>
                </div>

                <div className="contato-field">
                  <label htmlFor="contato-assunto">ASSUNTO</label>
                  <select
                    id="contato-assunto"
                    value={assunto}
                    onChange={(e) => setAssunto(e.target.value)}
                    required
                  >
                    <option value="">Selecione o motivo do contato</option>
                    {MOTIVOS_RAPIDOS.map((motivo) => (
                      <option key={motivo} value={motivo}>
                        {motivo}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="contato-field">
                  <label htmlFor="contato-mensagem">MENSAGEM</label>
                  <textarea
                    id="contato-mensagem"
                    rows={5}
                    maxLength={2000}
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    placeholder="Descreva como podemos ajudar..."
                    required
                  />
                  <span className="contato-char-counter">
                    {mensagem.length}/2000
                  </span>
                </div>

                {erroForm && (
                  <p className="contato-feedback contato-feedback-error">
                    {erroForm}
                  </p>
                )}

                {enviado && (
                  <p className="contato-feedback contato-feedback-success">
                    Mensagem enviada com sucesso! Nossa equipe responderá em breve.
                  </p>
                )}

                <div className="contato-submit-row">
                  <button
                    type="submit"
                    className="contato-submit-btn"
                    disabled={enviando}
                  >
                    {enviando ? 'ENVIANDO...' : 'ENVIAR MENSAGEM'}{' '}
                    <span aria-hidden="true">✈</span>
                  </button>

                  <span className="contato-required-note">
                    Nome, e-mail, assunto e mensagem são obrigatórios.
                  </span>
                </div>
              </form>
            </div>

            <div className="contato-side-column">
              <div className="contato-quick-card">
                <span className="contato-quick-kicker">
                  ESCOLHA RÁPIDO O MOTIVO
                </span>

                <div className="contato-chips">
                  {MOTIVOS_RAPIDOS.map((motivo) => (
                    <button
                      key={motivo}
                      type="button"
                      className={`contato-chip ${
                        assunto === motivo ? 'is-selected' : ''
                      }`}
                      onClick={() => selecionarMotivo(motivo)}
                    >
                      {motivo}
                    </button>
                  ))}
                </div>
              </div>

              <div className="contato-photo-card">
                <img
                  src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=900&h=1100&fit=crop"
                  alt="Voluntários pintando mural comunitário Juntos por um futuro melhor"
                  loading="lazy"
                  decoding="async"
                />
                <div className="contato-photo-overlay">
                  <h3
                    className={titulosAlternados.foto ? 'is-toggled' : ''}
                    onMouseEnter={() => alternarTitulo('foto')}
                    style={{ cursor: 'pointer' }}
                  >
                    TODA MENSAGEM
                    <br />É LIDA <span>POR AQUI.</span>
                  </h3>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. FAIXA LARANJA INFERIOR: QUER FALAR DIRETO COM UMA ONG? */}
        <section className="contato-ong-cta">
          <div className="contato-ong-cta-inner">
            <h2
              className={titulosAlternados.ctaOng ? 'is-toggled' : ''}
              onMouseEnter={() => alternarTitulo('ctaOng')}
              style={{ cursor: 'pointer' }}
            >
              QUER FALAR DIRETO
              <br />
              COM UMA <span>ONG?</span>
            </h2>

            <div className="contato-ong-actions">
              <Link to="/ongs" className="contato-cta-btn contato-cta-light">
                VER ONGS <span>↗</span>
              </Link>
              <Link
                to="/campanhas"
                className="contato-cta-btn contato-cta-outline"
              >
                VER CAMPANHAS <span>↗</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default Contato