import { useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import causasFoto from '../../assets/causas-fazponte.jpg'
import './Sobre.css'

const historias = [
  {
    id: 1,
    autor: 'Camila Rocha, (24 anos)',
    texto: 'Participou de uma campanha de arrecadação de agasalhos e ajudou a separar casacos e cobertores para pessoas que precisavam se proteger do frio.',
    imagem: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=500&h=700&fit=crop',
  },
  {
    id: 2,
    autor: 'Lucas Almeida, (29 anos)',
    texto: 'Encontrou no FazPonte uma campanha de quentinhas solidárias e passou a ajudar no preparo e na distribuição de refeições para pessoas em situação de vulnerabilidade.',
    imagem: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=500&h=700&fit=crop',
  },
  {
    id: 3,
    autor: 'Mariana Costa, (31 anos)',
    texto: 'Participou de uma campanha de doação de calçados, contribuindo com a arrecadação de tênis e sapatos em bom estado para quem precisava.',
    imagem: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&h=700&fit=crop',
  },
  {
    id: 4,
    autor: 'Rafael Mendes, (27 anos)',
    texto: 'Conheceu uma campanha de cestas básicas pelo FazPonte e mobilizou amigos para arrecadar alimentos e ajudar na montagem das cestas.',
    imagem: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&h=700&fit=crop',
  },
  {
    id: 5,
    autor: 'Antônio Silva, (58 anos)',
    texto: 'Mobilizou moradores do bairro para uma campanha de arrecadação de roupas, reunindo peças em bom estado para serem destinadas a quem precisava.',
    imagem: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=500&h=700&fit=crop',
  },
  {
    id: 6,
    autor: 'Beatriz Souza, (26 anos)',
    texto: 'Participou do apadrinhamento de Natal, escolheu uma cartinha e ajudou a realizar o pedido de uma pessoa que esperava por um presente especial.',
    imagem: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=500&h=700&fit=crop',
  },
  {
    id: 7,
    autor: 'Fernanda Lima, (33 anos)',
    texto: 'Ajudou uma ONG a divulgar sua campanha de arrecadação de alimentos não perecíveis e incentivou outras pessoas a contribuírem com a iniciativa.',
    imagem: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500&h=700&fit=crop',
  },
  {
    id: 8,
    autor: 'Amina e Leila, (19 e 22 anos)',
    texto: 'Participaram de uma campanha de quentinhas solidárias, ajudando a organizar as refeições e entregá-las a pessoas que precisavam de apoio.',
    imagem: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=500&h=700&fit=crop',
  },
  {
    id: 9,
    autor: 'Juliana Neves, (30 anos)',
    texto: 'Transformou pequenas contribuições em uma ajuda contínua, participando de campanhas de arrecadação de alimentos e roupas ao longo do ano.',
    imagem: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&h=700&fit=crop',
  },
]

function Sobre() {
  const [ativaId, setAtivaId] = useState(8)
  const [tituloAtivo, setTituloAtivo] = useState(null)

  const toggleTitulo = (chave) => {
    setTituloAtivo((atual) => (atual === chave ? null : chave))
  }

  return (
    <div className="sobre-container">
      <Header />

      <main>
        <section className="sobre-hero">
          <div className="sobre-hero-content">
            <span className="sobre-eyebrow">SOBRE O FAZPONTE</span>

            <h1
              className={tituloAtivo === 'hero' ? 'is-toggled' : ''}
              onMouseEnter={() => setTituloAtivo('hero')}
              onMouseLeave={() => setTituloAtivo(null)}
              onClick={() => toggleTitulo('hero')}
            >
              <span>NOSSO</span> IMPACTO
              <br />
              EM AÇÃO.
            </h1>

            <p>
              O FazPonte aproxima pessoas que querem ajudar de
              organizações que realizam ações sociais — reunindo
              campanhas, necessidades, voluntariado e solidariedade.
            </p>

            <div className="sobre-hero-actions">
              <Link to="/campanhas" className="sobre-button">
                VER CAMPANHAS <span>↗</span>
              </Link>

              <Link to="/ongs" className="sobre-button button-outline">
                CONHECER ONGS
              </Link>
            </div>
          </div>

          <div className="sobre-impact">
            <div className="impact-grid">
              <article className="impact-card">
                <span className="impact-label">INICIATIVAS CONECTADAS</span>
                <strong>ODS 10</strong>
                <p>
                  Foco na redução das desigualdades e no acesso
                  simples a causas sociais na sua região.
                </p>
              </article>

              <article className="impact-card impact-orange">
                <span className="impact-label">FRENTES DE PARTICIPAÇÃO</span>
                <strong>03+</strong>
                <p>
                  Doações, voluntariado e apadrinhamento/campanhas
                  em um só lugar.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="sobre-causes">
          <div className="causes-photo">
            <img
              src={causasFoto}
              alt="Grupo diverso de pessoas reunidas em tons de laranja celebrando união"
              decoding="async"
            />

            <span className="causes-caption">
              FAZPONTE • REDE SOLIDÁRIA
            </span>

            <div className="causes-overlay">
              <h2
                className={tituloAtivo === 'causes' ? 'is-toggled' : ''}
                onMouseEnter={() => setTituloAtivo('causes')}
                onMouseLeave={() => setTituloAtivo(null)}
                onClick={() => toggleTitulo('causes')}
              >
                DIREITOS IGUAIS
                <br />
                <span>PROTEÇÃO SOCIAL</span>
                <br />
                <span>MAIS DIGNIDADE</span>
              </h2>
            </div>
          </div>
        </section>

        <section className="sobre-stories">
          <div className="stories-heading">
            <h2
              className={tituloAtivo === 'stories' ? 'is-toggled' : ''}
              onMouseEnter={() => setTituloAtivo('stories')}
              onMouseLeave={() => setTituloAtivo(null)}
              onClick={() => toggleTitulo('stories')}
            >
              NOSSAS <span>HISTÓRIAS</span>
            </h2>

            <p>
              Histórias de pessoas que encontraram no FazPonte
              uma forma de participar de campanhas e transformar
              solidariedade em atitudes concretas.
            </p>
          </div>

          <div className="stories-strip">
            {historias.map((historia) => {
              const isAtiva = historia.id === ativaId

              return (
                <article
                  key={historia.id}
                  className={`story-tile ${isAtiva ? 'is-active' : ''}`}
                  onMouseEnter={() => {
                    if (window.matchMedia('(hover: hover)').matches) {
                      setAtivaId(historia.id)
                    }
                  }}
                  onClick={() => setAtivaId(historia.id)}
                >
                  <img
                    src={historia.imagem}
                    alt={historia.autor}
                    loading="lazy"
                    decoding="async"
                  />

                  <div className="story-caption-box">
                    <h3>{historia.autor}</h3>
                    <p>{historia.texto}</p>
                  </div>
                </article>
              )
            })}
          </div>

          <p className="stories-note">
            Passe o mouse ou clique em um retrato para ler o relato em destaque.
          </p>

          <div className="stories-actions">
            <Link to="/campanhas" className="sobre-button">
              PARTICIPAR AGORA
            </Link>

            <Link to="/ongs" className="sobre-button button-outline">
              VER TODAS AS ONGS
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default Sobre