import api from '../services/api'

export const STATUS_CARTINHA = {
  DISPONIVEL: 'Disponível',
  APADRINHADA: 'Apadrinhada',
  ENTREGUE: 'Entregue',
}

// Mensagem que o back devolve (ex.: "Esta cartinha já foi apadrinhada...").
export function mensagemDeErro(error, padrao) {
  const dados = error?.response?.data

  if (typeof dados === 'string' && dados) return dados
  return dados?.message || dados?.erro || padrao
}

// Sobe a imagem e devolve o caminho salvo (ex.: /api/imagens/uuid.jpg).
export async function enviarImagem(arquivo) {
  const formData = new FormData()
  formData.append('file', arquivo)

  const resposta = await api.post('/imagens', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

  return resposta.data.url
}

// "11912345678" -> "(11) 91234-5678"
export function formatarTelefone(valor) {
  let digitos = String(valor || '').replace(/\D/g, '')

  if (digitos.length > 11 && digitos.startsWith('55')) {
    digitos = digitos.slice(2)
  }

  digitos = digitos.slice(0, 11)

  if (digitos.length <= 2) return digitos
  if (digitos.length <= 6) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`
  if (digitos.length <= 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`
  }
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`
}

// Link do WhatsApp (assume Brasil quando vier só com DDD).
export function linkWhatsappTelefone(valor, texto = '') {
  let digitos = String(valor || '').replace(/\D/g, '')
  if (!digitos) return ''
  if (digitos.length <= 11) digitos = `55${digitos}`

  const query = texto ? `?text=${encodeURIComponent(texto)}` : ''
  return `https://wa.me/${digitos}${query}`
}

// "2026-12-12T15:16:00.123" -> "12/12/2026 às 15h16" (sem usar Date: sem fuso).
export function formatarDataHora(valor) {
  const m = String(valor || '').match(
    /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/
  )
  if (!m) return ''

  const hora = m[5] === '00' ? `${Number(m[4])}h` : `${Number(m[4])}h${m[5]}`
  return `${m[3]}/${m[2]}/${m[1]} às ${hora}`
}