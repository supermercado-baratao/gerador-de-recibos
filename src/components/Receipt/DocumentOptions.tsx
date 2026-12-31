import {
  Box,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  InputLabel
} from '@mui/material'

import { InputCurrency, InputDate, Select } from '@/components'
import * as GS from '@/styles'
import { agreementItems, type TAgreementItem, type TTreatment } from '@/types'
import { formatCurrencyToNumber } from '@/utils'

import { getEndDateError } from './date'
import * as S from './styles'
import type { TDocumentForm } from './use-document-form'

const treatmentItems: { name: string; value: TTreatment }[] = [
  { name: 'Sr.', value: 'Sr.' },
  { name: 'Sra.', value: 'Sra.' }
]

const agreementLabels: Record<TAgreementItem, string> = {
  férias: 'Férias',
  'terço de férias': 'Terço de Férias',
  'décimo terceiro salário': 'Décimo Terceiro Salário',
  'saldo de salário': 'Saldo de Salário'
}

export const FriendlyAgreement = ({
  agreement: { date, amount, items },
  updateAgreement
}: Pick<TDocumentForm, 'agreement' | 'updateAgreement'>) => (
  <FormControl fullWidth sx={S.Wrapper}>
    <InputDate
      label="Data"
      value={date}
      onChange={(value) =>
        updateAgreement({ date: value.format('YYYY-MM-DD') })
      }
    />
    <InputCurrency
      label="Valor Recebido"
      value={amount}
      onChange={(e) =>
        updateAgreement({ amount: formatCurrencyToNumber(e.target.value) })
      }
    />
    <Box component="fieldset" sx={GS.Fieldset}>
      <legend>Itens do acordo</legend>
      <FormGroup>
        {agreementItems.map((item) => (
          <FormControlLabel
            key={item}
            label={agreementLabels[item]}
            control={
              <Checkbox
                checked={items.includes(item)}
                onChange={(_, checked) =>
                  updateAgreement({
                    // Mantém a ordem original, usada no texto do PDF
                    items: agreementItems.filter((other) =>
                      other === item ? checked : items.includes(other)
                    )
                  })
                }
              />
            }
          />
        ))}
      </FormGroup>
    </Box>
  </FormControl>
)

export const RecommendationLetter = ({
  letter: { date, endDate, treatment },
  updateLetter
}: Pick<TDocumentForm, 'letter' | 'updateLetter'>) => {
  const endDateError =
    date && endDate ? getEndDateError(date, endDate) : undefined
  return (
    <Box>
      <FormControl fullWidth sx={{ mb: 2 }}>
        <InputLabel id="treatment-label">Tratamento</InputLabel>
        <Select
          labelId="treatment-label"
          label="Tratamento"
          items={treatmentItems}
          value={treatment}
          onChange={(e) =>
            updateLetter({ treatment: e.target.value as TTreatment })
          }
        />
      </FormControl>
      <Box component="fieldset" sx={GS.Fieldset}>
        <legend>Período trabalhado</legend>
        <InputDate
          label="Data de Admissão"
          value={date}
          onChange={(value) =>
            updateLetter({ date: value.format('YYYY-MM-DD') })
          }
        />
        <InputDate
          label="Data de Saída"
          value={endDate}
          onChange={(value) =>
            updateLetter({ endDate: value.format('YYYY-MM-DD') })
          }
          slotProps={{
            textField: { error: !!endDateError, helperText: endDateError }
          }}
        />
      </Box>
    </Box>
  )
}
