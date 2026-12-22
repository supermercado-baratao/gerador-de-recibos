import { Dayjs } from 'dayjs'
import { ChangeEvent, useState } from 'react'

import type { TSalary } from '@/types'
import { formatCurrencyToNumber } from '@/utils'

import {
  currentDate,
  getEndDate,
  getNumberOfMonths,
  getPeriod,
  getYearMonth
} from './date'
import {
  getNetValue,
  getOneThird,
  getProportionalNetValue,
  getProportionalOneThird
} from './receipt'

type TEditedValues = {
  oneThird?: number
  netValue?: number
  proportionalValue?: number
  proportionalOneThird?: number
}

type TForm = {
  date: string
  // null: acompanha a data inicial
  endDate: string | null
  // null: calculado a partir das datas
  period: string | null
  // Valores digitados. Valem somente para o salário com que foram informados;
  // se ele mudar, voltam a ser calculados.
  edited: { salary: number; values: TEditedValues } | null
}

const initialForm: TForm = {
  date: currentDate,
  endDate: null,
  period: null,
  edited: null
}

// `option` identifica o tipo de recibo: cada um tem as próprias datas e
// valores digitados. O salário é compartilhado entre eles.
export const useReceiptForm = (
  option: number,
  salaries: TSalary[] | undefined
) => {
  const [forms, setForms] = useState<Record<number, TForm | undefined>>({})
  // null: usa o salário mínimo do mês da data inicial
  const [customSalary, setCustomSalary] = useState<number | null>(null)
  const [isLocked, setIsLocked] = useState(false)

  const form = forms[option] ?? initialForm
  const { date } = form
  const endDate = form.endDate ?? getEndDate(date)
  const months = getNumberOfMonths(date, endDate)

  const yearMonth = getYearMonth(date)
  const salary =
    customSalary ??
    salaries?.find(({ yearMonth: ym }) => ym === yearMonth)?.salary ??
    0

  const values = form.edited?.salary === salary ? form.edited.values : {}
  const oneThird = values.oneThird ?? getOneThird(salary)
  const netValue = values.netValue ?? getNetValue({ salary, oneThird, months })
  const proportionalValue =
    values.proportionalValue ?? getProportionalNetValue({ salary, months })
  const proportionalOneThird =
    values.proportionalOneThird ?? getProportionalOneThird(salary, months)

  const updateForm = (changes: Partial<TForm>) =>
    setForms((forms) => ({
      ...forms,
      [option]: { ...(forms[option] ?? initialForm), ...changes }
    }))

  const editValues = (changes: TEditedValues) =>
    updateForm({ edited: { salary, values: { ...values, ...changes } } })

  return {
    date,
    endDate,
    period: form.period ?? getPeriod(date, endDate),
    salary,
    oneThird,
    netValue,
    proportionalValue,
    proportionalOneThird,
    proportionalVacationNetValue: proportionalValue + proportionalOneThird,
    isLocked,
    handleDateChange: (e: Dayjs) =>
      updateForm({ date: e.format('YYYY-MM-DD'), period: null, edited: null }),
    handleEndDateChange: (e: Dayjs) =>
      updateForm({
        endDate: e.format('YYYY-MM-DD'),
        period: null,
        edited: null
      }),
    handlePeriodChange: (e: ChangeEvent<HTMLInputElement>) =>
      updateForm({ period: e.target.value }),
    handleSalaryChange: (e: ChangeEvent<HTMLInputElement>) =>
      setCustomSalary(formatCurrencyToNumber(e.target.value)),
    handleOneThirdChange: (e: ChangeEvent<HTMLInputElement>) =>
      editValues({
        oneThird: formatCurrencyToNumber(e.target.value),
        netValue: undefined
      }),
    handleNetValueChange: (e: ChangeEvent<HTMLInputElement>) =>
      editValues({ netValue: formatCurrencyToNumber(e.target.value) }),
    handleProportionalValueChange: (e: ChangeEvent<HTMLInputElement>) =>
      editValues({ proportionalValue: formatCurrencyToNumber(e.target.value) }),
    handleProportionalOneThirdChange: (e: ChangeEvent<HTMLInputElement>) =>
      editValues({
        proportionalOneThird: formatCurrencyToNumber(e.target.value)
      }),
    handleProportionalVacationNetValueChange: (
      e: ChangeEvent<HTMLInputElement>
    ) =>
      editValues({
        proportionalValue:
          formatCurrencyToNumber(e.target.value) - proportionalOneThird,
        proportionalOneThird
      }),
    // Travar mantém o salário atual; destravar volta ao salário mínimo do mês
    handleLockClick: () => {
      setCustomSalary(isLocked ? null : salary)
      setIsLocked(!isLocked)
    }
  }
}
