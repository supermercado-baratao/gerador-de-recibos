import { useState } from 'react'

import type { TFriendlyAgreementReceipt, TTreatment } from '@/types'

import { currentDate } from './date'

// Campos vazios até serem preenchidos: não há valor padrão confiável para eles
type TRecommendationLetterForm = {
  date: string
  endDate: string
  treatment: TTreatment | ''
}

export const useDocumentForm = () => {
  const [agreement, setAgreement] = useState<TFriendlyAgreementReceipt>({
    date: currentDate,
    amount: 0
  })
  const [letter, setLetter] = useState<TRecommendationLetterForm>({
    date: '',
    endDate: '',
    treatment: ''
  })

  return {
    agreement,
    letter,
    updateAgreement: (changes: Partial<TFriendlyAgreementReceipt>) =>
      setAgreement((form) => ({ ...form, ...changes })),
    updateLetter: (changes: Partial<TRecommendationLetterForm>) =>
      setLetter((form) => ({ ...form, ...changes }))
  }
}

export type TDocumentForm = ReturnType<typeof useDocumentForm>
