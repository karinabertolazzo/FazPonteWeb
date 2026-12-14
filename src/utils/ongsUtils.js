import { urlImagem } from './campanhasUtils'

export function gerarIniciais(nome) {
  const limpo = String(nome || '').trim()
  if (!limpo) return 'ONG'

  const partes = limpo.split(/\s+/).filter(Boolean)
  if (partes.length >= 2) {
    return `${partes[0][0]}${partes[1][0]}`.toUpperCase()
  }
  return limpo.slice(0, 2).toUpperCase()
}

function sanitizarUrlImagem(valor) {
  const limpo = String(valor || '').trim()
  if (!limpo || limpo.includes('exemplo.com')) return ''
  return urlImagem(limpo)
}

export function normalizarOngApi(item, index = 0, campanhasCountCalculado = null) {
  const ong = item && typeof item === 'object' ? item : {}
  const nome = String(ong.nome || '').trim().toUpperCase()

  const cidadeStr = String(ong.cidade || '').trim()
  const estadoStr = String(ong.estado || '').trim()
  const cidade = cidadeStr && estadoStr ? `${cidadeStr}, ${estadoStr}` : cidadeStr

  const causaBruta = String(ong.causa || ong.areaAtuacao || '').trim()
  const areaAtuacao = String(ong.areaAtuacao || ong.causa || '').trim()

  const telefone = String(
    ong.whatsapp ||
      ong.telefone ||
      ong.celular ||
      ong.telefoneContato ||
      ''
  ).trim()

  const email = String(
    ong.emailInstitucional ||
      ong.email ||
      ong.emailContato ||
      ''
  ).trim()

  const descricao = String(ong.descricao || '').trim()
  const historia = String(ong.historia || ong.sobre || ong.descricao || '').trim()

  const contagemApi = ong.campanhasCount ?? ong.totalCampanhas
  const campanhasCount =
    contagemApi != null
      ? Number(contagemApi) || 0
      : campanhasCountCalculado != null
      ? Number(campanhasCountCalculado) || 0
      : 0

  const campanhasAtivasCount =
    Number(ong.campanhasAtivasCount ?? 0) || 0
  const apoiadoresCount =
    Number(ong.apoiadoresCount ?? ong.totalApoiadores ?? 0) || 0

  const imagemBruta = ong.bannerUrl || ong.logoUrl || ong.imagem || ''
  const imagem = sanitizarUrlImagem(imagemBruta)
  const isLogo = Boolean(imagem && !ong.bannerUrl && ong.logoUrl)

  return {
    id: ong.id != null ? String(ong.id) : `ong-${index + 1}`,
    origem: 'API',
    nome: nome || 'ONG SEM NOME',
    iniciais: gerarIniciais(nome),
    causa: causaBruta ? causaBruta.toUpperCase() : '',
    areaAtuacao,
    cidade,
    telefone,
    email,
    descricao,
    historia,
    campanhasCount,
    campanhasAtivasCount,
    apoiadoresCount,
    destaque: Boolean(ong.destaque),
    isLogo,
    imagem,
  }
}