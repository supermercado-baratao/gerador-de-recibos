import { SxProps, Theme } from '@mui/material'

export const Wrapper: SxProps<Theme> = {
  '.InputCurrency': {
    mb: 2
  }
}

export const Columns: SxProps<Theme> = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
  columnGap: 2
}
