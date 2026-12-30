import { Content, TDocumentDefinitions } from 'pdfmake/interfaces'

import { TRecommendationLetter, TTreatment } from '@/types'
import { formatLongDate } from '@/utils'

import { docStyles, TDocHeader } from './partials'

export type TRecommendationLetterPDF = {
  header: TDocHeader
  main: TRecommendationLetter
}

const words: Record<
  TTreatment,
  { article: string; pronoun: string; description: string }
> = {
  'Sr.': {
    article: 'o',
    pronoun: 'Ele',
    description: 'um colaborador dedicado'
  },
  'Sra.': {
    article: 'a',
    pronoun: 'Ela',
    description: 'uma colaboradora dedicada'
  }
}

const companyLine = (label: string, value: string): Content => ({
  text: [{ text: `${label}: `, style: 'label' }, value],
  margin: [0, 0, 0, 6]
})

const paragraph = (text: string): Content => ({
  text,
  alignment: 'justify',
  lineHeight: 1.5,
  margin: [0, 0, 0, 8]
})

export const recommendationLetterPdf = ({
  header: { company, employee },
  main: { date, endDate, treatment }
}: TRecommendationLetterPDF): TDocumentDefinitions => {
  const { article, pronoun, description } = words[treatment]
  const [firstName] = employee.name.trim().split(/\s+/)
  return {
    content: [
      {
        margin: [30, 30, 30, 0],
        stack: [
          ...(company.tradeName
            ? [companyLine('Nome Fantasia', company.tradeName)]
            : []),
          companyLine('Razão Social', company.name),
          companyLine(
            'Endereço',
            `${company.street}, Nº ${company.num}, ${company.district}, ${company.city}, ${company.uf}`
          ),
          companyLine('CNPJ', company.cnpj),
          { text: 'A quem possa interessar,', margin: [0, 24, 0, 10] },
          paragraph(
            `Venho por meio desta carta recomendar ${article} ${treatment} ${employee.name}, que trabalhou na nossa empresa, ${company.name}, no período de ${formatLongDate(date)} a ${formatLongDate(endDate)}.`
          ),
          paragraph(
            `Durante seu tempo conosco, ${firstName} demonstrou ser ${description} e competente. ${pronoun} desempenhou suas funções com excelência, sempre mostrando grande profissionalismo e comprometimento com os objetivos da empresa. Sua capacidade de trabalhar em equipe e sua disposição para assumir responsabilidades adicionais foram notáveis.`
          ),
          { text: 'Atenciosamente:', margin: [0, 90, 0, 30] },
          {
            text: '__________________________________________________',
            style: 'footer'
          },
          { text: company.name, style: 'footer', margin: [0, 6, 0, 0] }
        ]
      }
    ],
    styles: docStyles
  }
}
