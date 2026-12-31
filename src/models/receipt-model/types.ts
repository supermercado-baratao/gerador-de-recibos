import { Timestamp } from 'firebase/firestore'

import type {
  TCreateData,
  TFriendlyAgreementReceipt,
  TProportionalThirteenthReceipt,
  TProportionalVacationReceipt,
  TRecommendationLetter,
  TSalaryOrTThirteenthReceipt,
  TVacationReceipt
} from '@/types'

import type { TCompany } from '../company-model'
import type { TEmployee } from '../employee-model'

export type TReceiptType =
  | 'salary'
  | 'vacation'
  | 'proportional-vacation'
  | 'thirteenth-salary'
  | 'proportional-thirteenth'
  | 'friendly-agreement'
  | 'recommendation-letter'

export type TReceiptData =
  | TSalaryOrTThirteenthReceipt
  | TVacationReceipt
  | TProportionalVacationReceipt
  | TProportionalThirteenthReceipt
  | TFriendlyAgreementReceipt
  | TRecommendationLetter

export type TReceipt = {
  id: string
  employeeId: string
  type: TReceiptType
  title: string
  company: TCreateData<TCompany>
  employee: TCreateData<TEmployee>
  data: TReceiptData
  createdAt: Timestamp
  updatedAt: Timestamp
}
