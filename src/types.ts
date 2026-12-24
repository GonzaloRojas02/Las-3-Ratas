// Tipos compartidos por toda la app de "Las 3 Ratas"

export interface User {
  id: string
  name: string
  alias?: string // alias opcional para transferencias/pagos
  color?: string // color de acento opcional para cada integrante
}

export interface Product {
  id: string
  expenseId: string // gasto del que hereda monto y quién pagó
  checkedMemberIds: string[] // integrantes que lo consumen (checkboxes)
}

export interface Expense {
  id: string
  description: string
  amount: number
  paidById: string // quién puso la plata
  date: string // ISO string
  paid: boolean // toggle "Pagada"
}

export interface Group {
  id: string
  name: string
  members: User[]
  products: Product[]
  expenses: Expense[]
  createdAt: string
}

export interface Balance {
  memberId: string
  name: string
  totalPaid: number // total pagado por esta persona (gastos + productos)
  totalConsumed: number // total consumido (participación en productos)
  net: number // totalPaid - totalConsumed (positivo = le deben, negativo = debe)
}

export interface Transfer {
  from: string
  to: string
  amount: number
}

export type Tab = 'members' | 'expenses' | 'products' | 'balances'

// Claves de localStorage
export const STORAGE_KEY = 'las3ratas-group'
