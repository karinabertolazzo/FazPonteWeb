import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../../services/api'
import {
  PARTICIPACAO_LABEL,
  formatarCategoria,
  formatarLocal,
  formatarPeriodo,
  linkWhatsapp,
} from '../../utils/campanhasUtils'
import './CampanhaDetalhes.css'

function CampanhaDetalhes() {
  const { id } = useParams()

  const [campanha, setCampanha] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    async function buscarCampanha() {
      try {
        const resposta = await api.get(`/campanhas/${id}`)
        setCampanha(resposta.data)
      } catch (error) {
        setErro('Não foi possível carregar esta campanha.')
      } finally {
        setCarregando(false)
      }
    }

    buscarCampanha()
  }, [id])

  if (carregando) {
    return <p>Carregando campanha...</p>
  }

  if (erro) {
    return <p>{erro}</p>
  }

  if (!campanha) {
    return <p>Campanha não encontrada.</p>
  }

  const usaWhatsapp = campanha.tipoLocal === 'WHATSAPP'
  const linkZap = usaWhatsapp ? linkWhatsapp(campanha.whatsapp) : ''

  return (
    <main className="campaign-details-page">
      <section className="campaign-details-header">
        <span>FAÇA PARTE DA TRANSFORMAÇÃO</span>
        <h1>{campanha.titulo}</h1>
      </section>

      <section className="campaign-details-content">
        <article className="campaign-details-card">
          <h2>Sobre a campanha</h2>

          <p className="campaign-details-description">
            {campanha.descricao}
          </p>

          <div className="campaign-details-info">
            <div>
              <strong>Tipo de campanha</strong>
              <span>{formatarCategoria(campanha.tipoCampanha)}</span>
            </div>

            <div>
              <strong>Como ajudar</strong>
              <span>
                {PARTICIPACAO_LABEL[campanha.tipoParticipacao] ||
                  'Não informado'}
              </span>
            </div>

            <div>
              <strong>Período</strong>
              <span>{formatarPeriodo(campanha)}</span>
            </div>

            <div>
              <strong>Local</strong>
              <span>{formatarLocal(campanha)}</span>
            </div>

            {!usaWhatsapp && campanha.endereco && (
              <div>
                <strong>Endereço</strong>
                <span>{campanha.endereco}</span>
              </div>
            )}

            {usaWhatsapp && campanha.whatsapp && (
              <div>
                <strong>WhatsApp</strong>
                <span>
                  {linkZap ? (
                    <a href={linkZap} target="_blank" rel="noreferrer">
                      {campanha.whatsapp}
                    </a>
                  ) : (
                    campanha.whatsapp
                  )}
                </span>
              </div>
            )}
          </div>

          <div className="campaign-details-ong">
            <strong>ONG responsável</strong>
            <span>{campanha.ongNome}</span>
          </div>

          <div className="campaign-details-action">
            <button type="button">
              Quero ajudar nesta campanha
            </button>
          </div>
        </article>
      </section>
    </main>
  )
}

export default CampanhaDetalhes