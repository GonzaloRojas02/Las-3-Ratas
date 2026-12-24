import { useEffect, useState } from 'react'
import { loadGroup, saveGroup } from './lib/persistence'
import { MembersTab } from './components/MembersTab'
import { ExpensesTab } from './components/ExpensesTab'
import { ProductsTab } from './components/ProductsTab'
import { BalancesTab } from './components/BalancesTab'
import type { Group, Tab, User, Product, Expense } from './types'

const TABS: Tab[] = ['members', 'expenses', 'products', 'balances']
const INITIAL_NAME = 'Las 3 Ratas'

const emptyGroup = (): Group => ({
  id: crypto.randomUUID(),
  name: INITIAL_NAME,
  members: [],
  products: [],
  expenses: [],
  createdAt: new Date().toISOString(),
})

export function App() {
  const [group, setGroup] = useState<Group | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>('members')
  const [resetConfirm, setResetConfirm] = useState(false)

  useEffect(() => {
    const saved = loadGroup()
    if (saved) {
      setGroup(saved)
    } else {
      setGroup(emptyGroup())
    }
  }, [])

  useEffect(() => {
    if (group) saveGroup(group)
  }, [group])

  const members = group?.members ?? []
  const products = group?.products ?? []
  const expenses = group?.expenses ?? []

  const addMember = (name: string, alias?: string) => {
    setGroup((g: Group | null) => {
      if (!g) return g
      const newMember: User = { id: crypto.randomUUID(), name, alias }
      return { ...g, members: [...g.members, newMember] }
    })
  }

  const updateMember = (id: string, name: string, alias?: string) => {
    setGroup((g: Group | null) => {
      if (!g) return g
      return {
        ...g,
        members: g.members.map((m: User) => (m.id === id ? { ...m, name, alias } : m)),
      }
    })
  }

  const [showGroupsModal, setShowGroupsModal] = useState(false)
  const [savedGroups, setSavedGroups] = useState<{ name: string; members: { name: string; alias?: string }[] }[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('las3ratas_saved_groups') || '[]')
    } catch {
      return []
    }
  })
  const [newGroupName, setNewGroupName] = useState('')

  const saveCurrentGroupMembers = () => {
    const name = newGroupName.trim()
    if (!name || !group) return
    const entry = { name, members: group.members.map((m) => ({ name: m.name, alias: m.alias })) }
    const next = [...savedGroups, entry]
    setSavedGroups(next)
    localStorage.setItem('las3ratas_saved_groups', JSON.stringify(next))
    setNewGroupName('')
  }

  const loadSavedGroup = (entry: { name: string; members: { name: string; alias?: string }[] }) => {
    setGroup((g: Group | null) => {
      if (!g) return g
      const loaded = entry.members.map((m) => ({ id: crypto.randomUUID(), name: m.name, alias: m.alias }))
      return { ...g, members: loaded, expenses: [], products: [] }
    })
    setShowGroupsModal(false)
  }

  const deleteSavedGroup = (name: string) => {
    const next = savedGroups.filter((g) => g.name !== name)
    setSavedGroups(next)
    localStorage.setItem('las3ratas_saved_groups', JSON.stringify(next))
  }

  const removeMember = (id: string) => {
    setGroup((g: Group | null) => {
      if (!g) return g
      const remainingMembers = g.members.filter((m: User) => m.id !== id)
      const removedExpenseIds = new Set(
        g.expenses.filter((e: Expense) => e.paidById === id).map((e) => e.id),
      )
      return {
        ...g,
        members: remainingMembers,
        expenses: g.expenses.filter((e: Expense) => e.paidById !== id),
        products: g.products
          .filter((p: Product) => !removedExpenseIds.has(p.expenseId))
          .map((p: Product) => ({
            ...p,
            checkedMemberIds: p.checkedMemberIds.filter((cid) => cid !== id),
          })),
      }
    })
  }

  const addExpense = (expense: Omit<Expense, 'id'>) => {
    setGroup((g: Group | null) => {
      if (!g) return g
      const newExpense: Expense = { ...expense, id: crypto.randomUUID() }
      return { ...g, expenses: [...g.expenses, newExpense] }
    })
  }

  const updateExpense = (id: string, changes: Partial<Expense>) => {
    setGroup((g: Group | null) => {
      if (!g) return g
      return {
        ...g,
        expenses: g.expenses.map((e: Expense) => (e.id === id ? { ...e, ...changes } : e)),
      }
    })
  }

  const removeExpense = (id: string) => {
    setGroup((g: Group | null) => {
      if (!g) return g
      const linked = g.products.some((p: Product) => p.expenseId === id)
      if (linked) {
        if (
          !window.confirm(
            'Este gasto está vinculado a uno o más productos. Borrarlo eliminará esos productos también. ¿Continuar?'
          )
        ) {
          return g
        }
      }
      return {
        ...g,
        expenses: g.expenses.filter((e: Expense) => e.id !== id),
        products: g.products.filter((p: Product) => p.expenseId !== id),
      }
    })
  }

  const addProduct = (product: Omit<Product, 'id'>) => {
    setGroup((g: Group | null) => {
      if (!g) return g
      const newProduct: Product = { ...product, id: crypto.randomUUID() }
      return { ...g, products: [...g.products, newProduct] }
    })
  }

  const updateProduct = (id: string, changes: Partial<Product>) => {
    setGroup((g: Group | null) => {
      if (!g) return g
      return {
        ...g,
        products: g.products.map((p: Product) => (p.id === id ? { ...p, ...changes } : p)),
      }
    })
  }

  const removeProduct = (id: string) => {
    setGroup((g: Group | null) => {
      if (!g) return g
      return { ...g, products: g.products.filter((p: Product) => p.id !== id) }
    })
  }

  const resetGroup = () => {
    setGroup(emptyGroup())
    setResetConfirm(false)
  }

  const tabLabel: Record<Tab, string> = {
    members: 'Integrantes',
    expenses: 'Gastos',
    products: 'Productos',
    balances: 'Pagos',
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-10">
        <div className="flex items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-emerald-600 flex items-center justify-center text-white font-bold text-xs">
              3R
            </div>
            <span className="font-bold text-lg tracking-tight">Las 3 Ratas</span>
          </div>
          <div className="hidden sm:flex gap-1">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  activeTab === t
                    ? 'bg-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.25)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {tabLabel[t]}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowGroupsModal(true)}
              className="px-2 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm"
              title="Grupos guardados"
            >
              📋
            </button>
            <button
              onClick={() => setResetConfirm(true)}
              className="px-2 py-1.5 rounded bg-slate-800 hover:bg-red-900/50 text-red-400 hover:text-red-300 text-sm"
              title="Reiniciar juntada"
            >
              🗑️
            </button>
          </div>
        </div>
      </header>

      {/* Navegación móvil inferior o superior */}
      <div className="sm:hidden flex border-b border-slate-800 bg-slate-900/50 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`flex-1 py-3 px-2 text-xs font-medium text-center whitespace-nowrap transition ${
              activeTab === t
                ? 'bg-emerald-600/20 text-emerald-400 border-b-2 border-emerald-500'
                : 'text-slate-400'
            }`}
          >
            {tabLabel[t]}
          </button>
        ))}
      </div>

      <main className="max-w-4xl mx-auto py-6 px-4 sm:px-6">
        {activeTab === 'members' && (
          <MembersTab
            members={members}
            onAdd={addMember}
            onUpdate={updateMember}
            onRemove={removeMember}
          />
        )}
        {activeTab === 'expenses' && (
          <ExpensesTab
            expenses={expenses}
            members={members}
            onAdd={addExpense}
            onUpdate={updateExpense}
            onRemove={removeExpense}
          />
        )}
        {activeTab === 'products' && (
          <ProductsTab
            products={products}
            expenses={expenses}
            members={members}
            onAdd={addProduct}
            onUpdate={updateProduct}
            onRemove={removeProduct}
          />
        )}
        {activeTab === 'balances' && (
          <BalancesTab
            members={members}
            products={products}
            expenses={expenses}
          />
        )}
      </main>

      {showGroupsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white">Grupos guardados</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="Nombre del grupo"
                className="flex-1 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                onClick={saveCurrentGroupMembers}
                disabled={!newGroupName.trim()}
                className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-medium"
              >
                Guardar actuales
              </button>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {savedGroups.length === 0 && (
                <p className="text-slate-500 text-sm">No hay grupos guardados.</p>
              )}
              {savedGroups.map((g) => (
                <div key={g.name} className="flex items-center justify-between bg-slate-800 border border-slate-700 rounded-lg px-3 py-2">
                  <div>
                    <div className="text-white font-medium text-sm">{g.name}</div>
                    <div className="text-slate-400 text-xs">{g.members.length} integrantes</div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => loadSavedGroup(g)}
                      className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs"
                    >
                      Cargar
                    </button>
                    <button
                      onClick={() => deleteSavedGroup(g.name)}
                      className="px-2 py-1 rounded bg-slate-700 hover:bg-red-900/50 text-red-400 text-xs"
                    >
                      Borrar
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setShowGroupsModal(false)}
                className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {resetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">¿Reiniciar juntada?</h3>
            <p className="text-sm text-slate-400 mb-6">
              Se borrarán todos los integrantes, gastos y productos. Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setResetConfirm(false)}
                className="flex-1 px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                Cancelar
              </button>
              <button
                onClick={resetGroup}
                className="flex-1 px-4 py-2 rounded bg-red-600 hover:bg-red-500 text-white font-medium"
              >
                Sí, reiniciar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
