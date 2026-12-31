import { TDocumentDefinitions } from 'pdfmake/interfaces'

import { agreementItems, TFriendlyAgreementReceipt } from '@/types'
import { formatCurrency, formatDate, formatToExtensive } from '@/utils'

import { docFooter, docHeader, docStyles, TDocHeader } from './partials'

export type TFriendlyAgreementPDF = {
  header: TDocHeader
  main: TFriendlyAgreementReceipt
}

const bold = (text: string) => ({ text, bold: true })

const listFormat = new Intl.ListFormat('pt-BR', { type: 'conjunction' })

export const friendlyAgreementPdf = ({
  header,
  main: { amount, date, items = [...agreementItems] }
}: TFriendlyAgreementPDF): TDocumentDefinitions => ({
  content: [
    ...docHeader(header),
    {
      table: {
        widths: ['*', '*'],
        body: [
          [
            {
              text: [
                { text: 'Valor Recebido: ', style: 'label' },
                formatCurrency(amount)
              ],
              border: [true, false, true, true]
            },
            {
              text: [{ text: 'Data: ', style: 'label' }, formatDate(date)],
              border: [true, false, true, true]
            }
          ]
        ]
      }
    },
    {
      table: {
        widths: ['*'],
        body: [
          [
            {
              text: [
                'Eu, ',
                bold(header.employee.name),
                ', declaro para os devidos fins que recebi a quantia de ',
                bold(formatCurrency(amount)),
                ` (${formatToExtensive(amount)}), referente ao pagamento amigável acordado com meu empregador, `,
                bold(header.company.name),
                '. Este valor compreende o acerto de ',
                ...listFormat
                  .formatToParts(items)
                  .map(({ type, value }) =>
                    type === 'element' ? bold(value) : value
                  ),
                ', conforme acordo estabelecido entre as partes. Declaro estar ciente e de acordo com os termos deste pagamento, dando plena quitação dos valores recebidos.'
              ],
              alignment: 'justify',
              lineHeight: 1.5,
              margin: [40, 40, 40, 10],
              border: [true, false, true, false]
            }
          ]
        ]
      }
    },
    ...docFooter(header.employee.name)
  ],
  styles: docStyles
})
