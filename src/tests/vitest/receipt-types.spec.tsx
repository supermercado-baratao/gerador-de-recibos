import { screen } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'

import { getSeededCollection } from './_mocks/database'
import { pdfMock } from './_mocks/external'
import { fillCurrency, fillDate, openForm } from './_utils/receipt-form'

// Remove a diferença entre espaço comum e o usado pelo Intl em "R$ 1,00"
const getPdfContent = () =>
  JSON.stringify(pdfMock.createPdf.mock.calls.at(-1)?.[0]).replace(
    /\u00a0/g,
    ' '
  )

const generate = async (user: UserEvent) => {
  await user.click(screen.getByRole('button', { name: 'Gerar Recibo' }))
  await screen.findByText('Recibo salvo com sucesso!')
  return getSeededCollection('receipts')[0]
}

describe('Geração dos demais tipos de recibo', () => {
  test('férias proporcionais', async () => {
    const user = await openForm('Férias Proporcionais')
    await fillCurrency(user, 'Salário', '1200')
    await fillDate(user, 'Data Inicial', '01012026')
    await fillDate(user, 'Data Final', '30062026')
    const { type, data } = await generate(user)

    expect(type).toBe('proportional-vacation')
    expect(data).toEqual({
      date: '2026-01-01',
      endDate: '2026-06-30',
      period: '6 meses',
      salary: 1200,
      proportionalValue: 600,
      proportionalOneThird: expect.closeTo(200),
      proportionalNetValue: expect.closeTo(800)
    })
    const pdf = getPdfContent()
    expect(pdf).toContain('Recibo de Férias Proporcionais')
    expect(pdf).toContain('01/01/2026 à 30/06/2026')
    expect(pdf).toContain('R$ 600,00')
    expect(pdf).toContain('R$ 200,00')
    expect(pdf).toContain(
      'quantia líquida de R$ 800,00 - oitocentos reais, referente ao pagamento das minhas férias, proporcionais a 6 meses.'
    )
  })

  test('décimo terceiro', async () => {
    const user = await openForm('Décimo Terceiro')
    await fillCurrency(user, 'Salário', '1200')
    await fillDate(user, 'Data', '20122026')
    const { type, data } = await generate(user)

    expect(type).toBe('thirteenth-salary')
    expect(data).toEqual({ date: '2026-12-20', salary: 1200 })
    const pdf = getPdfContent()
    expect(pdf).toContain('Recibo de Décimo Terceiro')
    expect(pdf).toContain('20/12/2026')
    expect(pdf).toContain('quantia líquida de R$ 1.200,00')
    expect(pdf).toContain('referente ao pagamento do meu décimo terceiro')
  })

  test('décimo terceiro proporcional', async () => {
    const user = await openForm('Décimo Terceiro Proporcional')
    await fillCurrency(user, 'Salário', '1200')
    await fillDate(user, 'Data Inicial', '01012026')
    await fillDate(user, 'Data Final', '30062026')
    const { type, data } = await generate(user)

    expect(type).toBe('proportional-thirteenth')
    expect(data).toEqual({
      date: '2026-01-01',
      endDate: '2026-06-30',
      period: '6 meses',
      salary: 1200,
      proportionalNetValue: 600
    })
    const pdf = getPdfContent()
    expect(pdf).toContain('Recibo de Décimo Terceiro Proporcional')
    expect(pdf).toContain('01/01/2026 à 30/06/2026')
    expect(pdf).toContain(
      'quantia líquida de R$ 600,00 - seiscentos reais, referente ao pagamento do meu décimo terceiro salário, proporcional a 6 meses.'
    )
  })
})
