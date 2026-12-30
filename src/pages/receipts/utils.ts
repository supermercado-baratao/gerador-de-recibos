import type { TReceipt } from '@/models'
import type {
  TFriendlyAgreementReceipt,
  TProportionalThirteenthReceipt,
  TSalaryOrTThirteenthReceipt,
  TVacationReceipt
} from '@/types'

// null: documento sem valor
export const getReceiptAmount = ({ type, data }: TReceipt) => {
  switch (type) {
    case 'salary':
    case 'thirteenth-salary':
      return (data as TSalaryOrTThirteenthReceipt).salary
    case 'vacation':
      return (data as TVacationReceipt).netValue
    case 'proportional-vacation':
    case 'proportional-thirteenth':
      return (data as TProportionalThirteenthReceipt).proportionalNetValue
    case 'friendly-agreement':
      return (data as TFriendlyAgreementReceipt).amount
    case 'recommendation-letter':
      return null
  }
}

export const sortByNewest = (receipts: TReceipt[]) =>
  [...receipts].sort(
    (a, b) =>
      b.createdAt.toMillis() - a.createdAt.toMillis() ||
      // Recibos gerados juntos têm a mesma emissão
      b.data.date.localeCompare(a.data.date)
  )
