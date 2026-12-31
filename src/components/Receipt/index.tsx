import { FormControl, InputLabel, SelectChangeEvent } from '@mui/material'
import { FormEvent, useEffect, useState } from 'react'
import { ValidationError } from 'yup'

import { Loader, Select, StepLayout } from '@/components'
import type { TReceiptData, TReceiptType } from '@/models'
import { openReceiptsPdf } from '@/pdf'
import { useAlertStore, useAppStore } from '@/stores'
import type { TRecommendationLetter, TSalary } from '@/types'
import { formatDate, omitMetadata } from '@/utils'

import { FriendlyAgreement, RecommendationLetter } from './DocumentOptions'
import {
  ProportionalThirteenth,
  ProportionalVacation,
  SalaryOrThirteenth,
  Vacation
} from './Options'
import { SalaryBatch } from './SalaryBatch'
import {
  friendlyAgreementSchema,
  proportionalThirteenthSchema,
  proportionalVacationSchema,
  recommendationLetterSchema,
  salaryOrThirteenthSchema,
  vacationSchema
} from './schemas'
import { selectItems } from './select-items'
import { useDocumentForm } from './use-document-form'
import { useReceiptForm } from './use-receipt-form'
import { useSalaryBatch } from './use-salary-batch'

type TReceiptProps = {
  isLoading: boolean
  isError: boolean
  salaries: TSalary[] | undefined
  setStep: (step: number) => void
}

