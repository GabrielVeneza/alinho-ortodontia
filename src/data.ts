// Clínica fictícia — projeto de demonstração.
export const clinic = {
  name: 'Alinho Ortodontia',
  short: 'Alinho',
  // Número de WhatsApp com DDI+DDD, só dígitos. Vazio = o WhatsApp abre para escolher o contato.
  whatsapp: '',
  bairro: 'Tijuca, Rio de Janeiro',
  endereco: 'Endereço fictício, Tijuca · Rio de Janeiro',
  horarios: [
    ['Segunda a sexta', '8h às 19h'],
    ['Sábado', '8h às 12h'],
  ] as const,
}

export const author = {
  name: 'Gabriel Oliveira',
  url: 'https://portfolio-lime-nine-54.vercel.app',
}

export type TreatmentId = 'alinhador' | 'estetico' | 'metalico' | 'infantil' | 'duvida'

export type Treatment = {
  id: Exclude<TreatmentId, 'duvida'>
  name: string
  short: string
  aparencia: string
  remove: string
  ideal: string
  rotina: string
}

export const treatments: Treatment[] = [
  {
    id: 'alinhador',
    name: 'Alinhadores invisíveis',
    short: 'Alinhador',
    aparencia: 'Placas transparentes, quase não aparecem',
    remove: 'Sim, para comer e escovar',
    ideal: 'Adultos e adolescentes que não querem aparelho à mostra',
    rotina: 'Troca de placa em casa; consultas a cada 6–8 semanas',
  },
  {
    id: 'estetico',
    name: 'Aparelho estético',
    short: 'Estético',
    aparencia: 'Braquetes de cerâmica na cor do dente',
    remove: 'Não, fica fixo',
    ideal: 'Quem quer discrição com a força de um aparelho fixo',
    rotina: 'Manutenção mensal na clínica',
  },
  {
    id: 'metalico',
    name: 'Aparelho metálico',
    short: 'Metálico',
    aparencia: 'Braquetes de metal, com elásticos coloridos se quiser',
    remove: 'Não, fica fixo',
    ideal: 'Casos de qualquer complexidade, com o menor custo',
    rotina: 'Manutenção mensal na clínica',
  },
  {
    id: 'infantil',
    name: 'Ortodontia infantil',
    short: 'Infantil',
    aparencia: 'Aparelhos móveis ou expansores, conforme o caso',
    remove: 'Depende do aparelho indicado',
    ideal: 'Crianças a partir dos 7 anos, ainda com dentes de leite',
    rotina: 'Acompanhamento do crescimento a cada 1–3 meses',
  },
]

export const treatmentLabel: Record<TreatmentId, string> = {
  alinhador: 'Alinhadores invisíveis',
  estetico: 'Aparelho estético',
  metalico: 'Aparelho metálico',
  infantil: 'Ortodontia infantil',
  duvida: 'Ainda não sei',
}

export const faqs = [
  {
    q: 'Aparelho dói?',
    a: 'Nos primeiros dias depois de instalar ou ajustar, os dentes ficam sensíveis, como uma pressão. Passa em 2 ou 3 dias e um analgésico simples resolve. No dia a dia, não dói.',
  },
  {
    q: 'Quanto tempo vou usar?',
    a: 'A maioria dos tratamentos fica entre 12 e 24 meses. O tempo do seu caso sai na avaliação, junto com a simulação de como os dentes vão se mover.',
  },
  {
    q: 'Quanto custa?',
    a: 'Depende do aparelho e da complexidade do caso. Na avaliação você recebe o plano com o valor fechado e as opções de parcelamento, antes de decidir qualquer coisa.',
  },
  {
    q: 'Vai aparecer no trabalho ou na escola?',
    a: 'Com alinhadores ou braquetes de cerâmica, pouca gente percebe. Se preferir o metálico, dá para escolher elásticos discretos ou coloridos.',
  },
  {
    q: 'Atendem criança?',
    a: 'Sim. A primeira avaliação ortodôntica é indicada por volta dos 7 anos, quando ainda dá para corrigir a mordida aproveitando o crescimento.',
  },
]

export const steps = [
  {
    t: 'Avaliação',
    d: 'Exame clínico, fotos e escaneamento digital da boca. Sem molde de massa.',
  },
  {
    t: 'Plano',
    d: 'Você vê a simulação do sorriso, o tempo estimado e o valor fechado.',
  },
  {
    t: 'Início',
    d: 'Instalação do aparelho ou entrega dos primeiros alinhadores, no dia que for melhor para você.',
  },
]

export function waLink(text: string) {
  return `https://wa.me/${clinic.whatsapp}?text=${encodeURIComponent(text)}`
}
