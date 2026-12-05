
import { useEffect, useState } from 'react'
import api from '../../services/api'
import CampaignCard from '../../components/CampaignCard/CampaignCard'
import './Campanhas.css'

function Campanhas() {
  const [campanhas, setCampanhas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    async function buscarCampanhas() {
      try {
        const resposta = await api.get('/campanhas')
        setCampanhas(resposta.data)
      } catch (error) {
        setErro('Não foi possível carregar as campanhas.')
      } finally {
        setCarregando(false)
      }
    }

    buscarCampanhas()
  }, [])

  return (
    <main className="campaigns-page">
      <section className="campaigns-header">
        <span>FAÇA PARTE DA TRANSFORMAÇÃO</span>
        <h1>Campanhas solidárias</h1>
        <p>
          Descubra iniciativas, conheça as ONGs e encontre
          uma forma de fazer a diferença.
        </p>
      </section>

      <section className="campaigns-list">
        {carregando ? (
          <p>Carregando campanhas...</p>
        ) : erro ? (
          <p>{erro}</p>
        ) : campanhas.length === 0 ? (
          <p>Nenhuma campanha disponível no momento.</p>
        ) : (
          <div className="campaigns-grid">
            {campanhas.map((campanha) => (
              <CampaignCard
                key={campanha.id}
                campanha={campanha}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default Campanhas
