import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import {
  applySundayRule,
  getDateInMonth,
  getMonthsBetween
} from '@/components/Receipt/salary-batch'

import { renderApp } from './_mocks/App'
import { databaseMock, getSeededCollection } from './_mocks/database'
import { pdfMock } from './_mocks/external'
import { selectOption } from './_utils/select-option'
import { createUser, employeesData, populateDatabase } from './orchestrator'

const [maria] = employeesData

const openBatch = async () => {
  createUser()
  populateDatabase()
  const user = userEvent.setup()
  renderApp('/')
  await selectOption(user, 'Funcionário', maria.name)
  await user.click(screen.getByRole('button', { name: 'Próximo' }))
  await selectOption(user, 'Tipo de recibo', 'Salário (vários meses)')
  await waitFor(() => {
    expect(screen.getByLabelText('Salário 05/2026')).toHaveValue('R$ 1.621,00')
  })
  return user
}

const fillCommonSalary = async (
  user: ReturnType<typeof userEvent.setup>,
  value: string
) => {
  const input = screen.getByLabelText(/aplica a todos os meses/)
  await user.tripleClick(input)
  await user.keyboard(value)
}

const getSavedDates = () =>
  getSeededCollection('receipts').map(
    ({ data }) => (data as { date: string }).date
  )

describe('Datas dos recibos de vários meses', () => {
  test('lista os meses do intervalo, inclusive na virada do ano', () => {
    expect(getMonthsBetween('2026-06', '2026-12')).toHaveLength(7)
    expect(getMonthsBetween('2026-12', '2027-01')).toEqual([
      '2026-12',
      '2027-01'
    ])
  })

  test('recusa intervalo invertido ou longo demais', () => {
    expect(getMonthsBetween('2026-12', '2026-06')).toEqual([])
    expect(getMonthsBetween('0002-01', '2026-06')).toEqual([])
  })

  test('usa o último dia em meses mais curtos', () => {
    expect(getDateInMonth('2026-06', 31)).toBe('2026-06-30')
    expect(getDateInMonth('2028-02', 30)).toBe('2028-02-29')
  })

  test('altera somente as datas que caem no domingo', () => {
    expect(applySundayRule('2026-05-10', 'next')).toBe('2026-05-11')
    expect(applySundayRule('2026-05-10', 'previous')).toBe('2026-05-09')
    expect(applySundayRule('2026-05-10', 'keep')).toBe('2026-05-10')
    expect(applySundayRule('2026-10-10', 'next')).toBe('2026-10-10')
    expect(applySundayRule('2026-05-31', 'next')).toBe('2026-06-01')
  })
})

describe('Recibos de salário de vários meses', () => {
  // 10/05/2026 é domingo
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 4, 15) })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  test('gera um único PDF e salva um recibo por mês', async () => {
    const user = await openBatch()
    await fillCommonSalary(user, '2000')
    await user.click(screen.getByRole('button', { name: 'Gerar Recibo' }))

    expect(
      await screen.findByText('8 recibos salvos com sucesso!')
    ).toBeInTheDocument()
    expect(getSavedDates()).toEqual([
      '2026-05-11',
      '2026-06-10',
      '2026-07-10',
      '2026-08-10',
      '2026-09-10',
      '2026-10-10',
      '2026-11-10',
      '2026-12-10'
    ])
    getSeededCollection('receipts').forEach((receipt) =>
      expect(receipt).toEqual(
        expect.objectContaining({
          employeeId: maria.id,
          type: 'salary',
          data: expect.objectContaining({ salary: 2000 })
        })
      )
    )
    expect(pdfMock.pdfOpen).toHaveBeenCalledTimes(1)
    const { content } = pdfMock.createPdf.mock.calls[0][0]
    expect(content).toHaveLength(8)
    expect(JSON.stringify(content[0])).toContain('11/05/2026')
  })

  test('antecipa para sábado e permite ajustar o salário de um mês', async () => {
    const user = await openBatch()
    await fillCommonSalary(user, '2000')
    await selectOption(user, 'Se cair no domingo', 'Antecipar para sábado')
    const december = screen.getByLabelText('Salário 12/2026')
    await user.tripleClick(december)
    await user.keyboard('2500')
    await user.click(screen.getByRole('button', { name: 'Gerar Recibo' }))

    await screen.findByText('8 recibos salvos com sucesso!')
    expect(getSavedDates()[0]).toBe('2026-05-09')
    const salaries = getSeededCollection('receipts').map(
      ({ data }) => (data as { salary: number }).salary
    )
    expect(salaries).toEqual([...Array(7).fill(2000), 2500])
  })

  test('não gera nenhum recibo quando falta o salário de um mês', async () => {
    const user = await openBatch()
    await user.click(screen.getByRole('button', { name: 'Gerar Recibo' }))

    expect(
      await screen.findByText('10/06/2026: Salário deve ser maior que 0')
    ).toBeInTheDocument()
    expect(databaseMock.createMany).not.toHaveBeenCalled()
    expect(pdfMock.pdfOpen).not.toHaveBeenCalled()
  })

  test('avisa quando os recibos não puderam ser salvos', async () => {
    const user = await openBatch()
    databaseMock.createMany.mockRejectedValueOnce(new Error('offline'))
    await fillCommonSalary(user, '2000')
    await user.click(screen.getByRole('button', { name: 'Gerar Recibo' }))

    expect(
      await screen.findByText('Erro ao salvar recibos')
    ).toBeInTheDocument()
    expect(getSeededCollection('receipts')).toHaveLength(0)
  })
})
