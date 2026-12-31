export const agreementItems = [
  'férias',
  'terço de férias',
  'décimo terceiro salário',
  'saldo de salário'
] as const

export type TAgreementItem = (typeof agreementItems)[number]

export type TFriendlyAgreementReceipt = {
  date: string
  amount: number
  // Ausente nos acordos antigos, que compreendiam todos os itens
  items?: TAgreementItem[]
}
