import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Calendar, List } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'

type AttRow = Database['public']['Tables']['attendance_records']['Row']
type CalRow = Database['public']['Tables']['academic_calendar']['Row']

const STATUS_DISPLAY: Record<AttRow['status'], { label: string; cls: string }> = {
  P: { label: '🟢 Present', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  A: { label: '🔴 Absent', cls: 'bg-red-50 text-red-800 border-red-200' },
  L: { label: '🟡 Leave', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  HD: { label: '🟠 Half Day', cls: 'bg-orange-50 text-orange-800 border-orange-200' },
}

export function StudentAttendancePage() {
  const { student } = useAuth()
  const [view, setView] = useState<'list' | 'calendar'>('list')
  const [month, setMonth] = useState(() =>
    new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }).slice(0, 7)
  )
  const [records, setRecords] = useState<AttRow[]>([])
  const [holidays, setHolidays] = useState<CalRow[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!student) return
    setLoading(true)
    setErrorMsg(null)
    const startDate = `${month}-01`
    const [y, m] = month.split('-').map(Number)
    const lastDay = new Date(y, m, 0).getDate()
    const endDate = `${month}-${String(lastDay).padStart(2, '0')}`

    Promise.all([
      supabase
        .from('attendance_records')
        .select('*')
        .eq('student_id', student.id)
        .gte('attendance_date', startDate)
        .lte('attendance_date', endDate)
        .order('attendance_date', { ascending: false }),
      supabase
        .from('academic_calendar')
        .select('*')
        .eq('entry_type', 'Holiday')
        .gte('entry_date', startDate)
        .lte('entry_date', endDate),
    ]).then(([aRes, hRes]) => {
      if (aRes.error || hRes.error) {
        setErrorMsg(aRes.error?.message || hRes.error?.message || 'Failed to load attendance.')
      }
      setRecords(aRes.data ?? [])
      setHolidays(hRes.data ?? [])
      setLoading(false)
    })
  }, [student, month])

  const [yr, mo] = month.split('-').map(Number)
  const daysInMonth = new Date(yr, mo, 0).getDate()
  const firstWeekday = new Date(yr, mo - 1, 1).getDay()

  return (
    <div className="portal-page">
      <div className="max-w-4xl mx-auto space-y-5">
        <Link
          to="/student"
          className="crumb inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Dashboard
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-[#145A43]">My Attendance</h1>
          <div className="flex items-center gap-2">
            <label className="field-caption"><span>Month</span><input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] bg-white px-3 text-sm"
            /></label>
            <button
              type="button"
              onClick={() => setView('list')}
              className={`min-h-[44px] px-3.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                view === 'list' ? 'bg-[#145A43] text-white' : 'bg-white border border-[#E5EAE7]'
              }`}
            >
              <List className="h-4 w-4" />
              List
            </button>
            <button
              type="button"
              onClick={() => setView('calendar')}
              className={`min-h-[44px] px-3.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                view === 'calendar' ? 'bg-[#145A43] text-white' : 'bg-white border border-[#E5EAE7]'
              }`}
            >
              <Calendar className="h-4 w-4" />
              Calendar
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="flow-block quiet text-sm text-[#52635D]">
            Loading attendance...
          </div>
        ) : view === 'list' ? (
          records.length === 0 ? (
            <div className="flow-block quiet text-sm text-[#52635D]">
              No attendance records for this month.
            </div>
          ) : (
            <div className="flow-block divide-y divide-[#E5EAE7]">
              {records.map((r) => {
                const badge = STATUS_DISPLAY[r.status]
                return (
                  <div
                    key={r.id}
                    className="p-4 flex items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold">
                        {new Date(r.attendance_date).toLocaleDateString('en-IN', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>
                )
              })}
            </div>
          )
        ) : (
          <div className="flow-block space-y-4">
            <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-[#52635D]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: firstWeekday }).map((_, idx) => (
                <div key={`empty-${idx}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1
                const iso = `${month}-${String(dayNum).padStart(2, '0')}`
                const rec = records.find((r) => r.attendance_date === iso)
                const hol = holidays.find((h) => h.entry_date === iso)
                let cellCls = 'bg-[#F7F9F8] border-[#E5EAE7] text-[#202B27]'
                let tag = ''
                if (hol) {
                  cellCls = 'bg-slate-100 border-slate-300 text-slate-600'
                  tag = 'Holiday'
                } else if (rec?.status === 'P') {
                  cellCls = 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  tag = 'P'
                } else if (rec?.status === 'A') {
                  cellCls = 'bg-red-50 border-red-200 text-red-800'
                  tag = 'A'
                } else if (rec?.status === 'L') {
                  cellCls = 'bg-amber-50 border-amber-200 text-amber-800'
                  tag = 'L'
                } else if (rec?.status === 'HD') {
                  cellCls = 'bg-orange-50 border-orange-200 text-orange-800'
                  tag = 'HD'
                }
                return (
                  <div
                    key={iso}
                    className={`rounded-xl border p-2 min-h-[54px] flex flex-col items-center justify-center text-xs ${cellCls}`}
                  >
                    <span className="font-bold">{dayNum}</span>
                    {tag && <span className="text-[10px] font-semibold mt-0.5">{tag}</span>}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
