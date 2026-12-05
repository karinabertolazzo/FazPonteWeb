
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import NearbyMap from '../../components/NearbyMap/NearbyMap'

function Home() {
  return (
    <>
      <Header />

      <main>
        {/* BANNER PRINCIPAL */}
        <section className="hero">
          <div className="hero-content">
            <span className="hero-label">
              JUNTOS PODEMOS FAZER A DIFERENÇA
            </span>

            <h1>
              Solidariedade que conecta.
              <strong> Transformação que aproxima.</strong>
            </h1>

            <p>
              Encontre campanhas, conheça ONGs e descubra como
              sua atitude pode transformar vidas.
            </p>

            <a href="/campanhas" className="hero-button">
              Explorar campanhas →
            </a>
          </div>

          <div className="hero-image">
            <div className="hero-image-content">
              <span>♡</span>
              <h2>O amor faz a ponte.</h2>
            </div>
          </div>
        </section>

        {/* FORMAS DE AJUDAR */}
        <section className="opportunities">
          <span>FAÇA PARTE DESSA CORRENTE</span>

          <h2>Encontre uma forma de ajudar</h2>

          <p>
            Toda atitude conta. Escolha como você quer fazer a diferença.
          </p>

          <section className="map-section">
  <span>ENCONTRE INICIATIVAS PERTO DE VOCÊ</span>

  <h2>A solidariedade está mais perto do que você imagina.</h2>

  <p>
    Explore o mapa e descubra ONGs e campanhas que precisam de apoio.
  </p>

  <NearbyMap />
</section>

          <div className="opportunities-grid">
            <a href="/campanhas" className="opportunity-card">
              <span className="opportunity-icon">🎁</span>
              <h3>Apadrinhamento de Natal</h3>
              <p>
                Realize o desejo de alguém por meio de uma cartinha.
              </p>
            </a>

            <a href="/campanhas" className="opportunity-card">
              <span className="opportunity-icon">🍲</span>
              <h3>Quentinhas Solidárias</h3>
              <p>
                Ajude iniciativas de distribuição de refeições.
              </p>
            </a>

            <a href="/campanhas" className="opportunity-card">
              <span className="opportunity-icon">👕</span>
              <h3>Doação de Roupas</h3>
              <p>
                Doe peças em bom estado para quem precisa.
              </p>
            </a>

            <a href="/campanhas" className="opportunity-card">
              <span className="opportunity-icon">🤝</span>
              <h3>Voluntariado</h3>
              <p>
                Doe seu tempo e participe de ações sociais.
              </p>
            </a>
          </div>
        </section>

        
      </main>

      <Footer />
    </>
  )
}

export default Home
