// src/utils/campanhasUtils.js
// Formatações compartilhadas entre a lista (cards), a página de detalhes
// e qualquer outra tela que mostre campanhas.

export const CATEGORIAS = {
  APADRINHAMENTO_NATAL: 'Apadrinhamento de Natal',
  QUENTINHAS_SOLIDARIAS: 'Quentinhas solidárias',
  ARRECADACAO_ROUPAS: 'Arrecadação de roupas',
  ARRECADACAO_ALIMENTOS: 'Arrecadação de alimentos',
  CAMPANHA_DOACOES: 'Campanha de doações',
  OUTRAS_ACOES_SOCIAIS: 'Outras ações sociais',
}

export const PARTICIPACAO_LABEL = {
  DOACAO: 'Doação',
  VOLUNTARIADO: 'Voluntariado',
  AMBOS: 'Doação e voluntariado',
}

export const TEXTO_LOCAL_WHATSAPP = 'Local e mais informações por WhatsApp'

export function formatarCategoria(valor) {
  const chave = String(valor || '').toUpperCase().trim()

  if (!chave) return 'Categoria não informada'
  if (CATEGORIAS[chave]) return CATEGORIAS[chave]

  // Valor novo que ainda não está no mapa: "ARRECADACAO_XYZ" -> "Arrecadacao xyz"
  const texto = chave.replace(/_/g, ' ').toLowerCase()
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

// Usado nos filtros e na tag do card (DOACAO -> DOACOES).
export function normalizarTipoParticipacao(valor) {
  const raw = String(valor || '')
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

  if (
    raw === 'AMBOS' ||
    raw === 'DOACAO_E_VOLUNTARIADO' ||
    raw === 'DOACOES_E_VOLUNTARIADO' ||
    (raw.includes('DOAC') && raw.includes('VOLUNT'))
  ) {
    return { tipo: 'DOACOES_E_VOLUNTARIADO', label: 'DOAÇÕES E VOLUNTARIADO' }
  }

  if (raw.includes('VOLUNT')) {
    return { tipo: 'VOLUNTARIADO', label: 'VOLUNTARIADO' }
  }

  return { tipo: 'DOACOES', label: 'DOAÇÕES' }
}

// "2026-12-31" -> "31/12/2026" (sem usar Date, para não errar o dia por fuso).
export function formatarData(valor) {
  const match = String(valor || '').match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return ''
  return `${match[3]}/${match[2]}/${match[1]}`
}

export function formatarPeriodo({ modalidade, dataInicio, dataFim }) {
  if (modalidade === 'CONTINUA') return 'Campanha contínua'

  const inicio = formatarData(dataInicio)
  const fim = formatarData(dataFim)

  if (inicio && fim) {
    // Evento de um dia: mostra só a data.
    return inicio === fim ? inicio : `${inicio} a ${fim}`
  }
  if (inicio) return `A partir de ${inicio}`
  if (fim) return `Até ${fim}`
  return 'Datas não informadas'
}

// "Nilópolis, RJ" / texto do WhatsApp / "Localização não informada"
export function formatarLocal({ tipoLocal, cidade, estado }) {
  if (tipoLocal === 'WHATSAPP') return TEXTO_LOCAL_WHATSAPP

  const texto = [cidade, estado].filter(Boolean).join(', ')
  return texto || 'Localização não informada'
}

export function resumirTexto(texto, limite = 110) {
  const limpo = String(texto || '').trim()
  if (limpo.length <= limite) return limpo
  return `${limpo.slice(0, limite).trimEnd()}…`
}

// Dias entre hoje e a data de encerramento (0 = termina hoje).
// Retorna null se não houver data.
export function diasRestantes(dataFim) {
  const match = String(dataFim || '').match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return null

  const fim = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)

  return Math.round((fim - hoje) / 86400000)
}

// Link do WhatsApp a partir do número cadastrado (assume Brasil se faltar o 55).
export function linkWhatsapp(numero) {
  const digitos = String(numero || '').replace(/\D/g, '')
  if (!digitos) return ''

  const comPais =
    digitos.startsWith('55') && digitos.length >= 12
      ? digitos
      : `55${digitos}`

  return `https://wa.me/${comPais}`
}