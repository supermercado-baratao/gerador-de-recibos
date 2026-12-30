import 'dayjs/locale/pt-br'

import dayjs from 'dayjs'
import extenso from 'extenso'

export const formatCurrency = (value: number) =>
  Intl.NumberFormat('pt-br', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)

export const formatCurrencyToNumber = (value: string) => {
  const result = Number(
    value.replace('R$', '').replace(/\./g, '').replace(',', '.')
  )
  return result
}

export const formatToExtensive = (value: number) => {
  const sentence = extenso(value.toFixed(2), { mode: 'currency' })
  return sentence.slice(0, 3) === 'mil' ? `um ${sentence}` : sentence
}

export const formatDate = (date: string) => {
  return dayjs(date).format('DD/MM/YYYY')
}

// Ex.: 10 de fevereiro de 2020
export const formatLongDate = (date: string) => {
  const value = dayjs(date).locale('pt-br')
  const day = value.date() === 1 ? '1º' : value.date()
  return `${day} de ${value.format('MMMM [de] YYYY')}`
}
