// src/utils/campanhasUtils.js
import api from '../services/api'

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
    .replace(/[̀-ͯ]/g, '')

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

// "14:00" / "14:00:00" -> "14h" ; "14:30" -> "14h30"
function formatarHora(valor) {
  const match = String(valor || '').match(/^(\d{1,2}):(\d{2})/)
  if (!match) return ''

  const hora = String(Number(match[1]))
  return match[2] === '00' ? `${hora}h` : `${hora}h${match[2]}`
}

// "14h às 18h". Campanha contínua ou sem horário: texto vazio.
export function formatarHorario({ modalidade, horarioInicio, horarioFim }) {
  if (modalidade === 'CONTINUA') return ''

  const inicio = formatarHora(horarioInicio)
  const fim = formatarHora(horarioFim)

  if (inicio && fim) return `${inicio} às ${fim}`
  if (inicio) return `A partir das ${inicio}`
  if (fim) return `Até as ${fim}`
  return ''
}

// "2026-12-10T18:00" -> "Participe até 10/12/2026 às 18h".
// Prazo já vencido -> "Participações encerradas". Sem prazo: texto vazio.
export function formatarPrazoParticipacao({ prazoParticipacao }) {
  const match = String(prazoParticipacao || '').match(
    /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/
  )
  if (!match) return ''

  // Sem hora no prazo: vale até o fim do dia.
  const limite = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    match[4] ? Number(match[4]) : 23,
    match[5] ? Number(match[5]) : 59,
    59
  )

  if (limite < new Date()) return 'Participações encerradas'

  const data = formatarData(prazoParticipacao)
  const hora = formatarHora(String(prazoParticipacao).split('T')[1])
  return hora
    ? `Participe até ${data} às ${hora}`
    : `Participe até ${data}`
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

// Endereço completo da imagem de uma campanha.
// Imagens enviadas pelo sistema vêm como "/api/imagens/arquivo.jpg" e
// precisam do endereço do servidor; links de internet ficam como estão.
export function urlImagem(valor) {
  const url = String(valor || '').trim()
  if (!url) return ''

  if (/^(https?:)?\/\//i.test(url) || /^(data|blob):/i.test(url)) return url

  const origem = new URL(api.defaults.baseURL).origin
  return `${origem}${url.startsWith('/') ? '' : '/'}${url}`
}