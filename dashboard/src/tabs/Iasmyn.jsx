import { useState } from 'react'
import { ColumnChart } from '../components/charts'
import { Card, Empty, Label, SectionTitle, Stat } from '../components/ui'
import { iasmynByWeek, totalIasmynLeads } from '../lib/analytics'
import { dateKey, formatShort, parseKey } from '../lib/date'
import { useStore } from '../lib/store'

const TIPOS = [
  { value: 'mencao', label: 'Menção do serviço' },
  { value: 'demo', label: 'Demo da IA' },
  { value: 'resultado', label: 'Resultado da cliente' },
  { value: 'outro', label: 'Outro' },
]

const tipoLabel = (v) => TIPOS.find((t) => t.value === v)?.label || v

function emptyForm(now) {
  return {
    data: dateKey(now),
    tipoPost: 'mencao',
    alcance: '',
    salvamentos: '',
    leadsRecebidos: '',
    obs: '',
  }
}

export default function Iasmyn({ now }) {
  const { state, addIasmyn, removeIasmyn } = useStore()
  const [form, setForm] = useState(() => emptyForm(now))
  const [error, setError] = useState('')

  const records = [...state.iasmyn].sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0))
  const total = totalIasmynLeads(state.iasmyn)
  const buckets = iasmynByWeek(state.iasmyn, 8, now)

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))

  const num = (v) => {
    const n = Number(v)
    return v === '' || Number.isNaN(n) ? null : Math.max(0, Math.floor(n))
  }

  function submit(e) {
    e.preventDefault()
    if (!form.data) {
      setError('Informe a data do post.')
      return
    }
    const leads = num(form.leadsRecebidos)
    if (leads === null) {
      setError('Informe quantos leads chegaram (0 é uma resposta válida).')
      return
    }
    addIasmyn({
      data: form.data,
      tipoPost: form.tipoPost,
      alcance: num(form.alcance),
      salvamentos: num(form.salvamentos),
      leadsRecebidos: leads,
      obs: form.obs.trim(),
    })
    setForm(emptyForm(now))
    setError('')
  }

  return (
    <div className="space-y-6">
      <SectionTitle caption="Motor 2. Quanto os posts da Ias performam e quantos leads chegam por causa dela.">
        Canal Iasmyn
      </SectionTitle>

      <p className="border-l-2 border-ink bg-surface px-4 py-3 text-sm">
        Meta desta aba: confirmar se o canal da Iasmyn traz leads qualificados — provavelmente sua
        fonte mais rápida de 1º cliente.
      </p>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card className="border-ink">
          <Label>Leads vindos da Ias · acumulado</Label>
          <div className="mt-4">
            <Stat
              value={total}
              label="leads recebidos"
              sub={`${state.iasmyn.length} registro(s) lançado(s)`}
            />
          </div>
        </Card>

        <Card>
          <Label>Leads por semana</Label>
          <div className="mt-4">
            <ColumnChart
              points={buckets.map((b) => ({ label: formatShort(b.monday), value: b.leads }))}
              ariaLabel="Leads vindos do canal da Iasmyn por semana"
            />
          </div>
        </Card>
      </div>

      <Card>
        <Label>Registrar post da Ias</Label>
        <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="ias-data">
              Data
            </label>
            <input
              id="ias-data"
              type="date"
              className="field mt-1"
              value={form.data}
              onChange={(e) => set({ data: e.target.value })}
            />
          </div>
          <div>
            <label className="label" htmlFor="ias-tipo">
              Tipo de post
            </label>
            <select
              id="ias-tipo"
              className="field mt-1"
              value={form.tipoPost}
              onChange={(e) => set({ tipoPost: e.target.value })}
            >
              {TIPOS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="ias-alcance">
              Alcance (opcional)
            </label>
            <input
              id="ias-alcance"
              type="number"
              min="0"
              inputMode="numeric"
              className="field mt-1"
              value={form.alcance}
              onChange={(e) => set({ alcance: e.target.value })}
            />
          </div>
          <div>
            <label className="label" htmlFor="ias-salv">
              Salvamentos / engajamento (opcional)
            </label>
            <input
              id="ias-salv"
              type="number"
              min="0"
              inputMode="numeric"
              className="field mt-1"
              value={form.salvamentos}
              onChange={(e) => set({ salvamentos: e.target.value })}
            />
          </div>
          <div>
            <label className="label" htmlFor="ias-leads">
              Leads recebidos
            </label>
            <input
              id="ias-leads"
              type="number"
              min="0"
              inputMode="numeric"
              className="field mt-1"
              value={form.leadsRecebidos}
              onChange={(e) => set({ leadsRecebidos: e.target.value })}
            />
            <p className="mt-1 text-xs text-ink-soft">
              Pessoas que chegaram ao seu direct/perfil por causa daquele post.
            </p>
          </div>
          <div>
            <label className="label" htmlFor="ias-obs">
              Observação
            </label>
            <textarea
              id="ias-obs"
              rows="3"
              className="field mt-1 resize-y"
              value={form.obs}
              onChange={(e) => set({ obs: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2 flex items-center gap-4">
            <button type="submit" className="btn-solid">
              Adicionar registro
            </button>
            {error ? <span className="text-sm text-ink-soft">{error}</span> : null}
          </div>
        </form>
      </Card>

      <Card>
        <Label>Registros</Label>
        {records.length === 0 ? (
          <div className="mt-4">
            <Empty>Nenhum registro ainda. O primeiro post da Ias entra aqui.</Empty>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-ink-soft">
                  <th className="py-2 pr-4 font-normal">Data</th>
                  <th className="py-2 pr-4 font-normal">Tipo</th>
                  <th className="py-2 pr-4 text-right font-normal">Alcance</th>
                  <th className="py-2 pr-4 text-right font-normal">Salv.</th>
                  <th className="py-2 pr-6 text-right font-normal">Leads</th>
                  <th className="py-2 pr-4 font-normal">Obs.</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id} className="border-b border-line last:border-0 align-top">
                    <td className="py-3 pr-4 tabular-nums whitespace-nowrap">
                      {formatShort(parseKey(r.data))}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">{tipoLabel(r.tipoPost)}</td>
                    <td className="py-3 pr-4 text-right tabular-nums text-ink-soft">
                      {r.alcance ?? '—'}
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums text-ink-soft">
                      {r.salvamentos ?? '—'}
                    </td>
                    <td className="py-3 pr-6 text-right tabular-nums">{r.leadsRecebidos}</td>
                    <td className="py-3 pr-4 text-ink-soft">{r.obs || '—'}</td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => removeIasmyn(r.id)}
                        className="text-xs text-ink-soft underline underline-offset-4 hover:text-ink"
                      >
                        remover
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
