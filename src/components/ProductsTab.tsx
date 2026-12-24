import { useState } from 'react'
import type { Product } from '../types'
import { formatMoney } from '../utils/calculations'

export function ProductsTab({
  products,
  members,
  onAdd,
  onUpdate,
  onRemove,
}: {
  products: Product[]
  members: { id: string; name: string }[]
  onAdd: (product: Omit<Product, 'id'>) => void
  onUpdate: (id: string, changes: Partial<Product>) => void
  onRemove: (id: string) => void
}) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    payerId: members[0]?.id ?? '',
    checkedMemberIds: new Set<string>(),
  })
  const [editForm, setEditForm] = useState({
    name: '',
    price: '',
    payerId: '',
    checkedMemberIds: new Set<string>(),
  })

  const isChecked = (memberId: string, checked: Set<string>) => checked.has(memberId)
  const checkedCount = (checked: Set<string>) => checked.size
  const untitled = (checked: Set<string>) => checked.size === 0

  const toggleMember = (checked: Set<string>, memberId: string) => {
    const next = new Set(checked)
    if (next.has(memberId)) next.delete(memberId)
    else next.add(memberId)
    return next
  }

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    const price = parseFloat(newProduct.price)
    if (
      !newProduct.name.trim() ||
      isNaN(price) ||
      price <= 0 ||
      untitled(newProduct.checkedMemberIds)
    )
      return
    onAdd({
      name: newProduct.name.trim(),
      price,
      payerId: newProduct.payerId,
      checkedMemberIds: Array.from(newProduct.checkedMemberIds),
    })
    setNewProduct({
      name: '',
      price: '',
      payerId: members[0]?.id ?? '',
      checkedMemberIds: new Set(),
    })
  }

  const startEdit = (product: Product) => {
    setEditingId(product.id)
    setEditForm({
      name: product.name,
      price: product.price.toString(),
      payerId: product.payerId,
      checkedMemberIds: new Set(product.checkedMemberIds),
    })
  }

  const handleSave = () => {
    const price = parseFloat(editForm.price)
    if (
      editingId &&
      editForm.name.trim() &&
      !isNaN(price) &&
      price > 0 &&
      !untitled(editForm.checkedMemberIds)
    ) {
      onUpdate(editingId, {
        name: editForm.name.trim(),
        price,
        payerId: editForm.payerId,
        checkedMemberIds: Array.from(editForm.checkedMemberIds),
      })
    }
    setEditingId(null)
    setEditForm({ name: '', price: '', payerId: members[0]?.id ?? '', checkedMemberIds: new Set() })
  }

  const payerName = (id: string) => members.find((m) => m.id === id)?.name ?? '-'

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h2 className="text-xl font-semibold text-white mb-2">Productos de la juntada</h2>
        <p className="text-sm text-slate-400">
          Producto, precio, quién pagó y quiénes lo consumen. Se divide el precio entre los tildados.
        </p>
      </div>

      {/* Formulario de nuevo producto */}
      <form onSubmit={handleAdd} className="space-y-4 max-w-lg bg-slate-900/50 p-4 rounded-xl border border-slate-800">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <input
            type="text"
            value={newProduct.name}
            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
            placeholder="Producto (ej. cerveza)"
            className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
          <input
            type="number"
            value={newProduct.price}
            onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
            placeholder="0,00"
            className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
          <select
            value={newProduct.payerId}
            onChange={(e) => setNewProduct({ ...newProduct, payerId: e.target.value })}
            className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          <button
            type="submit"
            disabled={
              !newProduct.name.trim() ||
              isNaN(parseFloat(newProduct.price)) ||
              parseFloat(newProduct.price) <= 0 ||
              untitled(newProduct.checkedMemberIds)
            }
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium transition"
          >
            Agregar producto
          </button>
        </div>

        {/* Checkboxes de consumidores */}
        {members.length > 0 && (
          <fieldset className="border border-slate-700 rounded-lg p-3">
            <legend className="px-2 text-xs font-semibold text-slate-400 uppercase">
              Consumen (tildea a quiénes les corresponde)
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
              {members.map((m) => {
                const checked = isChecked(m.id, newProduct.checkedMemberIds)
                return (
                  <label key={m.id} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setNewProduct({
                          ...newProduct,
                          checkedMemberIds: toggleMember(newProduct.checkedMemberIds, m.id),
                        })
                      }
                      className="rounded bg-slate-900 border-slate-600 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className={`text-sm ${checked ? 'text-emerald-400 font-semibold' : 'text-slate-300'}`}>
                      {m.name}
                    </span>
                  </label>
                )
              })}
            </div>
            <div className="flex gap-2 mt-3">
              <button
                type="button"
                onClick={() =>
                  setNewProduct({
                    ...newProduct,
                    checkedMemberIds: new Set(members.map((m) => m.id)),
                  })
                }
                className="flex-1 px-2 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700"
              >
                Todos
              </button>
              <button
                type="button"
                onClick={() =>
                  setNewProduct({ ...newProduct, checkedMemberIds: new Set() })
                }
                className="flex-1 px-2 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700"
              >
                Ninguno
              </button>
            </div>
            <div className="mt-2 text-xs">
              {untitled(newProduct.checkedMemberIds) ? (
                <span className="text-amber-500">
                  ⚠ Aviso: sin consumidores tildados, el producto no se puede dividir.
                </span>
              ) : (
                <span className="text-emerald-500">
                  {checkedCount(newProduct.checkedMemberIds)} de {members.length} tildados
                </span>
              )}
            </div>
          </fieldset>
        )}
      </form>

      {/* Lista de productos */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse border border-slate-800 rounded-xl">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/50">
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-400">Producto</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-400">Precio</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-400">Pagó</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-400">Consumen</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-400">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {products.map((product) => {
              const editing = editingId === product.id
              const form = editing ? editForm : null
              const checkedIds = form ? form.checkedMemberIds : new Set(product.checkedMemberIds)
              const consumers = members.filter((m) => checkedIds.has(m.id))
              const perPerson =
                checkedIds.size > 0 ? product.price / checkedIds.size : 0

              return (
                <tr key={product.id} className="hover:bg-slate-900/30 transition">
                  <td className="px-4 py-3 text-white font-medium">
                    {editing ? (
                      <input
                        value={form!.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        className="w-full px-2 py-1 rounded bg-slate-900 border border-emerald-500 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        autoFocus
                      />
                    ) : (
                      product.name
                    )}
                  </td>
                  <td className="px-4 py-3 text-white">
                    {editing ? (
                      <input
                        value={form!.price}
                        onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                        className="w-full px-2 py-1 rounded bg-slate-900 border border-emerald-500 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        type="number"
                      />
                    ) : (
                      formatMoney(product.price)
                    )}
                  </td>
                  <td className="px-4 py-3 text-white">
                    {editing ? (
                      <select
                        value={form!.payerId}
                        onChange={(e) => setEditForm({ ...editForm, payerId: e.target.value })}
                        className="w-full px-2 py-1 rounded bg-slate-900 border border-emerald-500 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      >
                        {members.map((m) => (
                          <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                      </select>
                    ) : (
                      payerName(product.payerId)
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {editing ? (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
                        {members.map((m) => {
                          const checked = isChecked(m.id, form!.checkedMemberIds)
                          return (
                            <label key={m.id} className="flex items-center gap-1 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setEditForm({
                                    ...editForm,
                                    checkedMemberIds: toggleMember(form!.checkedMemberIds, m.id),
                                  })
                                }
                                className="rounded bg-slate-900 border-slate-600 text-emerald-600"
                              />
                              <span className="text-xs">{m.name[0]}</span>
                            </label>
                          )
                        })}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {consumers.map((m) => (
                          <span key={m.id} className="px-2 py-0.5 rounded bg-emerald-900/50 text-emerald-400 text-xs border border-emerald-700/50">
                            {m.name}
                          </span>
                        ))}
                        {consumers.length === 0 && (
                          <span className="text-amber-500 text-xs italic">sin tildar</span>
                        )}
                      </div>
                    )}
                    <div className="text-xs mt-1">
                      {checkedIds.size === 0 ? (
                        <span className="text-amber-500">⚠ sin tildar</span>
                      ) : (
                        <>
                          {checkedCount(checkedIds)} de {members.length} —{' '}
                          <span className="text-emerald-400">{formatMoney(perPerson)} c/u</span>
                        </>
                      )}
                    </div>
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
                            setEditForm({ name: '', price: '', payerId: members[0]?.id ?? '', checkedMemberIds: new Set() })
                          }}
                          className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                        >
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <div className="flex gap-1">
                        <button
                          onClick={() => startEdit(product)}
                          className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => onRemove(product.id)}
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

      {products.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-slate-500">No hay productos registrados todavía.</p>
        </div>
      )}
    </div>
  )
}
