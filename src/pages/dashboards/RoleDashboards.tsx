import { studentPages } from '@/lib/studentPages'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bell, BookOpen,
  Calendar,
  CalendarCheck,
  Clock,
  FileText,
  GraduationCap,
} from 'lucide-react'
import { DashboardLayout } from '@/components/dashboards/DashboardLayout'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'

type NoticeRow = Database['public']['Tables']['notices']['Row']
type CalRow = Database['public']['Tables']['academic_calendar']['Row']
type LeaveRow = Database['public']['Tables']['leave_applications']['Row']
type AttStatus = Database['public']['Enums']['attendance_status']
type StudentSummary = Pick<Database['public']['Tables']['students']['Row'], 'status' | 'current_semester'>

interface TodayLecture {
  id: string
  semester_number: number
  start_time: string
  end_time: string
  lecture_type: 'Theory' | 'Practical'
  subjects: { name: string } | null
  faculty: { full_name: string | null } | null
}

function getTodayDayOfWeek(): number {
  return new Date(getTodayIST()+'T00:00:00Z').getUTCDay()
}

function getTodayIST(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
}

export function HodDashboard() {
  const [loadState,setLoadState] = useState('loading')
  const [stats, setStats] = useState({
    activeStudents: 0,
    activeFaculty: 0,
    pendingStudents: 0,
    pendingFacultyLeaves: 0,
  })
  const [semCounts, setSemCounts] = useState<Record<number, number>>({})
  const [todayLectures, setTodayLectures] = useState<TodayLecture[]>([])
  const [notices, setNotices] = useState<NoticeRow[]>([])
  const [calendar, setCalendar] = useState<CalRow[]>([])

  useEffect(() => {
    const todayDow = getTodayDayOfWeek()
    const todayIso = getTodayIST()

    Promise.all([
      studentPages<StudentSummary>((from, to) => supabase.from('students').select('status, current_semester', { count: 'exact' }).order('id').range(from, to)),
      supabase.from('faculty').select('id', { count: 'exact', head: true }).eq('status', 'active'),
      supabase
        .from('leave_applications')
        .select('id', { count: 'exact', head: true })
        .eq('applicant_role', 'faculty')
        .eq('status', 'pending'),
      supabase
        .from('timetable_entries')
        .select('id, semester_number, start_time, end_time, lecture_type, subjects(name), faculty(full_name)')
        .eq('is_draft', false)
        .eq('day_of_week', todayDow)
        .order('start_time')
        .limit(6),
      supabase.from('notices').select('*').order('created_at', { ascending: false }).limit(4),
      supabase
        .from('academic_calendar')
        .select('*')
        .gte('entry_date', todayIso)
        .order('entry_date')
        .limit(4),
    ]).then(([sRes, fRes, lRes, tRes, nRes, cRes]) => {
      if ([sRes,fRes,lRes,tRes,nRes,cRes].some(r=>r.error)){setLoadState('error');return}
      setLoadState('ready')
      const sList = sRes.data ?? []
      const active = sList.filter((s) => s.status === 'active')
      const pending = sList.filter((s) => s.status === 'pending')
      const counts: Record<number, number> = {}
      for (const s of active) {
        counts[s.current_semester] = (counts[s.current_semester] || 0) + 1
      }
      setSemCounts(counts)
      setStats({
        activeStudents: active.length,
        activeFaculty: fRes.count ?? 0,
        pendingStudents: pending.length,
        pendingFacultyLeaves: lRes.count ?? 0,
      })
      setTodayLectures((tRes.data as unknown as TodayLecture[]) ?? [])
      setNotices(nRes.data ?? [])
      setCalendar(cRes.data ?? [])
    }).catch(()=>setLoadState("error"))
  }, [])

  if(loadState!=='ready') return <DashboardLayout><p role="status">{loadState==='error'?<>Dashboard unavailable. <button className="underline" onClick={()=>window.location.reload()}>Retry</button></>:'Loading your dashboard…'}</p></DashboardLayout>
  return (
    <DashboardLayout>
      {/* 1. Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Active Students" value={stats.activeStudents} to="/hod/students" />
        <StatCard label="Active Faculty" value={stats.activeFaculty} to="/hod/faculty" />
        <StatCard
          label="Pending Registrations"
          value={stats.pendingStudents}
          accent="text-amber-700"
          to="/hod/students?status=pending"
        />
        <StatCard
          label="Pending Faculty Leaves"
          value={stats.pendingFacultyLeaves}
          accent="text-orange-700"
          to="/leave"
        />
      </div>

      {/* 2. Semester-wise Student Count (1 to 8) */}
      <section className="bg-white rounded-2xl border border-[#E5EAE7] p-5 space-y-3 shadow-sm">
        <h2 className="font-bold text-base text-[#145A43]">Semester-wise Active Students</h2>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
            <div
              key={sem}
              className="b-sem rounded-xl bg-[#F7F9F8] border border-[#E5EAE7] text-center"
            >
              <p className="text-[11px] text-[#52635D] font-medium">Sem {sem}</p>
              <p className="text-lg font-bold text-[#145A43]">{semCounts[sem] || 0}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Today's Timetable & Calendar / Notices */}
      <div className="b-panels">
        <TodayTimetableCard lectures={todayLectures} showSemester linkTo="/timetable/manage" />
        <CalendarAndNoticesCard calendar={calendar} notices={notices} />
      </div>
    </DashboardLayout>
  )
}

