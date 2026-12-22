import dayjs from 'dayjs'

export type TSundayRule = 'next' | 'previous' | 'keep'

export const MAX_MONTHS = 24

export const sundayRuleItems: { name: string; value: TSundayRule }[] = [
  { name: 'Passar para segunda-feira', value: 'next' },
  { name: 'Antecipar para sábado', value: 'previous' },
  { name: 'Manter no domingo', value: 'keep' }
]

export const dayItems = Array.from({ length: 31 }, (_, index) => ({
  name: String(index + 1),
  value: index + 1
}))

export const isSunday = (date: string) => dayjs(date).day() === 0

// Retorna uma lista vazia quando o intervalo é inválido ou longo demais (ex.:
// enquanto o ano ainda está sendo digitado).
export const getMonthsBetween = (startMonth: string, endMonth: string) => {
  const start = dayjs(`${startMonth}-01`)
  const length = dayjs(`${endMonth}-01`).diff(start, 'month') + 1
  if (!(length >= 1 && length <= MAX_MONTHS)) return []
  return Array.from({ length }, (_, index) =>
    start.add(index, 'month').format('YYYY-MM')
  )
}

// Em meses mais curtos (ex.: dia 31 em junho), usa o último dia do mês.
export const getDateInMonth = (month: string, day: number) => {
  const firstDay = dayjs(`${month}-01`)
  return firstDay
    .date(Math.min(day, firstDay.daysInMonth()))
    .format('YYYY-MM-DD')
}

export const applySundayRule = (date: string, rule: TSundayRule) => {
  if (rule === 'keep' || !isSunday(date)) return date
  return dayjs(date)
    .add(rule === 'next' ? 1 : -1, 'day')
    .format('YYYY-MM-DD')
}
