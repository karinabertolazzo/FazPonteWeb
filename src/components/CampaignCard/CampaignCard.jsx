
import './CampaignCard.css'
import { Link } from 'react-router-dom'
import { urlImagem } from '../../utils/campanhasUtils'

function CampaignCard({ campanha }) {
  const tiposCampanha = {
    APADRINHAMENTO_NATAL: 'Apadrinhamento de Natal',
    QUENTINHAS_SOLIDARIAS: 'Quentinhas Solidárias',
    ARRECADACAO_ROUPAS: 'Arrecadação de roupas',
    ARRECADACAO_ALIMENTOS: 'Arrecadação de alimentos',
    CAMPANHA_DOACOES: 'Campanha de doações',
    OUTRAS_ACOES_SOCIAIS: 'Outras ações sociais',
  }

  const participacaoFormatada = {
    DOACAO: 'Doação',
    VOLUNTARIADO: 'Voluntariado',
    AMBOS: 'Doação e voluntariado',
  }

  const modalidadesFormatadas = {
    CONTINUA: 'Campanha contínua',
    EVENTO_UM_DIA: 'Evento de um dia',
    EVENTO_VARIOS_DIAS: 'Evento de vários dias',
  }

  const statusFormatado = {
    RASCUNHO: 'Rascunho',
    ATIVA: 'Ativa',
    ENCERRADA: 'Encerrada',
    CANCELADA: 'Cancelada',
  }

  function formatarData(data) {
    if (!data) return null

    const [ano, mes, dia] = data.split('-')
    return `${dia}/${mes}/${ano}`
  }

  const tipoFormatado =
    tiposCampanha[campanha.tipoCampanha] || campanha.tipoCampanha

  // Só considera imagem quando existe um endereço cadastrado.
  const imagemOriginal = String(campanha.imagemUrl || '').trim()
  const imagemCampanha = imagemOriginal ? urlImagem(imagemOriginal) : ''

  // Sem imagem cadastrada, apresenta o fundo laranja com o tipo da campanha.
  const imagemPadrao = !imagemCampanha

  return (
    <article className="campaign-card">
      <div
        className={`campaign-card-image ${
          imagemPadrao ? 'imagem-padrao' : ''
        }`}
      >
        {imagemPadrao ? (
          <div className="campaign-placeholder">
            <span>{tipoFormatado}</span>
          </div>
        ) : (
          <img
            src={imagemCampanha}
            alt={`Imagem da campanha ${campanha.titulo}`}
            loading="lazy"
            decoding="async"
          />
        )}
      </div>

      <div className="campaign-card-top">
        <span className="campaign-type">
          {tipoFormatado}
        </span>

        <span className="campaign-status">
          {statusFormatado[campanha.status] || campanha.status}
        </span>
      </div>

      <div className="campaign-card-content">
        <span className="campaign-ong">{campanha.ongNome}</span>

        <h2>{campanha.titulo}</h2>

        <p>{campanha.descricao}</p>

        <div className="campaign-info">
          <span>
            <strong>Participação:</strong>{' '}
            {participacaoFormatada[campanha.tipoParticipacao] ||
              campanha.tipoParticipacao}
          </span>

          <span>
            <strong>Modalidade:</strong>{' '}
            {modalidadesFormatadas[campanha.modalidade] ||
              campanha.modalidade}
          </span>

          <span>
            <strong>Início:</strong>{' '}
            {formatarData(campanha.dataInicio) || 'Não informado'}
          </span>

          <span>
            <strong>Encerramento:</strong>{' '}
            {campanha.dataFim
              ? formatarData(campanha.dataFim)
              : 'Sem data definida'}
          </span>

          {campanha.prazoParticipacao && (
            <span>
              <strong>Prazo para participar:</strong>{' '}
              {new Date(campanha.prazoParticipacao).toLocaleString('pt-BR')}
            </span>
          )}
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
