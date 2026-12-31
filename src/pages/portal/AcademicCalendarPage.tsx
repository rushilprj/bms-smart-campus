import { ActionForm, ActionFeedback, useActionFeedback } from '@/components/ActionForm'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Plus, Trash2 } from 'lucide-react'
import { getDashboardPath, useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'

type CalRow = Database['public']['Tables']['academic_calendar']['Row']

export function AcademicCalendarPage() {
  const { profile, user } = useAuth()
  const isHod = profile?.role === 'hod'

  const [entries, setEntries] = useState<CalRow[]>([])
  const [title, setTitle] = useState('')
  const [entryType, setEntryType] = useState<'Holiday' | 'College Activity'>('Holiday')
  const [entryDate, setEntryDate] = useState('')
  const [description, setDescription] = useState('')
  const { clear, report, feedback } = useActionFeedback()

  const loadCalendar = useCallback(async () => {
    const { data, error } = await supabase
      .from('academic_calendar')
      .select('*')
      .order('entry_date', { ascending: true })
    if (error) {
      report('list', error.message)
      return
    }
    setEntries(data ?? [])
  }, [])

  useEffect(() => {
    void loadCalendar()
  }, [loadCalendar])

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    if (!isHod || !title.trim() || !entryDate) return
    const { error } = await supabase.from('academic_calendar').insert({
      title: title.trim(),
      entry_type: entryType,
      entry_date: entryDate,
      description: description.trim() || null,
      created_by: user?.id ?? null,
    })
    if (error) {
      report('calendar', error.message)
      return
    }
    setTitle('')
    setEntryDate('')
    setDescription('')
    report('calendar', 'Calendar entry added.', true)
    void loadCalendar()
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from('academic_calendar').delete().eq('id', id)
    if (error) {
      report('list', error.message)
      return
    }
    report('list', 'Calendar entry deleted.', true)
    void loadCalendar()
  }

  return (
    <div className="portal-page">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <Link
            to={profile ? getDashboardPath(profile.role) : '/'}
            className="crumb inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-[#145A43] flex items-center gap-2 mt-1">
            <CalendarDays className="h-6 w-6" />
            Academic Calendar
          </h1>
          <p className="text-xs text-[#52635D]">
            Holidays disable daily attendance. Event notices sync here automatically.
          </p>
        </div>

        {isHod && (
          <ActionForm onClear={clear}
            onSubmit={handleAdd}
            className="flow-block space-y-3"
          >
            <h2 className="font-bold text-base text-[#145A43]">Add Holiday / College Activity</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <label className="field-caption"><span>Title *</span><input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Entry type</span><select
                value={entryType}
                onChange={(e) => setEntryType(e.target.value as 'Holiday' | 'College Activity')}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 bg-white"
              >
                <option value="Holiday">Holiday</option>
                <option value="College Activity">College Activity</option>
              </select></label>
              <label className="field-caption"><span>Date *</span><input
                type="date"
                aria-label="Date" required
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
            </div>
            <label className="field-caption"><span>Description (Optional)</span><input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm"
            /></label>
            <ActionFeedback {...feedback('calendar')} />
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add to Calendar
            </button>
          </ActionForm>
        )}

        <ActionFeedback {...feedback('list')} />
        <div className="flow-block divide-y divide-[#E5EAE7]">
          {entries.length === 0 ? (
            <div className="p-6 text-sm text-[#52635D]">No calendar entries yet.</div>
          ) : (
            entries.map((e) => (
              <div key={e.id} className="p-4 flex items-center justify-between gap-3 text-sm">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{e.title}</span>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                        e.entry_type === 'Holiday'
                          ? 'bg-red-50 text-red-800 border-red-200'
                          : 'bg-[#FAF9F5] text-[#083D30] border-[#C8A45D]/50'
                      }`}
                    >
                      {e.entry_type}
                    </span>
                  </div>
                  <p className="text-xs text-[#52635D] mt-0.5">
                    {new Date(e.entry_date).toLocaleDateString('en-IN', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                    {e.description ? ` · ${e.description}` : ''}
                  </p>
                </div>
                {isHod && !e.notice_id && (
                  <button
                    type="button"
                    onClick={() => void handleDelete(e.id)}
                    className="text-red-600 p-1.5 rounded-lg hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
