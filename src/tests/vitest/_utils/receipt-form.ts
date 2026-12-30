import { screen, waitFor, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { expect } from 'vitest'

import { renderApp } from '../_mocks/App'
import { createUser, employeesData, populateDatabase } from '../orchestrator'
import { selectOption } from './select-option'

const [maria] = employeesData

// Abre a etapa do recibo sem aguardar o campo de salário
export const openDocumentForm = async (type: string) => {
  createUser()
  populateDatabase()
  const user = userEvent.setup()
  renderApp('/')
  await selectOption(user, 'Funcionário', maria.name)
  await user.click(screen.getByRole('button', { name: 'Próximo' }))
  await selectOption(user, 'Tipo de recibo', type)
  return user
}

export const openForm = async (type: string) => {
  const user = await openDocumentForm(type)
  await waitFor(() => {
    expect(screen.getByLabelText('Salário')).toHaveValue('R$ 1.621,00')
  })
  return user
}

export const fillCurrency = async (
  user: UserEvent,
  label: string,
  value: string
) => {
  const input = screen.getByLabelText(label)
  await user.tripleClick(input)
  await user.keyboard(value)
}

// `digits` no formato DDMMAAAA
export const fillDate = async (
  user: UserEvent,
  label: string,
  digits: string
) => {
  const [day] = within(screen.getByRole('group', { name: label })).getAllByRole(
    'spinbutton'
  )
  await user.click(day)
  await user.keyboard(digits)
}

export const getDate = (name: 'date' | 'endDate') =>
  document.querySelector<HTMLInputElement>(`input[name="${name}"]`)?.value
