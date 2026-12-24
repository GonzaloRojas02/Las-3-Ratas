import { useState } from 'react'
import type { Expense } from '../types'
import { formatMoney } from '../utils/calculations'

export function ExpensesTab({
  expenses,
  members,
  onAdd,
  onUpdate,
  onRemove,
  onTogglePaid,
}: {
  expenses: Expense[]
  members: { id: string; name: string }[]
  onAdd: (expense: Omit<Expense, 'id'>) => void
  onUpdate: (id: string, changes: Partial<Expense>) => void
  onRemove: (id: string) => void
  onTogglePaid: (id: string) => void
}) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    description: '',
    amount: '',
    paidById: members[0]?.id ?? '',
  })
  const [newExpense, setNewExpense] = useState({
    description: '',
    amount: '',
    paidById: members[0]?.id ?? '',
  })

  const payerName = (id: string) => members.find((m) => m.id === id)?.name ?? '-'

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    const amount = parseFloat(newExpense.amount)
    if (!newExpense.description.trim() || isNaN(amount) || amount <= 0) return
    onAdd({
      description: newExpense.description.trim(),
      amount,
      paidById: newExpense.paidById,
      date: new Date().toISOString(),
      paid: false,
    })
    setNewExpense({ description: '', amount: '', paidById: members[0]?.id ?? '' })
  }

  const startEdit = (expense: Expense) => {
    setEditingId(expense.id)
    setForm({
      description: expense.description,
      amount: expense.amount.toString(),
      paidById: expense.paidById,
    })
  }

  const handleSave = () => {
    const amount = parseFloat(form.amount)
    if (editingId && form.description.trim() && !isNaN(amount) && amount > 0) {
      onUpdate(editingId, {
        description: form.description.trim(),
        amount,
        paidById: form.paidById,
      })
    }
    setEditingId(null)
    setForm({ description: '', amount: '', paidById: members[0]?.id ?? '' })
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h2 className="text-xl font-semibold text-white mb-2">Gastos compartidos</h2>
        <p className="text-sm text-slate-400">
          Registrá quién puso plata y cuánto; se divide entre todos los integrantes.
        </p>
      </div>

      <form onSubmit={handleAdd} className="space-y-4 max-w-md">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <input
            type="text"
            value={newExpense.description}
            onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
            placeholder="Descripción (ej. comida)"
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
          <input
            type="number"
            value={newExpense.amount}
            onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
            placeholder="0,00"
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
          <select
            value={newExpense.paidById}
            onChange={(e) => setNewExpense({ ...newExpense, paidById: e.target.value })}
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={!newExpense.description.trim() || isNaN(parseFloat(newExpense.amount)) || parseFloat(newExpense.amount) <= 0}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium transition"
          >
            Agregar gasto
          </button>
        </div>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse border border-slate-800 rounded-xl">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/50">
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-400">Descripción</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-400">Monto</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-400">Pagado por</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-400">Estado</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-400">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {expenses.map((expense) => {
              const editing = editingId === expense.id
              return (
                <tr key={expense.id} className="hover:bg-slate-900/30 transition">
                  {editing ? (
                    <td className="px-4 py-3">
                      <input
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        className="w-full px-2 py-1 rounded bg-slate-900 border border-emerald-500 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        autoFocus
                      />
                    </td>
                  ) : (
                    <td className="px-4 py-3 text-white font-medium">{expense.description}</td>
                  )}
                  <td className="px-4 py-3 text-white">
                    {editing ? (
                      <input
                        value={form.amount}
                        onChange={(e) => setForm({ ...form, amount: e.target.value })}
                        className="w-full px-2 py-1 rounded bg-slate-900 border border-emerald-500 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        type="number"
                      />
                    ) : (
                      formatMoney(expense.amount)
                    )}
                  </td>
                  <td className="px-4 py-3 text-white">
                    {editing ? (
                      <select
                        value={form.paidById}
                        onChange={(e) => setForm({ ...form, paidById: e.target.value })}
                        className="w-full px-2 py-1 rounded bg-slate-900 border border-emerald-500 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      >
                        {members.map((m) => (
                          <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                      </select>
                    ) : (
                      payerName(expense.paidById)
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => onTogglePaid(expense.id)}
                      className={`px-3 py-1.5 rounded text-xs font-medium transition ${
                        expense.paid
                          ? 'bg-emerald-900/50 border border-emerald-700 text-emerald-400'
                          : 'bg-slate-800 border border-slate-700 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      {expense.paid ? 'Pagada' : 'Pendiente'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    {editing ? (
                      <>
                        <button
                          onClick={handleSave}
                          className="mr-2 px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium"
                        >
                          Guardar
                        </button>
                        <button
                          onClick={() => {
                            setEditingId(null)
                            setForm({ description: '', amount: '', paidById: members[0]?.id ?? '' })
                          }}
                          className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                        >
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <div className="flex gap-1">
                        <button
                          onClick={() => startEdit(expense)}
                          className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => onRemove(expense.id)}
                          className="px-3 py-1.5 rounded bg-slate-800 hover:bg-red-900/50 text-red-400 hover:text-red-300 text-xs"
                        >
                          Borrar
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {expenses.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-slate-500">No hay gastos registrados todavía.</p>
        </div>
      )}
    </div>
  )
}