export function FacultyDashboard() {
  const { faculty, isSemesterTeacher, semesterTeacherSemesters } = useAuth()
  const [todayLectures, setTodayLectures] = useState<TodayLecture[]>([])
  const [assignedSubjects, setAssignedSubjects] = useState<
    { semester_number: number; subjects: { name: string } | null }[]
  >([])
  const [pendingStudentLeaves, setPendingStudentLeaves] = useState(0)
  const [myLeaves, setMyLeaves] = useState<LeaveRow[]>([])
  const [notices, setNotices] = useState<NoticeRow[]>([])
  const [calendar, setCalendar] = useState<CalRow[]>([])
  const [queryError, setQueryError] = useState<string | null>(null)

  useEffect(() => {
    if (!faculty) return
    const todayDow = getTodayDayOfWeek()
    const todayIso = getTodayIST()
    setQueryError(null)

    Promise.all([
      supabase
        .from('timetable_entries')
        .select('id, semester_number, start_time, end_time, lecture_type, subjects(name), faculty(full_name)')
        .eq('is_draft', false)
        .eq('faculty_id', faculty.id)
        .eq('day_of_week', todayDow)
        .order('start_time'),
      supabase
        .from('faculty_subject_assignments')
        .select('semester_number, subjects(name)')
        .eq('faculty_id', faculty.id)
        .order('semester_number'),
      supabase
        .from('leave_applications')
        .select('*')
        .eq('faculty_id', faculty.id)
        .order('created_at', { ascending: false })
        .limit(3),
      supabase.from('notices').select('*').order('created_at', { ascending: false }).limit(4),
      supabase
        .from('academic_calendar')
        .select('*')
        .gte('entry_date', todayIso)
        .order('entry_date')
        .limit(4),
    ])
      .then(([tRes, aRes, lRes, nRes, cRes]) => {
        const firstError = [tRes, aRes, lRes, nRes, cRes].find((r) => r.error)?.error
        if (firstError) {
          setQueryError(firstError.message)
        }
        setTodayLectures((tRes.data as unknown as TodayLecture[]) ?? [])
        setAssignedSubjects(
          (aRes.data as unknown as { semester_number: number; subjects: { name: string } | null }[]) ?? []
        )
        setMyLeaves(lRes.data ?? [])
        setNotices(nRes.data ?? [])
        setCalendar(cRes.data ?? [])
      })
      .catch(() => setQueryError('Unable to load dashboard data.'))

    if (isSemesterTeacher && semesterTeacherSemesters.length > 0) {
      supabase
        .from('leave_applications')
        .select('id, students!inner(current_semester)', { count: 'exact', head: true })
        .eq('applicant_role', 'student')
        .eq('status', 'pending')
        .in('students.current_semester', semesterTeacherSemesters)
        .then(({ count, error }) => {
          if (error) {
            setQueryError((prev) => prev ?? error.message)
            return
          }
          setPendingStudentLeaves(count ?? 0)
        })
    }
  }, [faculty, isSemesterTeacher, semesterTeacherSemesters])

  return (
    <DashboardLayout>
      {queryError && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
        >
          {queryError}
        </div>
      )}
      {isSemesterTeacher && (
        <div className="bg-[#083D30] text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">
              Semester Teacher · Sem {semesterTeacherSemesters.join(', ')}
            </p>
            <h2 className="text-lg font-bold mt-0.5">
              Daily Attendance &amp; Student Leave Approvals
            </h2>
            <p className="text-xs text-white/80 mt-0.5">
              Pending Student Leave Requests: {pendingStudentLeaves}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/attendance/mark"
              className="min-h-[44px] px-4 rounded-xl bg-[#C8A45D] text-[#202B27] font-semibold text-sm inline-flex items-center gap-2"
            >
              <CalendarCheck className="h-4 w-4" />
              Mark Attendance
            </Link>
            <Link
              to="/leave"
              className="min-h-[44px] px-4 rounded-xl bg-white/15 text-white font-semibold text-sm inline-flex items-center"
            >
              Review Leaves
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <TodayTimetableCard lectures={todayLectures} showSemester linkTo="/timetable" />

        <div className="bg-white rounded-2xl border border-[#E5EAE7] p-5 space-y-4 shadow-sm">
          <h2 className="font-bold text-base text-[#145A43]">Assigned Subjects</h2>
          {assignedSubjects.length === 0 ? (
            <p className="text-sm text-[#52635D]">No subjects assigned yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {assignedSubjects.map((a, idx) => (
                <span
                  key={idx}
                  className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#F7F9F8] border border-[#E5EAE7]"
                >
                  Sem {a.semester_number} · {a.subjects?.name}
                </span>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-[#E5EAE7] space-y-2">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h3 className="font-bold text-sm text-[#202B27]">My Recent Leaves</h3>
              <Link to="/leave" className="text-xs font-semibold text-[#145A43] hover:underline">
                View All
              </Link>
            </div>
            {myLeaves.length === 0 ? (
              <p className="text-xs text-[#52635D]">No leave applications.</p>
            ) : (
              myLeaves.map((l) => (
                <div key={l.id} className="text-xs flex justify-between text-[#52635D]">
                  <span>
                    {l.leave_type} ({l.from_date})
                  </span>
                  <span className="font-semibold capitalize text-[#202B27]">{l.status}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <CalendarAndNoticesCard calendar={calendar} notices={notices} />
    </DashboardLayout>
  )
}

const ATT_BADGE: Record<AttStatus, string> = {
  P: '🟢 Present',
  A: '🔴 Absent',
  L: '🟡 Leave',
  HD: '🟠 Half Day',
}

export function StudentDashboard() {
  const { student } = useAuth()
  const [todayAtt, setTodayAtt] = useState<AttStatus | null>(null)
  const [todayLectures, setTodayLectures] = useState<TodayLecture[]>([])
  const [myLeaves, setMyLeaves] = useState<LeaveRow[]>([])
  const [notices, setNotices] = useState<NoticeRow[]>([])
  const [calendar, setCalendar] = useState<CalRow[]>([])
  const [queryError, setQueryError] = useState<string | null>(null)

  useEffect(() => {
    if (!student) return
    const todayDow = getTodayDayOfWeek()
    const todayIso = getTodayIST()
    setQueryError(null)

    Promise.all([
      supabase
        .from('attendance_records')
        .select('status')
        .eq('student_id', student.id)
        .eq('attendance_date', todayIso)
        .maybeSingle(),
      supabase
        .from('timetable_entries')
        .select('id, semester_number, start_time, end_time, lecture_type, subjects(name), faculty(full_name)')
        .eq('is_draft', false)
        .eq('course_id', student.course_id)
        .eq('semester_number', student.current_semester)
        .eq('day_of_week', todayDow)
        .order('start_time'),
      supabase
        .from('leave_applications')
        .select('*')
        .eq('student_id', student.id)
        .order('created_at', { ascending: false })
        .limit(3),
      supabase.from('notices').select('*').order('created_at', { ascending: false }).limit(4),
      supabase
        .from('academic_calendar')
        .select('*')
        .gte('entry_date', todayIso)
        .order('entry_date')
        .limit(4),
    ])
      .then(([attRes, tRes, lRes, nRes, cRes]) => {
        const firstError = [attRes, tRes, lRes, nRes, cRes].find((r) => r.error)?.error
        if (firstError) {
          setQueryError(firstError.message)
        }
        setTodayAtt(attRes.data?.status ?? null)
        setTodayLectures((tRes.data as unknown as TodayLecture[]) ?? [])
        setMyLeaves(lRes.data ?? [])
        setNotices(nRes.data ?? [])
        setCalendar(cRes.data ?? [])
      })
      .catch(() => setQueryError('Unable to load dashboard data.'))
  }, [student])

  return (
    <DashboardLayout>
      {queryError && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
        >
          {queryError}
        </div>
      )}
      {/* Profile Summary + Today's Attendance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E5EAE7] p-5 shadow-sm flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl overflow-hidden bg-[#FAF9F5] border border-[#E5EAE7] shrink-0 flex items-center justify-center">
            {student?.profile_photo_url ? (
              <img
                src={student.profile_photo_url}
                alt={student.full_name || 'Student'}
                className="w-full h-full object-cover"
              />
            ) : (
              <GraduationCap className="h-7 w-7 text-[#145A43]" />
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 text-xs flex-1">
            <div>
              <p className="text-[#52635D]">Student ID</p>
              <p className="font-bold text-sm text-[#145A43]">
                {student?.student_id || student?.application_id}
              </p>
            </div>
            <div>
              <p className="text-[#52635D]">Semester</p>
              <p className="font-bold text-sm">Semester {student?.current_semester}</p>
            </div>
            <div>
              <p className="text-[#52635D]">Roll / Enrollment</p>
              <p className="font-bold text-sm">
                {student?.roll_number || '—'} / {student?.enrollment_number || '—'}
              </p>
            </div>
          </div>
        </div>

        <Link
          to="/attendance/my"
          className="bg-white rounded-2xl border border-[#E5EAE7] p-5 shadow-sm flex items-center justify-between"
        >
          <div>
            <p className="text-xs text-[#52635D]">Today&apos;s Attendance</p>
            <p className="text-lg font-bold mt-1">
              {todayAtt ? ATT_BADGE[todayAtt] : '⚪ Not Marked'}
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-[#145A43]" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <TodayTimetableCard lectures={todayLectures} linkTo="/timetable" />

        <div className="bg-white rounded-2xl border border-[#E5EAE7] p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="font-bold text-base text-[#145A43] flex items-center gap-2">
              <FileText className="h-4 w-4" />
              My Leave Status
            </h2>
            <Link to="/leave" className="text-xs font-semibold text-[#145A43] hover:underline">
              Apply / View
            </Link>
          </div>
          {myLeaves.length === 0 ? (
            <p className="text-sm text-[#52635D]">No leave applications yet.</p>
          ) : (
            <div className="space-y-2">
              {myLeaves.map((l) => (
                <div
                  key={l.id}
                  className="rounded-xl bg-[#F7F9F8] border border-[#E5EAE7] px-3.5 py-2.5 flex justify-between text-xs"
                >
                  <span>
                    {l.leave_type} · {l.from_date}
                  </span>
                  <span className="font-bold capitalize">{l.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <CalendarAndNoticesCard calendar={calendar} notices={notices} />
    </DashboardLayout>
  )
}

function StatCard({
  label,
  value,
  accent = 'text-[#145A43]',
  to,
}: {
  label: string
  value: number
  accent?: string
  to: string
}) {
  return (
    <Link
      to={to}
      className="b-stat bg-white rounded-2xl border border-[#E5EAE7] p-4 shadow-sm hover:border-[#145A43]/40 transition-colors"
    >
      {label==='Active Students'?<GraduationCap/>:label==='Active Faculty'?<BookOpen/>:label==='Pending Registrations'?<FileText/>:<CalendarCheck/>}
      <p className="text-xs text-[#52635D]">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${accent}`}>{value}</p>
    </Link>
  )
}

function TodayTimetableCard({
  lectures,
  showSemester = false,
  linkTo,
}: {
  lectures: TodayLecture[]
  showSemester?: boolean
  linkTo: string
}) {
  return (
    <div className="bg-white rounded-2xl border border-[#E5EAE7] p-5 space-y-3 shadow-sm">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h2 className="font-bold text-base text-[#145A43]">Today&apos;s Timetable</h2>
        <Link to={linkTo} className="text-xs font-semibold text-[#145A43] hover:underline">
          Full Schedule
        </Link>
      </div>
      {lectures.length === 0 ? (
        <p className="text-sm text-[#52635D]">No Lectures today.</p>
      ) : (
        <div className="space-y-2">
          {lectures.map((l) => (
            <div
              key={l.id}
              className="rounded-xl bg-[#F7F9F8] border border-[#E5EAE7] p-3 text-xs sm:text-sm flex items-center justify-between gap-2"
            >
              <div>
                <p className="font-bold text-[#202B27]">
                  {l.subjects?.name || 'Subject'} ({l.lecture_type})
                </p>
                <p className="text-xs text-[#52635D] flex items-center gap-1 mt-0.5">
                  <Clock className="h-3.5 w-3.5" />
                  {l.start_time.slice(0, 5)} – {l.end_time.slice(0, 5)}
                  {showSemester
                    ? ` · Sem ${l.semester_number}`
                    : ` · ${l.faculty?.full_name || ''}`}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function CalendarAndNoticesCard({
  calendar,
  notices,
}: {
  calendar: CalRow[]
  notices: NoticeRow[]
}) {
  return (
    <div className="b-panels">
      <div className="bg-white rounded-2xl border border-[#E5EAE7] p-5 space-y-3 shadow-sm">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="font-bold text-base text-[#145A43] flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Latest Notices
          </h2>
          <Link to="/portal/notices" className="text-xs font-semibold text-[#145A43] hover:underline">
            View All
          </Link>
        </div>
        {notices.length === 0 ? (
          <p className="text-sm text-[#52635D]">No notices yet.</p>
        ) : (
          <div className="space-y-2">
            {notices.map((n) => (
              <div key={n.id} className="rounded-xl bg-[#F7F9F8] border border-[#E5EAE7] p-3 text-xs">
                <p className="font-bold text-[#202B27]">{n.title}</p>
                <p className="text-[#52635D] mt-0.5">
                  {n.category} · {new Date(n.created_at).toLocaleDateString('en-IN')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-[#E5EAE7] p-5 space-y-3 shadow-sm">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="font-bold text-base text-[#145A43] flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Upcoming Calendar
          </h2>
          <Link to="/portal/calendar" className="text-xs font-semibold text-[#145A43] hover:underline">
            Open Calendar
          </Link>
        </div>
        {calendar.length === 0 ? (
          <p className="text-sm text-[#52635D]">No upcoming holidays or activities.</p>
        ) : (
          <div className="space-y-2">
            {calendar.map((c) => (
              <div key={c.id} className="rounded-xl bg-[#F7F9F8] border border-[#E5EAE7] p-3 text-xs">
                <p className="font-bold text-[#202B27]">{c.title}</p>
                <p className="text-[#52635D] mt-0.5">
                  {c.entry_type} · {new Date(c.entry_date).toLocaleDateString('en-IN')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
