export type TTreatment = 'Sr.' | 'Sra.'

export type TRecommendationLetter = {
  // Período trabalhado
  date: string
  endDate: string
  treatment: TTreatment
}
