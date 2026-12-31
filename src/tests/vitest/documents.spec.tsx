import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'

import { renderApp } from './_mocks/App'
import { getSeededCollection, seedCollection } from './_mocks/database'
import { pdfMock } from './_mocks/external'
import { fillCurrency, fillDate, openDocumentForm } from './_utils/receipt-form'
import { selectOption } from './_utils/select-option'
import { companyData, createUser, populateDatabase } from './orchestrator'

// Junta os trechos de texto do PDF, na ordem em que aparecem
const getText = (node: unknown): string => {
  if (typeof node === 'string') return node
  if (Array.isArray(node)) return node.map(getText).join('')
  if (!node || typeof node !== 'object') return ''
  const { text, stack, table, content } = node as Record<string, unknown>
  const body = (table as { body?: unknown } | undefined)?.body
  return [text, stack, body, content].map(getText).join('')
}

const getPdfText = () =>
  getText(pdfMock.createPdf.mock.calls.at(-1)?.[0]).replace(/\u00a0/g, ' ')

const submit = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'Gerar Recibo' }))

describe('Acordo amigável', () => {
  test('gera o acordo com o valor e a data informados', async () => {
    const user = await openDocumentForm('Acordo Amigável')
    await fillDate(user, 'Data', '28092024')
    await fillCurrency(user, 'Valor Recebido', '5000')
    await submit(user)
    await screen.findByText('Recibo salvo com sucesso!')

    const [{ type, title, data }] = getSeededCollection('receipts')
    expect(type).toBe('friendly-agreement')
    expect(title).toBe('Acordo Amigável')
    expect(data).toEqual({
      date: '2024-09-28',
      amount: 5000,
      items: [
        'férias',
        'terço de férias',
        'décimo terceiro salário',
        'saldo de salário'
      ]
    })
    const pdf = getPdfText()
    expect(pdf).toContain('Valor Recebido: R$ 5.000,00')
    expect(pdf).toContain('Data: 28/09/2024')
    expect(pdf).toContain('RG: ')
    expect(pdf).toContain(
      'Eu, Maria da Silva, declaro para os devidos fins que recebi a quantia de R$ 5.000,00 (cinco mil reais), referente ao pagamento amigável acordado com meu empregador, Mercado Bom Preço. Este valor compreende o acerto de férias, terço de férias, décimo terceiro salário e saldo de salário, conforme'
    )
  })

  test('inclui no texto somente os itens marcados', async () => {
    const user = await openDocumentForm('Acordo Amigável')
    await fillCurrency(user, 'Valor Recebido', '5000')
    await user.click(screen.getByRole('checkbox', { name: 'Férias' }))
    await user.click(screen.getByRole('checkbox', { name: 'Terço de Férias' }))
    // Remarcar um item não altera a ordem do texto
    await user.click(screen.getByRole('checkbox', { name: 'Férias' }))
    await user.click(screen.getByRole('checkbox', { name: 'Saldo de Salário' }))
    await submit(user)
    await screen.findByText('Recibo salvo com sucesso!')

    expect(getPdfText()).toContain(
      'compreende o acerto de férias e décimo terceiro salário, conforme'
    )
  })

  test('exige ao menos um item', async () => {
    const user = await openDocumentForm('Acordo Amigável')
    await fillCurrency(user, 'Valor Recebido', '5000')
    for (const checkbox of screen.getAllByRole('checkbox')) {
      await user.click(checkbox)
    }
    await submit(user)

    expect(
      await screen.findByText('Selecione ao menos um item do acordo')
    ).toBeInTheDocument()
    expect(pdfMock.createPdf).not.toHaveBeenCalled()
  })

  test('acordo antigo sem itens mantém o texto completo e omite o RG vazio', async () => {
    createUser()
    populateDatabase()
    seedCollection('receipts', [
      {
        id: 'agreement',
        employeeId: 'employee-joao',
        type: 'friendly-agreement',
        title: 'Acordo Amigável',
        company: companyData,
        employee: {
          name: 'João Souza',
          rg: '',
          cpf: '111.444.777-35'
        },
        data: { date: '2024-09-28', amount: 5000 }
      }
    ])
    const user = userEvent.setup()
    renderApp('/receipts')
    await user.click(await screen.findByRole('button', { name: 'Abrir PDF' }))

    const pdf = getPdfText()
    expect(pdf).toContain(
      'férias, terço de férias, décimo terceiro salário e saldo de salário, conforme'
    )
    expect(pdf).toContain('CPF: 111.444.777-35')
    expect(pdf).not.toContain('RG: ')
  })

  test('exige o valor recebido', async () => {
    const user = await openDocumentForm('Acordo Amigável')
    await submit(user)

    expect(
      await screen.findByText('Valor recebido deve ser maior que 0')
    ).toBeInTheDocument()
    expect(pdfMock.createPdf).not.toHaveBeenCalled()
  })
})

describe('Carta de recomendação', () => {
  test('gera a carta com o texto no tratamento escolhido', async () => {
    const user = await openDocumentForm('Carta de Recomendação')
    await selectOption(user, 'Tratamento', 'Sra.')
    await fillDate(user, 'Data de Admissão', '01022020')
    await fillDate(user, 'Data de Saída', '12082025')
    await submit(user)
    await screen.findByText('Recibo salvo com sucesso!')

    const [{ type, data }] = getSeededCollection('receipts')
    expect(type).toBe('recommendation-letter')
    expect(data).toEqual({
      date: '2020-02-01',
      endDate: '2025-08-12',
      treatment: 'Sra.'
    })
    const pdf = getPdfText()
    expect(pdf).not.toContain('Nome Fantasia')
    expect(pdf).toContain('Razão Social: Mercado Bom Preço')
    expect(pdf).toContain(
      'recomendar a Sra. Maria da Silva, que trabalhou na nossa empresa, Mercado Bom Preço, no período de 1º de fevereiro de 2020 a 12 de agosto de 2025.'
    )
    expect(pdf).toContain(
      'Maria demonstrou ser uma colaboradora dedicada e competente. Ela desempenhou'
    )
  })

  test('exige o tratamento e as datas', async () => {
    const user = await openDocumentForm('Carta de Recomendação')
    await submit(user)

    expect(
      await screen.findByText('Erro ao gerar o recibo')
    ).toBeInTheDocument()
    expect(pdfMock.createPdf).not.toHaveBeenCalled()
    expect(getSeededCollection('receipts')).toHaveLength(0)
  })

  test('mostra o nome fantasia e aparece no histórico sem valor', async () => {
    createUser()
    populateDatabase()
    seedCollection('receipts', [
      {
        id: 'letter',
        employeeId: 'employee-joao',
        type: 'recommendation-letter',
        title: 'Carta de Recomendação',
        company: { ...companyData, tradeName: 'Bom Preço' },
        employee: {
          name: 'João Souza',
          rg: '98.765.432-10',
          cpf: '111.444.777-35'
        },
        data: { date: '2020-02-10', endDate: '2025-08-12', treatment: 'Sr.' }
      }
    ])
    const user = userEvent.setup()
    renderApp('/receipts')
    const row = (await screen.findByText('Carta de Recomendação')).closest(
      'tr'
    )!
    expect(within(row).getByText('—')).toBeInTheDocument()
    await user.click(within(row).getByRole('button', { name: 'Abrir PDF' }))

    const pdf = getPdfText()
    expect(pdf).toContain('Nome Fantasia: Bom Preço')
    expect(pdf).toContain('recomendar o Sr. João Souza')
    expect(pdf).toContain('João demonstrou ser um colaborador dedicado')
  })
})
