
import './Footer.css'

function Footer() {
  return (
    <footer className="footer" id="contato">
      <div className="footer-brand">
        <h2>Faz<span>Ponte</span></h2>
        <p>O amor faz a ponte.</p>
        <p>Conectando pessoas e iniciativas que transformam vidas.</p>
      </div>

      <div className="footer-links">
        <h3>Navegação</h3>
        <a href="/">Início</a>
        <a href="/campanhas">Campanhas</a>
        <a href="/ongs">ONGs</a>
      </div>

      <div className="footer-links">
        <h3>Conheça</h3>
        <a href="#sobre">Sobre o FazPonte</a>
        <a href="#contato">Contato</a>
      </div>

      <div className="footer-bottom">
        © 2026 FazPonte. O amor faz a ponte.
      </div>
    </footer>
  )
}

export default Footer
