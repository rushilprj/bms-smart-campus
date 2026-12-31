import { ActionFeedback } from '@/components/ActionForm'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCheck, CheckCircle2, Loader2, Lock, RotateCcw } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'

type StudentRow = Database['public']['Tables']['students']['Row']
type CourseRow = Database['public']['Tables']['courses']['Row']
type AttStatus = Database['public']['Enums']['attendance_status']

function getTodayIST(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
}

const STATUS_BUTTONS: { code: AttStatus; label: string; activeCls: string }[] = [
  { code: 'P', label: 'P', activeCls: 'bg-[#145A43] text-white border-[#145A43]' },
  { code: 'A', label: 'A', activeCls: 'bg-red-600 text-white border-red-600' },
  { code: 'L', label: 'L', activeCls: 'bg-amber-500 text-white border-amber-500' },
  { code: 'HD', label: 'HD', activeCls: 'bg-orange-500 text-white border-orange-500' },
]

export function AttendanceMarkPage() {
  const { profile, semesterTeacherSemesters, user } = useAuth()
  const isHod = profile?.role === 'hod'
  const allowedSemesters = isHod ? [1, 2, 3, 4, 5, 6, 7, 8] : semesterTeacherSemesters

  const [courses, setCourses] = useState<CourseRow[]>([])
  const [courseId, setCourseId] = useState('')
  const [semester, setSemester] = useState<number>(() => allowedSemesters[0] ?? 1)
  const [date, setDate] = useState<string>(getTodayIST)

  const [students, setStudents] = useState<StudentRow[]>([])
  const [marks, setMarks] = useState<Record<string, AttStatus | undefined>>({})
  const [holidayTitle, setHolidayTitle] = useState<string | null>(null)
  const [isLocked, setIsLocked] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  useEffect(() => {
    supabase
      .from('courses')
      .select('*')
      .eq('is_active', true)
      .order('code')
      .then(({ data, error }) => {
        if (error) {
          setMsg(error.message)
          setLoading(false)
          return
        }
        const list = data ?? []
        setCourses(list)
        if (list.length > 0 && !courseId) setCourseId(list[0].id)
        else if (list.length === 0) setLoading(false)
      })
  }, [courseId])

  const loadAttendance = useCallback(async (preserveMsg = false) => {
    if (!courseId || !date) return
    setLoading(true)
    if (!preserveMsg) setMsg(null)

    const [studRes, attRes, holRes] = await Promise.all([
      supabase
        .from('students')
        .select('*')
        .eq('course_id', courseId)
        .eq('current_semester', semester)
        .eq('status', 'active')
        .order('roll_number')
        .order('full_name'),
      supabase
        .from('attendance_records')
        .select('*')
        .eq('course_id', courseId)
        .eq('semester_number', semester)
        .eq('attendance_date', date),
      supabase
        .from('academic_calendar')
        .select('title')
        .eq('entry_date', date)
        .eq('entry_type', 'Holiday')
        .maybeSingle(),
    ])

    if (studRes.error || attRes.error || holRes.error) {
      setMsg(
        studRes.error?.message ||
          attRes.error?.message ||
          holRes.error?.message ||
          'Failed to load attendance data.'
      )
      setLoading(false)
      return
    }

    const studList = studRes.data ?? []
    const attList = attRes.data ?? []

    const initialMarks: Record<string, AttStatus | undefined> = {}
    let locked = false
    const todayIst = getTodayIST()

    for (const r of attList) {
      initialMarks[r.student_id] = r.status
      if (r.is_locked || r.attendance_date < todayIst) {
        locked = true
      }
    }

    setStudents(studList)
    setMarks(initialMarks)
    setHolidayTitle(holRes.data?.title ?? null)
    setIsLocked(locked)
    setLoading(false)
  }, [courseId, semester, date])

  useEffect(() => {
    void loadAttendance()
  }, [loadAttendance])

  function handleMarkAllPresent() {
    const next: Record<string, AttStatus> = {}
    for (const s of students) next[s.id] = 'P'
    setMarks(next)
  }

  function handleResetAll() {
    setMarks({})
  }

  async function handleSubmit() {
    if (holidayTitle || isLocked) return
    const unmarked = students.filter((s) => !marks[s.id])
    if (unmarked.length > 0) {
      setMsg(`Please mark attendance for all students (${unmarked.length} remaining).`)
      return
    }

    setBusy(true)
    setMsg(null)

    const rows = students.map((s) => ({
      student_id: s.id,
      course_id: courseId,
      semester_number: semester,
      attendance_date: date,
      status: marks[s.id]!,
      marked_by: user?.id ?? null,
    }))

    const { error } = await supabase
      .from('attendance_records')
      .upsert(rows, { onConflict: 'student_id,attendance_date' })

    setBusy(false)
    if (error) {
      setMsg(error.message)
      return
    }

    setMsg('Attendance submitted successfully!')
    void loadAttendance(true)
  }

  if (allowedSemesters.length === 0) {
    return (
      <div className="portal-empty p-6 flex items-center justify-center">
        <div className="bg-white rounded-2xl border border-[#E5EAE7] p-6 max-w-md text-center space-y-3">
          <p className="font-bold text-[#145A43]">Semester Teacher Access Only</p>
          <p className="text-sm text-[#52635D]">
            Only Semester Teachers and HOD can mark daily attendance.
          </p>
          <Link to="/faculty" className="text-sm font-semibold text-[#145A43] hover:underline">
            Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="portal-page">
      <div className="max-w-4xl mx-auto space-y-5">
        <div>
          <Link
            to={isHod ? '/hod' : '/faculty'}
            className="crumb inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-[#145A43]">Daily Attendance (Once Per Day)</h1>
        </div>

        <div className="flow-block field-grid grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="field-caption"><span>Course</span><select
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.code}</option>
            ))}
          </select></label>
          <label className="field-caption"><span>Semester</span><select
            value={String(semester)}
            onChange={(e) => setSemester(Number(e.target.value))}
            className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white"
          >
            {allowedSemesters.map((s) => (
              <option key={s} value={String(s)}>Semester {s}</option>
            ))}
          </select></label>
          <label className="field-caption"><span>Attendance date</span><input
            type="date"
            value={date}
            max={getTodayIST()}
            onChange={(e) => setDate(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm"
          /></label>
        </div>

        {holidayTitle && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
            Holiday ({holidayTitle}) — Attendance marking is disabled for this date.
          </div>
        )}

        {isLocked && (
          <div className="rounded-xl bg-slate-100 border border-slate-300 px-4 py-3 text-sm text-slate-800 flex items-center gap-2">
            <Lock className="h-4 w-4" />
            Submitted attendance for previous dates is permanently locked.
          </div>
        )}

        {(loading || !students.length) && <ActionFeedback message={msg} />}

        {!holidayTitle && !isLocked && students.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleMarkAllPresent}
              className="min-h-[44px] px-4 rounded-xl bg-white border border-[#145A43] text-[#145A43] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <CheckCheck className="h-4 w-4" />
              Mark All Present
            </button>
            <button
              type="button"
              onClick={handleResetAll}
              className="min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Reset All
            </button>
          </div>
        )}

        {loading ? (
          <div className="flow-block quiet text-sm text-[#52635D]">
            Loading students...
          </div>
        ) : students.length === 0 ? (
          <div className="flow-block quiet text-sm text-[#52635D]">
            No active students in Semester {semester}.
          </div>
        ) : (
          <div className="space-y-2.5">
            {students.map((s) => (
              <div
                key={s.id}
                className="flow-block record-line flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div>
                  <p className="font-bold text-sm text-[#202B27]">{s.full_name}</p>
                  <p className="text-xs text-[#52635D]">
                    {s.roll_number ? `Roll ${s.roll_number} · ` : ''}
                    {s.student_id || s.application_id}
                  </p>
                </div>

                <div className="grid grid-cols-4 gap-2 sm:w-64">
                  {STATUS_BUTTONS.map((btn) => {
                    const active = marks[s.id] === btn.code
                    return (
                      <button
                        key={btn.code}
                        type="button"
                        disabled={Boolean(holidayTitle) || isLocked}
                        onClick={() => setMarks((prev) => ({ ...prev, [s.id]: btn.code }))}
                        className={`min-h-[44px] rounded-xl border text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 ${
                          active
                            ? btn.activeCls
                            : 'bg-[#F7F9F8] text-[#202B27] border-[#E5EAE7]'
                        }`}
                      >
                        {btn.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}

            <ActionFeedback message={msg} success={msg === "Attendance submitted successfully!"} />
            {!holidayTitle && !isLocked && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSubmit()}
                className="w-full min-h-[48px] rounded-xl bg-[#145A43] hover:bg-[#083D30] text-white font-semibold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle2 className="h-5 w-5" />}
                Submit Attendance
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