export const Receipt = ({
  isLoading,
  isError,
  salaries,
  setStep
}: TReceiptProps) => {
  const company = useAppStore((state) => state.company)
  const employee = useAppStore(
    (state) => state.employees.find(({ id }) => id === state.employeeId) ?? null
  )
  const createReceipt = useAppStore((state) => state.createReceipt)
  const createReceipts = useAppStore((state) => state.createReceipts)
  const { alert } = useAlertStore()

  const [option, setOption] = useState(0)
  const {
    date,
    endDate,
    period,
    salary,
    oneThird,
    netValue,
    proportionalValue,
    proportionalOneThird,
    proportionalVacationNetValue,
    isLocked,
    handleDateChange,
    handleEndDateChange,
    handlePeriodChange,
    handleSalaryChange,
    handleOneThirdChange,
    handleNetValueChange,
    handleProportionalValueChange,
    handleProportionalOneThirdChange,
    handleProportionalVacationNetValueChange,
    handleLockClick
  } = useReceiptForm(option, salaries)
  const salaryBatch = useSalaryBatch(salaries)
  const { agreement, letter, updateAgreement, updateLetter } = useDocumentForm()

  useEffect(() => {
    if (isError) {
      alert({
        severity: 'error',
        title: 'Ocorreu um erro ao carregar os dados'
      })
    }
  }, [isError, alert])

  const handleOptionChange = (e: SelectChangeEvent<unknown>) => {
    setOption(Number(e.target.value))
  }

  const components: {
    type: TReceiptType
    title: string
    schema: { validate: (data: TReceiptData) => Promise<unknown> }
    data: TReceiptData | TReceiptData[]
    component: React.ReactNode
  }[] = [
    {
      type: 'salary',
      schema: salaryOrThirteenthSchema,
      data: { salary, date },
      title: 'Recibo de Salário',
      component: (
        <SalaryOrThirteenth
          date={date}
          salary={salary}
          isLocked={isLocked}
          handleDateChange={handleDateChange}
          handleSalaryChange={handleSalaryChange}
          handleLockClick={handleLockClick}
        />
      )
    },
    {
      type: 'vacation',
      schema: vacationSchema,
      data: { date, endDate, period, salary, oneThird, netValue },
      title: 'Recibo de Férias',
      component: (
        <Vacation
          date={date}
          endDate={endDate}
          period={period}
          salary={salary}
          oneThird={oneThird}
          netValue={netValue}
          isLocked={isLocked}
          handleDateChange={handleDateChange}
          handleEndDateChange={handleEndDateChange}
          handlePeriodChange={handlePeriodChange}
          handleSalaryChange={handleSalaryChange}
          handleOneThirdChange={handleOneThirdChange}
          handleNetValueChange={handleNetValueChange}
          handleLockClick={handleLockClick}
        />
      )
    },
    {
      type: 'proportional-vacation',
      schema: proportionalVacationSchema,
      data: {
        date,
        endDate,
        period,
        salary,
        proportionalValue,
        proportionalOneThird,
        proportionalNetValue: proportionalVacationNetValue
      },
      title: 'Recibo de Férias Proporcionais',
      component: (
        <ProportionalVacation
          date={date}
          endDate={endDate}
          period={period}
          salary={salary}
          proportionalValue={proportionalValue}
          proportionalOneThird={proportionalOneThird}
          proportionalNetValue={proportionalVacationNetValue}
          isLocked={isLocked}
          handleDateChange={handleDateChange}
          handleEndDateChange={handleEndDateChange}
          handlePeriodChange={handlePeriodChange}
          handleSalaryChange={handleSalaryChange}
          handleProportionalValueChange={handleProportionalValueChange}
          handleProportionalOneThirdChange={handleProportionalOneThirdChange}
          handleProportionalNetValueChange={
            handleProportionalVacationNetValueChange
          }
          handleLockClick={handleLockClick}
        />
      )
    },
    {
      type: 'thirteenth-salary',
      schema: salaryOrThirteenthSchema,
      data: { salary, date },
      title: 'Recibo de Décimo Terceiro',
      component: (
        <SalaryOrThirteenth
          date={date}
          salary={salary}
          isLocked={isLocked}
          handleDateChange={handleDateChange}
          handleSalaryChange={handleSalaryChange}
          handleLockClick={handleLockClick}
        />
      )
    },
    {
      type: 'proportional-thirteenth',
      schema: proportionalThirteenthSchema,
      data: {
        date,
        endDate,
        period,
        salary,
        proportionalNetValue: proportionalValue
      },
      title: 'Recibo de Décimo Terceiro Proporcional',
      component: (
        <ProportionalThirteenth
          date={date}
          endDate={endDate}
          period={period}
          salary={salary}
          proportionalNetValue={proportionalValue}
          isLocked={isLocked}
          handleDateChange={handleDateChange}
          handleEndDateChange={handleEndDateChange}
          handlePeriodChange={handlePeriodChange}
          handleSalaryChange={handleSalaryChange}
          handleProportionalNetValueChange={handleProportionalValueChange}
          handleLockClick={handleLockClick}
        />
      )
    },
    {
      type: 'salary',
      schema: salaryOrThirteenthSchema,
      data: salaryBatch.rows.map(({ date, salary }) => ({ date, salary })),
      title: 'Recibo de Salário',
      component: <SalaryBatch {...salaryBatch} />
    },
    {
      type: 'friendly-agreement',
      schema: friendlyAgreementSchema,
      data: agreement,
      title: 'Acordo Amigável',
      component: (
        <FriendlyAgreement
          agreement={agreement}
          updateAgreement={updateAgreement}
        />
      )
    },
    {
      type: 'recommendation-letter',
      schema: recommendationLetterSchema,
      // O tratamento vazio é barrado pelo schema
      data: letter as TRecommendationLetter,
      title: 'Carta de Recomendação',
      component: (
        <RecommendationLetter letter={letter} updateLetter={updateLetter} />
      )
    }
  ]

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!company) {
      alert({
        severity: 'error',
        title: 'Dados da empresa não encontrados',
        description: 'Preencha e salve os dados da empresa na página Empresa'
      })
      return
    }
    if (!employee) {
      alert({
        severity: 'error',
        title: 'Nenhum funcionário selecionado',
        description: 'Selecione ou cadastre um funcionário'
      })
      return
    }
    const { type, title, schema, data } = components[option]
    const items = [data].flat()
    if (items.length === 0) {
      alert({
        severity: 'error',
        title: 'Erro ao gerar os recibos',
        description: 'Verifique o mês inicial e o mês final'
      })
      return
    }
    const validateItem = (item: TReceiptData) =>
      schema.validate(item).catch((error: ValidationError) => {
        if (items.length === 1) throw error
        throw new Error(`${formatDate(item.date)}: ${error.message}`)
      })
    Promise.all(items.map(validateItem))
      .then(() => {
        const receipts = items.map((item) => ({
          employeeId: employee.id,
          type,
          title,
          company: omitMetadata(company),
          employee: omitMetadata(employee),
          data: item
        }))
        if (receipts.length === 1) createReceipt(receipts[0])
        else createReceipts(receipts)
        // Abre o PDF de forma síncrona após o clique (sem aguardar o banco)
        // para que o navegador não bloqueie a nova janela.
        openReceiptsPdf(receipts)
      })
      .catch((error: Error) => {
        alert({
          severity: 'error',
          title: 'Erro ao gerar o recibo',
          description: error.message
        })
      })
  }

  return (
    <StepLayout activeStep={1} handleSubmit={handleSubmit} setStep={setStep}>
      <FormControl fullWidth>
        <InputLabel id="receipt-type-label">Tipo de recibo</InputLabel>
        <Select
          labelId="receipt-type-label"
          label="Tipo de recibo"
          items={selectItems}
          value={option}
          onChange={handleOptionChange}
          sx={{ mb: 2 }}
        />
      </FormControl>
      {components[option]?.component || null}
      <Loader open={isLoading} />
    </StepLayout>
  )
}
