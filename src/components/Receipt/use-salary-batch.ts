import dayjs from 'dayjs'
import { useState } from 'react'

import type { TSalary } from '@/types'

import {
  applySundayRule,
  getDateInMonth,
  getMonthsBetween,
  type TSundayRule
} from './salary-batch'

type TValuesByMonth<T> = Record<string, T | undefined>

export const useSalaryBatch = (salaries: TSalary[] | undefined) => {
  const [startMonth, setStartMonth] = useState(() => dayjs().format('YYYY-MM'))
  const [endMonth, setEndMonth] = useState(() => dayjs().format('YYYY-12'))
  const [day, setDay] = useState(10)
  const [sundayRule, setSundayRule] = useState<TSundayRule>('next')
  // null: usa o salário mínimo de cada mês
  const [commonSalary, setCommonSalary] = useState<number | null>(null)
  // Ajustes manuais feitos em um mês específico
  const [customDates, setCustomDates] = useState<TValuesByMonth<string>>({})
  const [customSalaries, setCustomSalaries] = useState<TValuesByMonth<number>>(
    {}
  )

  const getSalary = (month: string) =>
    commonSalary ??
    salaries?.find(({ yearMonth }) => yearMonth === month)?.salary ??
    0

  const rows = getMonthsBetween(startMonth, endMonth).map((month) => {
    const originalDate = getDateInMonth(month, day)
    return {
      month,
      originalDate,
      date: customDates[month] ?? applySundayRule(originalDate, sundayRule),
      salary: customSalaries[month] ?? getSalary(month)
    }
  })

  return {
    startMonth,
    endMonth,
    day,
    sundayRule,
    salary: getSalary(startMonth),
    rows,
    setStartMonth,
    setEndMonth,
    handleDayChange: (value: number) => {
      setDay(value)
      setCustomDates({})
    },
    handleSundayRuleChange: (value: TSundayRule) => {
      setSundayRule(value)
      setCustomDates({})
    },
    handleSalaryChange: (value: number) => {
      setCommonSalary(value)
      setCustomSalaries({})
    },
    handleRowDateChange: (month: string, date: string) =>
      setCustomDates((dates) => ({ ...dates, [month]: date })),
    handleRowSalaryChange: (month: string, salary: number) =>
      setCustomSalaries((values) => ({ ...values, [month]: salary }))
  }
}

export type TSalaryBatch = ReturnType<typeof useSalaryBatch>
