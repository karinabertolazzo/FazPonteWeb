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

const perguntasFrequentes = [
  {
    pergunta: 'O que é o FazPonte?',
    resposta: 'O FazPonte é uma plataforma que aproxima pessoas interessadas em ajudar de ONGs que desenvolvem iniciativas sociais. Aqui, é possível encontrar campanhas e oportunidades de participação em um só lugar.',
  },
  {
    pergunta: 'Como posso participar de uma campanha?',
    resposta: 'Você pode explorar as campanhas disponíveis, conhecer as necessidades de cada iniciativa e escolher como deseja participar. A participação pode envolver doações, voluntariado ou as duas formas.',
  },
  {
    pergunta: 'Preciso me cadastrar para conhecer as campanhas?',
    resposta: 'Não. Você pode navegar pela plataforma e conhecer as ONGs e campanhas disponíveis. O cadastro é necessário para apadrinhar uma cartinha de natal.',
  },
  {
    pergunta: 'Como uma ONG pode participar do FazPonte?',
    resposta: 'Uma organização pode realizar seu cadastro na plataforma e apresentar suas iniciativas para divulgação. Assim, poderá aproximar suas campanhas de pessoas interessadas em colaborar.',
  },
  {
    pergunta: 'Posso ajudar sem fazer uma doação em dinheiro?',
    resposta: 'Sim! Existem diferentes formas de contribuir. Você pode doar alimentos, roupas e outros itens solicitados, oferecer seu tempo como voluntário ou participar de campanhas específicas.',
  },
  {
    pergunta: 'Como funciona o apadrinhamento de Natal com cartinhas?',
    resposta: 'Nas campanhas de apadrinhamento, a ONG divulga cartinhas com pedidos e informações necessárias para a organização da iniciativa. Quem deseja participar pode escolher uma cartinha e contribuir para atender ao pedido, seguindo as orientações da campanha.',
  },
  {
    pergunta: 'O FazPonte é uma ONG?',
    resposta: 'Não. O FazPonte é uma plataforma de conexão. Seu objetivo é facilitar a divulgação de iniciativas realizadas por diferentes organizações e aproximá-las de pessoas dispostas a ajudar.',
  },
]

