import { urlImagem } from './campanhasUtils'

export const ONGS_MOCADAS = [
  {
    id: 'mock-casa-esperanca',
    origem: 'MOCK',
    nome: 'CASA ESPERANÇA',
    iniciais: 'CE',
    causa: 'CAMPANHA DO AGASALHO',
    areaAtuacao: 'Assistência Social',
    cidade: 'Curitiba, PR',
    telefone: '(41) 99999-1101',
    email: 'contato@casaesperanca.org.br',
    descricao:
      'Acolhimento, cobertores e agasalhos para pessoas adultas em situação de rua e famílias em vulnerabilidade.',
    historia:
      'Nascemos da união de moradores de Curitiba preocupados com o frio intenso. Mobilizamos doações e voluntários para levar cobertores, agasalhos e acolhimento digno às pessoas em situação de rua e famílias da nossa comunidade.',
    fraseDestaque:
      'Cada pessoa que chega fortalece nossa rede. Cada gesto de cuidado abre um novo caminho.',
    campanhasCount: 4,
    campanhasAtivasCount: 2,
    apoiadoresCount: 520,
    destaque: true,
    isLogo: false,
    imagem:
      'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200&h=700&fit=crop',
  },
  {
    id: 'mock-instituto-letra-viva',
    origem: 'MOCK',
    nome: 'INSTITUTO LETRA VIVA',
    iniciais: 'IL',
    causa: 'ARRECADAÇÃO DE ROUPAS',
    areaAtuacao: 'Educação e Cidadania',
    cidade: 'São Paulo, SP',
    telefone: '(11) 99999-2202',
    email: 'contato@letraviva.org.br',
    descricao:
      'Arrecadação e triagem de roupas em bom estado para apoiar adultos e famílias atendidas pela rede.',
    historia:
      'Acreditamos que o cuidado começa pelo básico. Nossa equipe organiza bazares solidários e entregas contínuas de vestuário para apoiar famílias em recomeço profissional e social.',
    fraseDestaque:
      'Cada pessoa que chega fortalece nossa rede. Cada gesto de cuidado abre um novo caminho.',
    campanhasCount: 3,
    campanhasAtivasCount: 1,
    apoiadoresCount: 210,
    destaque: false,
    isLogo: false,
    imagem:
      'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=1200&h=700&fit=crop',
  },
  {
    id: 'mock-rede-prato-cheio',
    origem: 'MOCK',
    nome: 'REDE PRATO CHEIO',
    iniciais: 'RP',
    causa: 'ALIMENTAÇÃO',
    areaAtuacao: 'Alimentação',
    cidade: 'Recife, PE',
    telefone: '(81) 99999-3303',
    email: 'contato@redepratocheio.org.br',
    descricao: 'Distribuição de cestas e refeições para famílias.',
    historia:
      'Uma mesa compartilhada também é uma forma de cuidado. Mobilizamos doações e voluntários para levar refeições e cestas básicas a famílias da nossa comunidade.',
    fraseDestaque:
      'Cada pessoa que chega fortalece nossa rede. Cada gesto de cuidado abre um novo caminho.',
    campanhasCount: 6,
    campanhasAtivasCount: 1,
    apoiadoresCount: 1240,
    destaque: false,
    isLogo: false,
    imagem:
      'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=1200&h=700&fit=crop',
  },
  {
    id: 'mock-projeto-crescer',
    origem: 'MOCK',
    nome: 'PROJETO CRESCER',
    iniciais: 'PC',
    causa: 'APADRINHAMENTO DE NATAL COM CARTINHA',
    areaAtuacao: 'Apoio Comunitário',
    cidade: 'Belo Horizonte, MG',
    telefone: '(31) 99999-4404',
    email: 'contato@projetocrescer.org.br',
    descricao:
      'Iniciativa de Natal com cartinhas para realizar pedidos solidários de pessoas adultas acompanhadas.',
    historia:
      'Conectamos padrinhos e madrinhas a histórias reais durante o ano todo, com foco especial em datas comemorativas para que ninguém se sinta esquecido.',
    fraseDestaque:
      'Cada pessoa que chega fortalece nossa rede. Cada gesto de cuidado abre um novo caminho.',
    campanhasCount: 2,
    campanhasAtivasCount: 1,
    apoiadoresCount: 98,
    destaque: false,
    isLogo: false,
    imagem:
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1200&h=700&fit=crop',
  },
  {
    id: 'mock-passo-solidario',
    origem: 'MOCK',
    nome: 'PASSO SOLIDÁRIO',
    iniciais: 'PS',
    causa: 'ARRECADAÇÃO DE CALÇADOS',
    areaAtuacao: 'Assistência Social',
    cidade: 'Porto Alegre, RS',
    telefone: '(51) 99999-5505',
    email: 'contato@passosolidario.org.br',
    descricao:
      'Coleta e distribuição de sapatos e tênis em bom estado para trabalhadores e famílias.',
    historia:
      'Um calçado adequado abre portas para o trabalho e garante dignidade no dia a dia. Triamos, higienizamos e entregamos pares diretamente a quem precisa.',
    fraseDestaque:
      'Cada pessoa que chega fortalece nossa rede. Cada gesto de cuidado abre um novo caminho.',
    campanhasCount: 5,
    campanhasAtivasCount: 2,
    apoiadoresCount: 430,
    destaque: false,
    isLogo: false,
    imagem:
      'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1200&h=700&fit=crop',
  },
  {
    id: 'mock-cuidar-em-rede',
    origem: 'MOCK',
    nome: 'CUIDAR EM REDE',
    iniciais: 'CR',
    causa: 'ARRECADAÇÃO DE ITENS DE HIGIENE',
    areaAtuacao: 'Saúde e Bem-estar',
    cidade: 'Florianópolis, SC',
    telefone: '(48) 99999-6606',
    email: 'contato@cuidaremrede.org.br',
    descricao:
      'Arrecadação de itens de higiene pessoal e alimentos não perecíveis com apoio voluntário.',
    historia:
      'Montamos kits completos de higiene e limpeza para famílias em vulnerabilidade e abrigos parceiros em toda a região metropolitana.',
    fraseDestaque:
      'Cada pessoa que chega fortalece nossa rede. Cada gesto de cuidado abre um novo caminho.',
    campanhasCount: 3,
    campanhasAtivasCount: 1,
    apoiadoresCount: 315,
    destaque: false,
    isLogo: false,
    imagem:
      'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=1200&h=700&fit=crop',
  },
]

