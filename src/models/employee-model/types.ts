import { Timestamp } from 'firebase/firestore'

export type TEmployee = {
  id: string
  name: string
  // Vazio quando não informado
  rg: string
  cpf: string
  createdAt: Timestamp
  updatedAt: Timestamp
}
