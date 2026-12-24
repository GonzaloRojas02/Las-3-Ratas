import { useState } from 'react'
import type { Balance, Product, Expense } from '../types'
import { computeTransfers, formatMoney, computeBalances } from '../utils/calculations'

export function BalancesTab({
  members,
  products,
  expenses,
}: {
  members: { id: string; name: string }[]
  products: Product[]
  expenses: Expense[]
}) {
  const [copied, setCopied] = useState(false)

  const balances = computeBalances(members, products, expenses)
  const transfers = computeTransfers(balances)

  const totalPaid = balances.reduce((sum, b) => sum + b.totalPaid, 0)
  const totalConsumed = balances.reduce((sum, b) => sum + b.totalConsumed, 0)
  const netTotal = balances.reduce((sum, b) => sum + b.net, 0)

  const copyToClipboard = async () => {
    const summary = buildWhatsAppSummary()
    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = summary
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const buildWhatsAppSummary = (): string => {
    const lines: string[] = []
    lines.push('🧾 *Resumen de la juntada — Las 3 Ratas*')
    lines.push('')
    lines.push(`*Total pagado:* ${formatMoney(totalPaid)}`)
    lines.push(`*Total consumido:* ${formatMoney(totalConsumed)}`)
    lines.push(`*Saldo neto:* ${formatMoney(netTotal)}`)
    lines.push('')
    lines.push('*Saldos por persona:*')
    balances.forEach((b) => {
      const sign = b.net >= 0 ? '+' : ''
      lines.push(`• ${b.name}: ${sign}${formatMoney(b.net)}`)
    })
    if (transfers.length > 0) {
      lines.push('')
      lines.push('*Transferencias sugeridas:*')
      transfers.forEach((t) => {
        const from = members.find((m) => m.id === t.from)?.name ?? t.from
        const to = members.find((m) => m.id === t.to)?.name ?? t.to
        lines.push(`• ${from} → ${to}: ${formatMoney(t.amount)}`)
      })
    }
    return lines.join('\n')
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h2 className="text-xl font-semibold text-white mb-2">Saldos y balances</h2>
        <p className="text-sm text-slate-400">
          Quién le debe a quién, con el mínimo de transferencias posible.
        </p>
      </div>

      {/* Tarjetas resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total pagado"
          value={formatMoney(totalPaid)}
          accent="emerald"
        />
        <StatCard
          label="Total consumido"
          value={formatMoney(totalConsumed)}
          accent="amber"
        />
        <StatCard
          label="Saldo neto"
          value={netTotal >= 0 ? `+${formatMoney(netTotal)}` : formatMoney(netTotal)}
          accent={netTotal >= 0 ? 'emerald' : 'amber'}
        />
      </div>

      {/* Tabla de saldos */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse border border-slate-800 rounded-xl">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/50">
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-400">Integrante</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-400">Pagó</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-400">Consumió</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-400">Saldo neto</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-400">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {balances.map((b) => {
              const isCreditor = b.net > 0.01
              const isDebtor = b.net < -0.01
              return (
                <tr key={b.memberId} className="hover:bg-slate-900/30 transition">
                  <td className="px-4 py-3 text-white font-medium">{b.name}</td>
                  <td className="px-4 py-3 text-white">{formatMoney(b.totalPaid)}</td>
                  <td className="px-4 py-3 text-white">{formatMoney(b.totalConsumed)}</td>
                  <td className="px-4 py-3">
                    <span className={`font-medium ${isCreditor ? 'text-emerald-400' : isDebtor ? 'text-amber-400' : 'text-slate-400'}`}>
                      {b.net >= 0 ? '+' : ''}{formatMoney(b.net)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      isCreditor
                        ? 'bg-emerald-900/50 text-emerald-400 border border-emerald-700/50'
                        : isDebtor
                        ? 'bg-amber-900/50 text-amber-400 border border-amber-700/50'
                        : 'bg-slate-800 text-slate-500 border border-slate-700/50'
                    }`}>
                      {isCreditor ? 'Le deben' : isDebtor ? 'Debe' : 'Al día'}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Transferencias sugeridas (greedy) */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4">
        <h3 className="text-sm font-semibold text-white mb-3">
          🔁 Transferencias sugeridas (mínimo de movimientos)
        </h3>
        {transfers.length === 0 ? (
          <p className="text-slate-400 text-sm">No hay transferencias necesarias. Todo al día.</p>
        ) : (
          <div className="space-y-2">
            {transfers.map((t, i) => {
              const from = members.find((m) => m.id === t.from)?.name ?? t.from
              const to = members.find((m) => m.id === t.to)?.name ?? t.to
              return (
                <div key={i} className="flex items-center justify-between px-3 py-2 rounded bg-slate-800 border border-slate-700">
                  <span className="text-white">{from} → {to}</span>
                  <span className="text-emerald-400 font-semibold">{formatMoney(t.amount)}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Botón copiar resumen para WhatsApp */}
      <div className="flex flex-col sm:flex-row gap-3 justify-end">
        <button
          onClick={copyToClipboard}
          className="flex-1 sm:flex-none px-5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-medium flex items-center justify-center gap-2 transition"
        >
          {copied ? (
            <>
              <span className="text-emerald-400">✓</span> Copiado
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
              </svg>
              Copiar resumen para WhatsApp
            </>
          )}
        </button>
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string
  value: string
  accent: 'emerald' | 'amber'
}) {
  const isEmerald = accent === 'emerald'
  return (
    <div className="rounded-xl bg-slate-900/50 border border-slate-800 p-4">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</p>
      <p className={`text-lg font-bold ${isEmerald ? 'text-emerald-400' : 'text-amber-400'} mt-1`}>
        {value}
      </p>
    </div>
  )
}

export type { Balance }
