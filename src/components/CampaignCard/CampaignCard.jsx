
import './CampaignCard.css'
import { Link } from 'react-router-dom'

function CampaignCard({ campanha }) {
  const tipoFormatado = campanha.tipoCampanha
    .replaceAll('_', ' ')
    .toLowerCase()

  const participacaoFormatada = {
    DOACAO: 'Doação',
    VOLUNTARIADO: 'Voluntariado',
    AMBOS: 'Doação e voluntariado',
  }

  return (
    <article className="campaign-card">
      <div className="campaign-card-top">
        <span className="campaign-type">{tipoFormatado}</span>
        <span className="campaign-status">Ativa</span>
      </div>

      <div className="campaign-card-content">
        <span className="campaign-ong">{campanha.ongNome}</span>

        <h2>{campanha.titulo}</h2>

        <p>{campanha.descricao}</p>

        <div className="campaign-info">
          <span>
            <strong>Participação:</strong>{' '}
            {participacaoFormatada[campanha.tipoParticipacao]}
          </span>

          <span>
            <strong>Encerra em:</strong>{' '}
            {new Date(`${campanha.dataFim}T00:00:00`).toLocaleDateString('pt-BR')}
          </span>
        </div>
      </div>

      <div className="campaign-card-footer">
  <Link to={`/campanhas/${campanha.id}`}>
    Quero participar
  </Link>
</div>
    </article>
  )
}

export default CampaignCard