export function gerarIniciais(nome) {
  const limpo = String(nome || 'ONG').trim()
  const partes = limpo.split(/\s+/).filter(Boolean)
  if (partes.length >= 2) {
    return `${partes[0][0]}${partes[1][0]}`.toUpperCase()
  }
  return limpo.slice(0, 2).toUpperCase()
}

export function normalizarOngApi(item, index = 0) {
  const fallback = ONGS_MOCADAS[index % ONGS_MOCADAS.length]
  const nome = String(item.nome || fallback.nome).toUpperCase()
  const cidadeMontada =
    item.cidade && item.estado
      ? `${item.cidade}, ${item.estado}`
      : item.cidade || item.localizacao || fallback.cidade

  const totalCampanhas = Number(
    item.campanhasCount ?? item.totalCampanhas ?? fallback.campanhasCount
  )

  const imagemBruta = String(
    item.bannerUrl || item.logoUrl || item.imagem || ''
  ).trim()
  const imagemFormatada = imagemBruta ? urlImagem(imagemBruta) : ''
  const isLogo = Boolean(imagemFormatada && !item.bannerUrl && item.logoUrl)

  return {
    id: item.id != null ? String(item.id) : `api-${index + 1}`,
    origem: 'API',
    nome,
    iniciais: gerarIniciais(nome),
    causa: String(item.causa || item.areaAtuacao || fallback.causa).toUpperCase(),
    areaAtuacao: item.areaAtuacao || item.causa || fallback.areaAtuacao,
    cidade: cidadeMontada,
    telefone:
      item.telefone ||
      item.whatsapp ||
      item.celular ||
      item.telefoneContato ||
      item.contato?.telefone ||
      '(21) 99999-9999',
    email:
      item.email ||
      item.emailContato ||
      item.contatoEmail ||
      item.contato?.email ||
      'contato@fazponte.org',
    descricao: item.descricao || fallback.descricao,
    historia: item.historia || item.sobre || item.descricao || fallback.historia,
    fraseDestaque: fallback.fraseDestaque,
    campanhasCount: totalCampanhas,
    campanhasAtivasCount: Number(
      item.campanhasAtivasCount ?? Math.max(1, Math.min(totalCampanhas, 2))
    ),
    apoiadoresCount: Number(
      item.apoiadoresCount ?? item.totalApoiadores ?? fallback.apoiadoresCount
    ),
    destaque: Boolean(item.destaque),
    isLogo,
    imagem: imagemFormatada || fallback.imagem,
  }
}