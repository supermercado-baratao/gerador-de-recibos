import { Box, FormControl, InputLabel, Typography } from '@mui/material'
import dayjs from 'dayjs'

import { InputCurrency, InputDate, Select } from '@/components'
import * as GS from '@/styles'
import { formatCurrencyToNumber } from '@/utils'

import {
  dayItems,
  isSunday,
  MAX_MONTHS,
  sundayRuleItems,
  type TSundayRule
} from './salary-batch'
import * as S from './styles'
import type { TSalaryBatch } from './use-salary-batch'

const getDateHint = (originalDate: string, date: string) => {
  const weekday = dayjs(date).format('dddd')
  return isSunday(originalDate) && date !== originalDate
    ? `${weekday} (dia ${dayjs(originalDate).date()} é domingo)`
    : weekday
}

export const SalaryBatch = ({
  startMonth,
  endMonth,
  day,
  sundayRule,
  salary,
  rows,
  setStartMonth,
  setEndMonth,
  handleDayChange,
  handleSundayRuleChange,
  handleSalaryChange,
  handleRowDateChange,
  handleRowSalaryChange
}: TSalaryBatch) => (
  <Box sx={S.Wrapper}>
    <Box sx={S.Columns}>
      <InputDate
        label="Mês inicial"
        views={['year', 'month']}
        openTo="month"
        format="MM/YYYY"
        value={startMonth}
        onChange={(date) => setStartMonth(date.format('YYYY-MM'))}
      />
      <InputDate
        label="Mês final"
        views={['year', 'month']}
        openTo="month"
        format="MM/YYYY"
        value={endMonth}
        onChange={(date) => setEndMonth(date.format('YYYY-MM'))}
      />
      <FormControl fullWidth sx={{ mb: 2 }}>
        <InputLabel id="batch-day-label">Dia do pagamento</InputLabel>
        <Select
          labelId="batch-day-label"
          label="Dia do pagamento"
          items={dayItems}
          value={day}
          onChange={(e) => handleDayChange(Number(e.target.value))}
        />
      </FormControl>
      <FormControl fullWidth sx={{ mb: 2 }}>
        <InputLabel id="batch-sunday-label">Se cair no domingo</InputLabel>
        <Select
          labelId="batch-sunday-label"
          label="Se cair no domingo"
          items={sundayRuleItems}
          value={sundayRule}
          onChange={(e) =>
            handleSundayRuleChange(e.target.value as TSundayRule)
          }
        />
      </FormControl>
    </Box>
    <InputCurrency
      label="Salário (alterar aplica a todos os meses)"
      value={salary}
      onChange={(e) =>
        handleSalaryChange(formatCurrencyToNumber(e.target.value))
      }
    />
    <Box component="fieldset" sx={GS.Fieldset}>
      <legend>Recibos ({rows.length})</legend>
      {rows.length === 0 && (
        <Typography color="error" sx={{ mb: 2 }}>
          O mês final deve ser igual ou posterior ao inicial, com no máximo{' '}
          {MAX_MONTHS} meses.
        </Typography>
      )}
      {rows.map(({ month, originalDate, date, salary }) => {
        const label = dayjs(`${month}-01`).format('MM/YYYY')
        return (
          <Box key={month} sx={S.Columns}>
            <InputDate
              label={`Data ${label}`}
              value={date}
              onChange={(value) =>
                handleRowDateChange(month, value.format('YYYY-MM-DD'))
              }
              slotProps={{
                textField: { helperText: getDateHint(originalDate, date) }
              }}
            />
            <InputCurrency
              label={`Salário ${label}`}
              value={salary}
              onChange={(e) =>
                handleRowSalaryChange(
                  month,
                  formatCurrencyToNumber(e.target.value)
                )
              }
            />
          </Box>
        )
      })}
    </Box>
  </Box>
)
