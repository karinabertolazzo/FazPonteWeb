import { Link } from 'react-router-dom'
import './Footer.css'

function Footer() {
  return (
    <footer className="fp-footer" id="contato">
      <div className="fp-footer-base">
        <div className="fp-footer-grid">
          <div className="fp-footer-brand">
            <Link to="/" className="fp-footer-logo">
              <span aria-hidden="true">♡</span>
              <span>Faz Ponte</span>
            </Link>
            <p>
              Uma rede solidária onde ONGs publicam campanhas e pessoas participam doando, servindo de voluntário ou apadrinhando.
            </p>
            <div className="fp-footer-sociais" aria-label="Redes sociais">
              <a href="#contato" aria-label="Instagram">◎</a>
              <a href="#contato" aria-label="Facebook">f</a>
              <a href="#contato" aria-label="LinkedIn">in</a>
            </div>
          </div>

          <div className="fp-footer-col">
            <h3>NAVEGAÇÃO</h3>
            <Link to="/">Início</Link>
            <Link to="/campanhas">Campanhas</Link>
            <Link to="/ongs">ONGs</Link>
            <Link to="/sobre">Sobre o FazPonte</Link>
          </div>

          <div className="fp-footer-col">
            <h3>PARA ONGS</h3>
            <Link to="/painel-ong">Painel da ONG</Link>
            <Link to="/cadastro">Cadastrar organização</Link>
            <Link to="/cadastro-campanha">Como publicar campanha</Link>
            <Link to="/contato">Falar com o suporte</Link>
          </div>

          <div className="fp-footer-col">
            <h3>CONTATO</h3>
            <a href="mailto:contato@fazponte.org">✉ contato@fazponte.org</a>
            <a href="tel:+5521999999999">📞 (21) 99999-9999</a>
            <span>📍 Rio de Janeiro, RJ</span>
            <Link to="/contato" className="fp-footer-ajuda">
              PRECISA DE AJUDA? <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>

        <div className="fp-footer-bottom">
          <span>♡ FazPonte</span>
          <span>Conectando quem quer ajudar a quem transforma. © 2026</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer