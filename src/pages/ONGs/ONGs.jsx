
import { useEffect, useState } from 'react'
import api from '../../services/api'
import './ONGs.css'

function ONGs() {
  const [ongs, setOngs] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    async function buscarONGs() {
      try {
        const resposta = await api.get('/ongs')
        setOngs(resposta.data)
      } catch (error) {
        setErro('Não foi possível carregar as ONGs.')
      } finally {
        setCarregando(false)
      }
    }

    buscarONGs()
  }, [])

  return (
    <main className="ongs-page">
      <section className="ongs-header">
        <span>JUNTOS PODEMOS FAZER A DIFERENÇA</span>
        <h1>Conheça as ONGs</h1>
        <p>
          Descubra instituições e iniciativas que conectam
          pessoas dispostas a transformar realidades.
        </p>
      </section>

      <section className="ongs-list">
        {carregando ? (
          <p>Carregando ONGs...</p>
        ) : erro ? (
          <p>{erro}</p>
        ) : ongs.length === 0 ? (
          <p>Nenhuma ONG disponível no momento.</p>
        ) : (
          <div className="ongs-grid">
            {ongs.map((ong) => (
              <article className="ong-card" key={ong.id}>
                <div className="ong-card-logo">
                  {ong.logoUrl ? (
                    <img src={ong.logoUrl} alt={`Logo ${ong.nome}`} />
                  ) : (
                    <span>{ong.nome.charAt(0)}</span>
                  )}
                </div>

                <div className="ong-card-content">
                  <h2>{ong.nome}</h2>
                  <p>{ong.descricao}</p>

                  <div className="ong-address">
                    <strong>Localização</strong>
                    <span>
                      {ong.rua}, {ong.numero}
                    </span>
                    <span>
                      {ong.bairro} - {ong.cidade}/{ong.estado}
                    </span>
                  </div>
                </div>

                <div className="ong-card-footer">
                  <a
                    href={`https://wa.me/55${ong.whatsapp.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Entrar em contato
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default ONGs
