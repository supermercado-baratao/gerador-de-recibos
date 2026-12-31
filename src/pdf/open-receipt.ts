import pdfMake from 'pdfmake/build/pdfmake'
import pdfFonts from 'pdfmake/build/vfs_fonts'
import { Content, TDocumentDefinitions } from 'pdfmake/interfaces'

import type { TReceipt, TReceiptType } from '@/models'
import type { TCreateData } from '@/types'

import { friendlyAgreementPdf } from './friendly-agreement'
import { docStyles, TDocHeader } from './partials'
import { proportionalThirteenthPdf } from './proportional-thirteenth'
import { proportionalVacationPdf } from './proportional-vacation'
import { recommendationLetterPdf } from './recommendation-letter'
import { salaryPdf } from './salary'
import { thirteenthSalaryPdf } from './thirteenth-salary.ts'
import { vacationPdf } from './vacation'

pdfMake.addVirtualFileSystem(pdfFonts)

const builders: Record<
  TReceiptType,
  (args: { header: TDocHeader; main: never }) => TDocumentDefinitions
> = {
  salary: salaryPdf,
  vacation: vacationPdf,
  'proportional-vacation': proportionalVacationPdf,
  'thirteenth-salary': thirteenthSalaryPdf,
  'proportional-thirteenth': proportionalThirteenthPdf,
  'friendly-agreement': friendlyAgreementPdf,
  'recommendation-letter': recommendationLetterPdf
}

const buildReceipt = ({
  type,
  title,
  company,
  employee,
  data
}: TCreateData<TReceipt>) =>
  builders[type]({
    header: { title, company, employee },
    main: data as never
  })

// Um único PDF com um recibo por página
export const openReceiptsPdf = (receipts: TCreateData<TReceipt>[]) => {
  const pdf: TDocumentDefinitions = {
    content: receipts.map((receipt, index) => ({
      stack: buildReceipt(receipt).content as Content[],
      pageBreak: index > 0 ? 'before' : undefined
    })),
    styles: docStyles
  }
  return pdfMake.createPdf(pdf).open()
}

export const openReceiptPdf = (receipt: TCreateData<TReceipt>) =>
  openReceiptsPdf([receipt])
