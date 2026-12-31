import { useState } from 'react'

import {
  agreementItems,
  type TFriendlyAgreementReceipt,
  type TTreatment
} from '@/types'

import { currentDate } from './date'

type TFriendlyAgreementForm = Required<TFriendlyAgreementReceipt>

// Campos vazios até serem preenchidos: não há valor padrão confiável para eles
type TRecommendationLetterForm = {
  date: string
  endDate: string
  treatment: TTreatment | ''
}

export const useDocumentForm = () => {
  const [agreement, setAgreement] = useState<TFriendlyAgreementForm>({
    date: currentDate,
    amount: 0,
    items: [...agreementItems]
  })
  const [letter, setLetter] = useState<TRecommendationLetterForm>({
    date: '',
    endDate: '',
    treatment: ''
  })

  return {
    agreement,
    letter,
    updateAgreement: (changes: Partial<TFriendlyAgreementForm>) =>
      setAgreement((form) => ({ ...form, ...changes })),
    updateLetter: (changes: Partial<TRecommendationLetterForm>) =>
      setLetter((form) => ({ ...form, ...changes }))
  }
}

export type TDocumentForm = ReturnType<typeof useDocumentForm>
