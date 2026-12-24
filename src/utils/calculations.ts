import type { Balance, Expense, Product, Transfer } from '../types'

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

// Algoritmo greedy para minimizar transferencias entre quienes deben y quienes deben recibir.
export function computeTransfers(balances: Balance[]): Transfer[] {
  const creditors: { id: string; name: string; amount: number }[] = []
  const debtors: { id: string; name: string; amount: number }[] = []

  balances.forEach((b) => {
    if (b.net > 0.01) creditors.push({ id: b.memberId, name: b.name, amount: b.net })
    else if (b.net < -0.01) debtors.push({ id: b.memberId, name: b.name, amount: -b.net })
  })

  // Ordenar de mayor a menor para aplicar greedy eficiente
  creditors.sort((a, b) => b.amount - a.amount)
  debtors.sort((a, b) => b.amount - a.amount)

  const transfers: Transfer[] = []
  let ci = 0
  let di = 0

  while (ci < creditors.length && di < debtors.length) {
    const creditor = creditors[ci]
    const debtor = debtors[di]
    const amount = Math.min(creditor.amount, debtor.amount)

    transfers.push({
      from: debtor.id,
      to: creditor.id,
      amount,
    })

    creditor.amount -= amount
    debtor.amount -= amount

    if (creditor.amount <= 0.01) ci++
    if (debtor.amount <= 0.01) di++
  }

  return transfers
}

// Helpers para calcular saldos a partir de productos y gastos
export function computeBalances(
  members: { id: string; name: string }[],
  products: Product[],
  expenses: Expense[],
): Balance[] {
  const totalsPaid = new Map<string, number>()
  const totalsConsumed = new Map<string, number>()

  members.forEach((m) => {
    totalsPaid.set(m.id, 0)
    totalsConsumed.set(m.id, 0)
  })

  // Gastos: quien pagó suma al total pagado; se divide entre todos por defecto
  expenses.forEach((e) => {
    const paid = totalsPaid.get(e.paidById) ?? 0
    totalsPaid.set(e.paidById, paid + e.amount)

    const share = e.amount / members.length
    members.forEach((m) => {
      const c = totalsConsumed.get(m.id) ?? 0
      totalsConsumed.set(m.id, c + share)
    })
  })

  // Productos: precio se divide entre los tildados; el pagador suma al total pagado
  products.forEach((p) => {
    const paid = totalsPaid.get(p.payerId) ?? 0
    totalsPaid.set(p.payerId, paid + p.price)

    const share = p.checkedMemberIds.length > 0 ? p.price / p.checkedMemberIds.length : 0
    p.checkedMemberIds.forEach((memberId) => {
      const c = totalsConsumed.get(memberId) ?? 0
      totalsConsumed.set(memberId, c + share)
    })
  })

  return members.map((m) => {
    const totalPaid = totalsPaid.get(m.id) ?? 0
    const totalConsumed = totalsConsumed.get(m.id) ?? 0
    return {
      memberId: m.id,
      name: m.name,
      totalPaid,
      totalConsumed,
      net: totalPaid - totalConsumed,
    }
  })
}