function Sobre() {
  const [ativaId, setAtivaId] = useState(8)
  const [tituloAtivo, setTituloAtivo] = useState(null)

  const toggleTitulo = (chave) => {
    setTituloAtivo((atual) => (atual === chave ? null : chave))
  }

  const tituloProps = (chave) => ({
    className: tituloAtivo === chave ? 'is-toggled' : '',
    onMouseEnter: () => setTituloAtivo(chave),
    onMouseLeave: () => setTituloAtivo(null),
    onClick: () => toggleTitulo(chave),
  })

  return (
    <div className="sobre-container">
      <Header />

      <main>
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
              <h2 {...tituloProps('causes')}>
                MAIS AMOR
                <br />
                <span>MENOS DESIGUALDADE</span>
              </h2>
            </div>
          </div>
        </section>

        <section className="sobre-hero">
          <div className="sobre-hero-content">
            <span className="sobre-eyebrow">SOBRE O FAZPONTE</span>

            <h1 {...tituloProps('hero')}>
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

        <section className="sobre-problema">
          <div className="sobre-section-heading">
            <span className="sobre-eyebrow">O PONTO DE PARTIDA</span>
            <h2 {...tituloProps('problema')}>
              POR QUE O <span>FAZPONTE</span> EXISTE?
            </h2>
            <p>
              A vontade de ajudar existe. O que muitas vezes falta é
              uma conexão entre quem deseja contribuir e quem precisa
              de apoio para realizar suas iniciativas.
            </p>
          </div>

          <div className="problema-grid">
            <article className="problema-card">
              <div className="problema-icon">♡</div>
              <span className="problema-label">DE UM LADO</span>
              <h3>Pessoas querem ajudar.</h3>
              <p>
                Existem pessoas dispostas a doar, participar e dedicar
                seu tempo a uma causa, mas nem sempre sabem onde
                encontrar iniciativas ou como começar.
              </p>
            </article>

            <div className="problema-conector" aria-hidden="true">
              <span>?</span>
              <div className="conector-line"></div>
              <span>?</span>
            </div>

            <article className="problema-card problema-card-orange">
              <div className="problema-icon">✦</div>
              <span className="problema-label">DO OUTRO LADO</span>
              <h3>ONGs precisam de apoio.</h3>
              <p>
                Organizações realizam trabalhos importantes, mas podem
                enfrentar dificuldades para divulgar suas campanhas
                e alcançar novos colaboradores.
              </p>
            </article>
          </div>

          <div className="problema-conclusao">
            <strong>
              Uma vontade em comum. Uma conexão que pode fazer a diferença.
            </strong>
            <p>
              O FazPonte nasce para aproximar esses dois lados e
              facilitar o caminho entre a intenção de ajudar e a
              oportunidade de participar.
            </p>
          </div>
        </section>

        <section className="sobre-solucao">
          <div className="solucao-content">
            <span className="sobre-eyebrow">NOSSA PROPOSTA</span>
            <h2 {...tituloProps('solucao')}>
              UMA PONTE ENTRE QUEM QUER AJUDAR E QUEM PRECISA DE APOIO.
            </h2>
            <p>
              O FazPonte reúne ONGs, campanhas e oportunidades de
              participação em um só lugar. Assim, fica mais fácil
              conhecer iniciativas, entender suas necessidades e
              encontrar uma maneira de colaborar.
            </p>

            <Link to="/campanhas" className="sobre-button">
              ENCONTRE UMA CAMPANHA <span>↗</span>
            </Link>
          </div>

          <div className="solucao-visual" aria-hidden="true">
            <div className="solucao-circle solucao-circle-left">
              <span>QUEM</span>
              <strong>AJUDA</strong>
            </div>

            <div className="solucao-bridge">
              <div className="solucao-bridge-arch"></div>
              <div className="solucao-bridge-base"></div>
              <span>FAZPONTE</span>
            </div>

            <div className="solucao-circle solucao-circle-right">
              <span>QUEM</span>
              <strong>PRECISA</strong>
            </div>
          </div>
        </section>

        <section className="sobre-como-funciona">
          <div className="sobre-section-heading">
            <span className="sobre-eyebrow">É SIMPLES FAZER PARTE</span>
            <h2 {...tituloProps('funciona')}>
              COMO FUNCIONA O <span>FAZPONTE?</span>
            </h2>
            <p>
              A plataforma conecta pessoas e organizações. Cada uma
              encontra um caminho para fazer parte dessa rede.
            </p>
          </div>

          <div className="funciona-grid">
            <article className="funciona-card">
              <div className="funciona-top">
                <span className="funciona-number">01</span>
                <span className="funciona-tag">QUERO AJUDAR</span>
              </div>

              <h3>Para quem deseja contribuir.</h3>

              <ol>
                <li>
                  <span>1</span>
                  <div>
                    <strong>Explore as iniciativas</strong>
                    <p>
                      Conheça as ONGs e encontre campanhas que
                      despertam seu interesse.
                    </p>
                  </div>
                </li>
                <li>
                  <span>2</span>
                  <div>
                    <strong>Escolha como participar</strong>
                    <p>
                      Veja o que cada campanha precisa e escolha
                      entre doação, voluntariado ou ambos.
                    </p>
                  </div>
                </li>
                <li>
                  <span>3</span>
                  <div>
                    <strong>Faça parte da campanha</strong>
                    <p>
                      Escolha qual campanha gostaria de participar e siga
                      as orientações da organização.
                    </p>
                  </div>
                </li>
              </ol>

              <Link to="/campanhas" className="funciona-link">
                ENCONTRAR CAMPANHAS <span>↗</span>
              </Link>
            </article>

            <article className="funciona-card funciona-card-orange">
              <div className="funciona-top">
                <span className="funciona-number">02</span>
                <span className="funciona-tag">SOU UMA ONG</span>
              </div>

              <h3>Para organizações que querem mobilizar.</h3>

              <ol>
                <li>
                  <span>1</span>
                  <div>
                    <strong>Cadastre sua organização</strong>
                    <p>
                      Apresente sua ONG e compartilhe as informações
                      necessárias para participar da plataforma.
                    </p>
                  </div>
                </li>
                <li>
                  <span>2</span>
                  <div>
                    <strong>Divulgue uma campanha</strong>
                    <p>
                      Organize sua iniciativa e informe o que está
                      sendo arrecadado ou quais voluntários precisa.
                    </p>
                  </div>
                </li>
                <li>
                  <span>3</span>
                  <div>
                    <strong>Conecte-se com colaboradores</strong>
                    <p>
                      Alcance pessoas interessadas em conhecer e
                      participar das suas ações.
                    </p>
                  </div>
                </li>
              </ol>

              <Link to="/cadastro" className="funciona-link">
                CADASTRAR MINHA ONG <span>↗</span>
              </Link>
            </article>
          </div>
        </section>

        <section className="sobre-formas">
          <div className="sobre-section-heading">
            <span className="sobre-eyebrow">TODA AJUDA CONTA</span>
            <h2 {...tituloProps('formas')}>
              FORMAS DE FAZER A <span>DIFERENÇA.</span>
            </h2>
            <p>
              Existem muitas maneiras de contribuir. O importante é
              encontrar aquela que faz sentido para você e para a
              necessidade de cada campanha.
            </p>
          </div>

          <div className="formas-grid">
            <article className="forma-card">
              <span className="forma-number">01</span>
              <div className="forma-icon">♡</div>
              <h3>Doações</h3>
              <p>
                Contribua com alimentos, roupas, calçados, produtos
                de higiene e outros itens solicitados pelas campanhas.
              </p>
            </article>

            <article className="forma-card forma-card-highlight">
              <span className="forma-number">02</span>
              <div className="forma-icon">✋</div>
              <h3>Voluntariado</h3>
              <p>
                Doe seu tempo e suas habilidades para apoiar atividades,
                organizar ações e participar de iniciativas sociais.
              </p>
            </article>

            <article className="forma-card">
              <span className="forma-number">03</span>
              <div className="forma-icon">✉</div>
              <h3>Apadrinhamento de Natal</h3>
              <p>
                Escolha uma cartinha de Natal e ajude a realizar um
                pedido especial, seguindo as orientações da campanha.
              </p>
              <span className="forma-extra">
                CARTINHAS QUE APROXIMAM CORAÇÕES
              </span>
            </article>
          </div>

          <div className="formas-bottom">
            <p>
              Você também pode participar de campanhas de quentinhas
              solidárias, arrecadação de alimentos, roupas e muito mais.
            </p>
            <Link to="/campanhas" className="sobre-button">
              VER TODAS AS CAMPANHAS <span>↗</span>
            </Link>
          </div>
        </section>

        <section className="sobre-stories">
          <div className="stories-heading">
            <h2 {...tituloProps('stories')}>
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

        <section className="sobre-ods">
          <div className="ods-content">
            <span className="sobre-eyebrow">NOSSO COMPROMISSO</span>
            <h2 {...tituloProps('ods')}>
              CONECTAR PESSOAS TAMBÉM É UMA FORMA DE REDUZIR DESIGUALDADES.
            </h2>
            <p>
              O FazPonte está alinhado ao Objetivo de Desenvolvimento
              Sustentável 10, que busca reduzir as desigualdades.
              A proposta é contribuir para esse objetivo facilitando
              o acesso a iniciativas sociais e aproximando pessoas
              dispostas a ajudar de organizações que precisam de apoio.
            </p>
            <p>
              Não se trata de resolver todas as desigualdades, mas de
              diminuir barreiras que dificultam a mobilização social
              e tornar as oportunidades de participação mais acessíveis.
            </p>
          </div>

          <div className="ods-number">
            <span>OBJETIVO DE DESENVOLVIMENTO SUSTENTÁVEL</span>
            <strong>10</strong>
            <b>REDUÇÃO DAS DESIGUALDADES</b>
          </div>
        </section>

        <section className="sobre-faq">
          <div className="faq-heading">
            <span className="sobre-eyebrow">TIRE SUAS DÚVIDAS</span>
            <h2 {...tituloProps('faq')}>
              PERGUNTAS <span>FREQUENTES.</span>
            </h2>
            <p>
              Quer conhecer melhor a plataforma? Reunimos algumas
              respostas para ajudar você a começar.
            </p>
          </div>

          <div className="faq-list">
            {perguntasFrequentes.map((item, index) => (
              <details className="faq-item" key={index}>
                <summary>
                  <span>{item.pergunta}</span>
                  <strong>+</strong>
                </summary>
                <p>{item.resposta}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="sobre-final">
          <div className="sobre-final-content">
            <span>FAZPONTE • REDE SOLIDÁRIA</span>
            <h2 {...tituloProps('final')}>
              O AMOR
              <br />
              FAZ A <strong>PONTE.</strong>
            </h2>
            <p>
              Toda iniciativa começa com uma atitude. Encontre uma
              campanha, conheça uma ONG e descubra como você pode ajudar.
            </p>

            <div className="sobre-final-actions">
              <Link to="/campanhas" className="sobre-button">
                CONHECER CAMPANHAS <span>↗</span>
              </Link>
              <Link to="/ongs" className="sobre-button button-outline">
                CONHECER ONGS
              </Link>
            </div>
          </div>

          <div className="sobre-final-decoration" aria-hidden="true">
            <span>♡</span>
            <span>♡</span>
            <span>♡</span>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default Sobre