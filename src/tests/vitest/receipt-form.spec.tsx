import { screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { getSeededCollection } from './_mocks/database'
import {
  fillCurrency,
  fillDate,
  getDate,
  openForm
} from './_utils/receipt-form'
import { selectOption } from './_utils/select-option'

describe('Formulário de recibo', () => {
  test('mantém a data final escolhida ao mudar a data inicial', async () => {
    const user = await openForm('Décimo Terceiro Proporcional')
    await fillDate(user, 'Data Final', '01122026')
    await fillDate(user, 'Data Inicial', '01062026')

    expect(getDate('date')).toBe('01/06/2026')
    expect(getDate('endDate')).toBe('01/12/2026')
  })

  test('mantém o salário digitado ao mudar a data inicial', async () => {
    const user = await openForm('Férias')
    await fillCurrency(user, 'Salário', '3000')
    await fillDate(user, 'Data Inicial', '01062020')

    expect(getDate('date')).toBe('01/06/2020')
    expect(screen.getByLabelText('Salário')).toHaveValue('R$ 3.000,00')
  })

  test('volta ao salário mínimo do mês ao destravar', async () => {
    const user = await openForm('Férias')
    await fillCurrency(user, 'Salário', '3000')
    await user.click(screen.getByRole('button', { name: 'Travar valor' }))
    expect(screen.getByLabelText('Salário')).toHaveValue('R$ 3.000,00')
    await user.click(screen.getByRole('button', { name: 'Destravar valor' }))
    expect(screen.getByLabelText('Salário')).toHaveValue('R$ 1.621,00')
  })

  test('cada tipo de recibo começa com o próprio período', async () => {
    const user = await openForm('Décimo Terceiro Proporcional')
    await fillCurrency(user, 'Salário', '1200')
    await fillDate(user, 'Data Inicial', '01012026')
    await fillDate(user, 'Data Final', '30062026')
    await selectOption(user, 'Tipo de recibo', 'Férias')

    expect(screen.getByLabelText('Período')).toHaveValue('1 mês')
    expect(screen.getByLabelText('Valor Líquido')).toHaveValue('R$ 1.600,00')
  })

  test('não leva o valor editado para outro tipo de recibo', async () => {
    const user = await openForm('Férias Proporcionais')
    await fillCurrency(user, 'Salário', '1200')
    await fillDate(user, 'Data Inicial', '01012026')
    await fillDate(user, 'Data Final', '30062026')
    await fillCurrency(user, 'Valor Líquido', '1000')
    expect(screen.getByLabelText('Valor Líquido')).toHaveValue('R$ 1.000,00')

    await selectOption(user, 'Tipo de recibo', 'Décimo Terceiro Proporcional')
    await fillDate(user, 'Data Inicial', '01012026')
    await fillDate(user, 'Data Final', '30062026')
    expect(screen.getByLabelText('Valor Líquido')).toHaveValue('R$ 600,00')

    await selectOption(user, 'Tipo de recibo', 'Férias Proporcionais')
    expect(screen.getByLabelText('Valor Líquido')).toHaveValue('R$ 1.000,00')
  })

  test('recalcula os valores editados quando o salário muda', async () => {
    const user = await openForm('Férias')
    await fillCurrency(user, 'Valor Líquido', '1000')
    await fillCurrency(user, 'Salário', '1200')

    expect(screen.getByLabelText('Valor Líquido')).toHaveValue('R$ 1.600,00')
  })

  test('aceita a edição do terço de férias e atualiza o valor líquido', async () => {
    const user = await openForm('Férias')
    await fillCurrency(user, 'Salário', '1200')
    await fillCurrency(user, 'Terço de Férias', '500')

    expect(screen.getByLabelText('Terço de Férias')).toHaveValue('R$ 500,00')
    expect(screen.getByLabelText('Valor Líquido')).toHaveValue('R$ 1.700,00')
  })

  test('avisa quando a data final é anterior à inicial', async () => {
    const user = await openForm('Férias')
    const message = 'Data final deve ser maior que a data inicial'
    expect(screen.queryByText(message)).not.toBeInTheDocument()

    await fillDate(user, 'Data Inicial', '01062026')
    await fillDate(user, 'Data Final', '01052026')

    expect(screen.getByText(message)).toBeInTheDocument()
    expect(screen.getByLabelText('Período')).toHaveValue('0 dias')
    expect(screen.getByLabelText('Valor Líquido')).toHaveValue('R$ 0,00')

    await user.click(screen.getByRole('button', { name: 'Gerar Recibo' }))
    await screen.findByText('Erro ao gerar o recibo')
    expect(getSeededCollection('receipts')).toHaveLength(0)
  })
})
