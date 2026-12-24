import { useState } from 'react'
import type { User } from '../types'

export function MembersTab({
  members,
  onAdd,
  onUpdate,
  onRemove,
}: {
  members: User[]
  onAdd: (name: string, alias?: string) => void
  onUpdate: (id: string, name: string, alias?: string) => void
  onRemove: (id: string) => void
}) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editAlias, setEditAlias] = useState('')
  const [newName, setNewName] = useState('')
  const [newAlias, setNewAlias] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    const name = newName.trim()
    if (!name) return
    onAdd(name, newAlias.trim() || undefined)
    setNewName('')
    setNewAlias('')
  }

  const startEdit = (member: User) => {
    setEditingId(member.id)
    setEditName(member.name)
    setEditAlias(member.alias ?? '')
  }

  const handleSave = () => {
    const name = editName.trim()
    if (name && editingId) {
      onUpdate(editingId, name, editAlias.trim() || undefined)
    }
    setEditingId(null)
    setEditName('')
    setEditAlias('')
  }

  const copyAlias = async (id: string, alias: string) => {
    try {
      await navigator.clipboard.writeText(alias)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = alias
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1500)
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h2 className="text-xl font-semibold text-white mb-2">Integrantes</h2>
        <p className="text-sm text-slate-400">
          Agregá los amigos de la juntada para calcular quién le debe a quién.
        </p>
      </div>

      <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-2 w-full">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Nombre del integrante"
          className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          autoFocus
        />
        <input
          type="text"
          value={newAlias}
          onChange={(e) => setNewAlias(e.target.value)}
          placeholder="Alias (opcional)"
          className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        />
        <button
          type="submit"
          disabled={!newName.trim()}
          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium transition"
        >
          Agregar
        </button>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse border border-slate-800 rounded-xl">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/50">
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-400">Nombre</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-400">Alias</th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-slate-400">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {members.map((member) => (
              <tr key={member.id} className="hover:bg-slate-900/30 transition">
                {editingId === member.id ? (
                  <>
                    <td className="px-4 py-3">
                      <input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-2 py-1 rounded bg-slate-900 border border-emerald-500 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        autoFocus
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        value={editAlias}
                        onChange={(e) => setEditAlias(e.target.value)}
                        placeholder="Alias (opcional)"
                        className="w-full px-2 py-1 rounded bg-slate-900 border border-emerald-500 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={handleSave}
                        className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium"
                      >
                        Guardar
                      </button>
                      <button
                        onClick={() => {
                          setEditingId(null)
                          setEditName(member.name)
                          setEditAlias(member.alias ?? '')
                        }}
                        className="ml-2 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                      >
                        Cancelar
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-3 text-white font-medium">{member.name}</td>
                    <td className="px-4 py-3 text-white">
                      {member.alias ? (
                        <span className="flex items-center gap-2">
                          <span className="text-emerald-400">{member.alias}</span>
                          <button
                            onClick={() => copyAlias(member.id, member.alias!)}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                          >
                            {copiedId === member.id ? '¡Copiado!' : 'Copiar'}
                          </button>
                        </span>
                      ) : (
                        <span className="text-slate-500 italic">sin alias</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => startEdit(member)}
                        className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => onRemove(member.id)}
                        className="ml-2 px-3 py-1.5 rounded bg-slate-800 hover:bg-red-900/50 text-red-400 hover:text-red-300 text-xs"
                      >
                        Borrar
                      </button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {members.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-slate-500">No hay integrantes todavía.</p>
        </div>
      )}
    </div>
  )
}
