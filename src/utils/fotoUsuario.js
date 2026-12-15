// Foto de perfil da pessoa logada.
// A imagem é enviada ao servidor (/imagens). Enquanto a API de usuário não
// devolver o campo "fotoUrl", o endereço fica guardado também neste navegador,
// para a foto continuar aparecendo depois de recarregar a página.

const EVENTO_PERFIL = 'fazponte:perfil-atualizado'

function chave(usuarioId) {
  return `fazponte_foto_${usuarioId}`
}

export function lerFotoLocal(usuarioId) {
  if (!usuarioId) return ''

  try {
    return localStorage.getItem(chave(usuarioId)) || ''
  } catch {
    return ''
  }
}

export function guardarFotoLocal(usuarioId, url) {
  if (!usuarioId) return

  try {
    if (url) {
      localStorage.setItem(chave(usuarioId), url)
    } else {
      localStorage.removeItem(chave(usuarioId))
    }
  } catch {
    // sem armazenamento disponível: segue sem guardar
  }
}

// Avisa o cabeçalho para buscar nome e foto de novo.
export function avisarPerfilAtualizado() {
  window.dispatchEvent(new Event(EVENTO_PERFIL))
}

export function aoPerfilAtualizado(callback) {
  window.addEventListener(EVENTO_PERFIL, callback)
  return () => window.removeEventListener(EVENTO_PERFIL, callback)
}