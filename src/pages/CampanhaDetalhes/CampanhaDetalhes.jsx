
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../../services/api'
import './CampanhaDetalhes.css'

function CampanhaDetalhes() {
  const { id } = useParams()

  const [campanha, setCampanha] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  const participacaoFormatada = {
    DOACAO: 'Doação',
    VOLUNTARIADO: 'Voluntariado',
    AMBOS: 'Doação e voluntariado',
  }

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

  const tiposCampanha = {
  APADRINHAMENTO_NATAL: 'Apadrinhamento de Natal',
  QUENTINHAS_SOLIDARIAS: 'Quentinhas Solidárias',
  ARRECADACAO_ROUPAS: 'Arrecadação de roupas',
  ARRECADACAO_ALIMENTOS: 'Arrecadação de alimentos',
  CAMPANHA_DOACOES: 'Campanha de doações',
  OUTRAS_ACOES_SOCIAIS: 'Outras ações sociais',
}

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
              <span>
               {tiposCampanha[campanha.tipoCampanha] || campanha.tipoCampanha}
              </span>
            </div>

            <div>
              <strong>Como ajudar</strong>
              <span>
                {participacaoFormatada[campanha.tipoParticipacao]}
              </span>
            </div>

            <div>
              <strong>Data de início</strong>
              <span>
                {new Date(`${campanha.dataInicio}T00:00:00`).toLocaleDateString('pt-BR')}
              </span>
            </div>

            <div>
              <strong>Data de encerramento</strong>
              <span>
                {new Date(`${campanha.dataFim}T00:00:00`).toLocaleDateString('pt-BR')}
              </span>
            </div>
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
