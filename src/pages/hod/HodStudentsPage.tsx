import { ActionForm, ActionFeedback } from '@/components/ActionForm'
import { studentPages } from '@/lib/studentPages'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  GraduationCap,
  KeyRound,
  Printer,
  Search,
  X,
  XCircle,
} from 'lucide-react'
import { supabase, extractEdgeFunctionError } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { Database } from '@/types/database'

type StudentRow = Database['public']['Tables']['students']['Row']
type CourseRow = Database['public']['Tables']['courses']['Row']

const CORRECTION_FIELD_OPTIONS: { key: string; label: string }[] = [
  { key: 'surname', label: 'Surname' },
  { key: 'student_name', label: 'Student Name' },
  { key: 'father_name', label: "Father's Name" },
  { key: 'email', label: 'Email ID' },
  { key: 'mobile_number', label: 'Mobile Number' },
  { key: 'address', label: 'Address' },
  { key: 'village_city', label: 'Village / City' },
  { key: 'taluka', label: 'Taluka' },
  { key: 'district', label: 'District' },
  { key: 'state', label: 'State' },
  { key: 'pin_code', label: 'PIN Code' },
  { key: 'guardian_name', label: 'Guardian Name' },
  { key: 'guardian_mobile', label: 'Guardian Mobile' },
  { key: 'enrollment_number', label: 'Enrollment Number' },
  { key: 'roll_number', label: 'Roll Number' },
]

const STATUS_BADGE: Record<StudentRow['status'], { label: string; cls: string }> = {
  pending: { label: 'Pending', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  active: { label: 'Active', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  rejected: { label: 'Rejected', cls: 'bg-red-50 text-red-800 border-red-200' },
  correction_required: {
    label: 'Correction',
    cls: 'bg-orange-50 text-orange-800 border-orange-200',
  },
  graduated: { label: 'Graduated', cls: 'bg-slate-100 text-slate-800 border-slate-300' },
}

export function HodStudentsPage() {
  const { user } = useAuth()
  const [students, setStudents] = useState<StudentRow[]>([])
  const [courses, setCourses] = useState<CourseRow[]>([])
  const [loading, setLoading] = useState(true)

  const [search, setSearch] = useState('')
  const [params, setParams] = useSearchParams()
  const statusFilter = params.get('status') || 'all'
  function setStatusFilter(status: string) {
    const next = new URLSearchParams(params)
    if (status === 'all') next.delete('status')
    else next.set('status', status)
    setParams(next, { replace: true })
  }
  const [loadFailed, setLoadFailed] = useState(false)
  const [semFilter, setSemFilter] = useState<string>('all')
  const [courseFilter, setCourseFilter] = useState<string>('all')

  const [selected, setSelected] = useState<StudentRow | null>(null)
  const [modalMode, setModalMode] = useState<'view' | 'edit' | 'reject' | 'correction' | 'password'>('view')
  const [actionMsg, setActionMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // Modal form states
  const [rejectReason, setRejectReason] = useState('')
  const [selectedCorrFields, setSelectedCorrFields] = useState<string[]>([])
  const [corrNote, setCorrNote] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [editForm, setEditForm] = useState<Partial<StudentRow>>({})

  const loadData = useCallback(async () => {
    setLoading(true)
    setLoadFailed(false)
    try {
      const [sRes, cRes] = await Promise.all([
        studentPages<StudentRow>((from, to) => supabase.from('students')
          .select('*', { count: 'exact' }).order('created_at', { ascending: false })
          .order('id').range(from, to)),
        supabase.from('courses').select('*').order('code'),
      ])
      if (cRes.error) throw cRes.error
      setStudents(sRes.data)
      setCourses(cRes.data ?? [])
    } catch {
      setLoadFailed(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const counts = useMemo(() => {
    return {
      total: students.length,
      pending: students.filter((s) => s.status === 'pending').length,
      approved: students.filter((s) => s.status === 'active' || s.status === 'graduated').length,
      rejected: students.filter((s) => s.status === 'rejected').length,
      correction: students.filter((s) => s.status === 'correction_required').length,
    }
  }, [students])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return students.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false
      if (semFilter !== 'all' && String(s.current_semester) !== semFilter) return false
      if (courseFilter !== 'all' && s.course_id !== courseFilter) return false
      if (!q) return true
      return (
        (s.full_name || '').toLowerCase().includes(q) ||
        (s.student_id || '').toLowerCase().includes(q) ||
        s.application_id.toLowerCase().includes(q) ||
        (s.enrollment_number || '').toLowerCase().includes(q) ||
        s.mobile_number.includes(q)
      )
    })
  }, [students, search, statusFilter, semFilter, courseFilter])

  function openStudent(student: StudentRow, mode: typeof modalMode = 'view') {
    setSelected(student)
    setModalMode(mode)
    setEditForm({
      surname: student.surname,
      student_name: student.student_name,
      father_name: student.father_name,
      email: student.email,
      mobile_number: student.mobile_number,
      current_semester: student.current_semester,
      enrollment_number: student.enrollment_number,
      roll_number: student.roll_number,
      student_id: student.student_id,
    })
    setRejectReason('')
    setSelectedCorrFields([])
    setCorrNote('')
    setNewPassword('')
    setActionMsg(null)
  }

  async function logHodAction(
    action: string,
    studentId: string,
    details?: Database['public']['Tables']['activity_logs']['Insert']['details']
  ) {
    await supabase.from('activity_logs').insert({
      actor_id: user?.id ?? null,
      actor_role: 'hod',
      action,
      entity_type: 'student',
      entity_id: studentId,
      details: details ?? null,
    })
  }

  async function handleApprove(student: StudentRow) {
    setBusy(true)
    const { data, error } = await supabase
      .from('students')
      .update({
        status: 'active',
        reviewed_by: user?.id ?? null,
        reviewed_at: new Date().toISOString(),
        correction_fields: null,
        correction_note: null,
        rejection_reason: null,
      })
      .eq('id', student.id)
      .select()
      .single()

    setBusy(false)
    if (error) {
      setActionMsg(error.message)
      return
    }
    await logHodAction('student_approved', student.id, { student_id: data.student_id })
    setActionMsg(`Approved! Generated Student ID: ${data.student_id}`)
    setSelected(data)
    void loadData()
  }

  async function handleReject() {
    if (!selected || !rejectReason.trim()) {
      setActionMsg('Please enter a rejection reason.')
      return
    }
    setBusy(true)
    const { data, error } = await supabase
      .from('students')
      .update({
        status: 'rejected',
        rejection_reason: rejectReason.trim(),
        reviewed_by: user?.id ?? null,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', selected.id)
      .select()
      .single()

    setBusy(false)
    if (error) {
      setActionMsg(error.message)
      return
    }
    await logHodAction('student_rejected', selected.id, { reason: rejectReason.trim() })
    setSelected(data)
    setModalMode('view')
    setActionMsg('Application rejected.')
    void loadData()
  }

  async function handleRequestCorrection() {
    if (!selected || selectedCorrFields.length === 0) {
      setActionMsg('Please select at least one field for correction.')
      return
    }
    setBusy(true)
    const { data, error } = await supabase
      .from('students')
      .update({
        status: 'correction_required',
        correction_fields: selectedCorrFields,
        correction_note: corrNote.trim() || null,
        reviewed_by: user?.id ?? null,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', selected.id)
      .select()
      .single()

    setBusy(false)
    if (error) {
      setActionMsg(error.message)
      return
    }
    await logHodAction('student_correction_requested', selected.id, {
      fields: selectedCorrFields,
    })
    setSelected(data)
    setModalMode('view')
    setActionMsg('Correction request sent to student.')
    void loadData()
  }

  async function handleSaveEdit() {
    if (!selected || selected.status === 'graduated') return
    const surname = (editForm.surname ?? '').trim()
    const studentName = (editForm.student_name ?? '').trim()
    const fatherName = (editForm.father_name ?? '').trim()
    const email = (editForm.email ?? '').trim()
    const mobile = (editForm.mobile_number ?? '').trim()

    if (!surname || !studentName || !fatherName) {
      setActionMsg("Surname, Student Name, and Father's Name are required.")
      return
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setActionMsg('Please enter a valid email address.')
      return
    }
    if (!/^[0-9]{10}$/.test(mobile)) {
      setActionMsg('Mobile Number must be exactly 10 digits.')
      return
    }

    setBusy(true)
    const { data, error } = await supabase
      .from('students')
      .update({
        surname,
        student_name: studentName,
        father_name: fatherName,
        email,
        mobile_number: mobile,
        current_semester: Number(editForm.current_semester),
        enrollment_number: editForm.enrollment_number || null,
        roll_number: editForm.roll_number || null,
        student_id: editForm.student_id || null,
      })
      .eq('id', selected.id)
      .select()
      .single()

    setBusy(false)
    if (error) {
      setActionMsg(error.message)
      return
    }
    await logHodAction('student_edited', selected.id)
    setSelected(data)
    setModalMode('view')
    setActionMsg('Student details updated.')
    void loadData()
  }

  async function handleResetPassword() {
    if (selected?.status === 'graduated') return
    if (!selected?.user_id || newPassword.length < 8) {
      setActionMsg('Password must be at least 8 characters.')
      return
    }
    setBusy(true)
    const { data, error } = await supabase.functions.invoke('hod-student-actions', {
      body: {
        action: 'reset_password',
        target_user_id: selected.user_id,
        new_password: newPassword,
      },
    })
    setBusy(false)
    if (error || !data?.ok) {
      setActionMsg(await extractEdgeFunctionError(data, error, 'Failed to reset password.'))
      return
    }
    await logHodAction('hod_password_reset', selected.id)
    setModalMode('view')
    setNewPassword('')
    setActionMsg('Student password updated directly by HOD.')
  }

  async function handleGraduate(student: StudentRow) {
    setBusy(true)
    const { data, error } = await supabase
      .from('students')
      .update({ status: 'graduated' })
      .eq('id', student.id)
      .select()
      .single()
    setBusy(false)
    if (error) {
      setActionMsg(error.message)
      return
    }
    await logHodAction('student_graduated', student.id)
    setSelected(data)
    setActionMsg('Student marked as Graduated (read-only access).')
    void loadData()
  }

  function handleExportCsv() {
    const headers = [
      'Application ID',
      'Student ID',
      'Full Name',
      'Semester',
      'Enrollment No',
      'Roll No',
      'Email',
      'Mobile',
      'Status',
    ]
    const rows = filtered.map((s) => [
      s.application_id,
      s.student_id || '',
      s.full_name || '',
      String(s.current_semester),
      s.enrollment_number || '',
      s.roll_number || '',
      s.email,
      s.mobile_number,
      s.status,
    ])
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `bms-students-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loadFailed) return <div className="p-6" role="alert">Student records could not load. <button className="underline" onClick={() => void loadData()}>Retry</button> · <Link to="/hod">Dashboard</Link></div>

  return (
    <div className="portal-page">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to="/hod"
              className="crumb inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-[#145A43]">
              Student Registration &amp; Management
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="h-4 w-4 text-[#145A43]" />
              Export Excel/CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Printer className="h-4 w-4 text-[#145A43]" />
              Print / PDF
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="summary-strip grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
          <SummaryCard label="Total Applications" value={counts.total} />
          <SummaryCard label="Pending Approval" value={counts.pending} accent="text-amber-700" />
          <SummaryCard label="Approved Students" value={counts.approved} accent="text-[#145A43]" />
          <SummaryCard label="Rejected" value={counts.rejected} accent="text-red-700" />
          <SummaryCard label="Correction Req." value={counts.correction} accent="text-orange-700" />
        </div>

        {/* Search & Filters */}
        <div className="flow-block field-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-[#52635D] absolute left-3 top-1/2 -translate-y-1/2" />
            <label className="field-caption"><span>Find by ID, name, enrollment or mobile</span><input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] pl-9 pr-3 text-sm"
            /></label>
          </div>
          <label className="field-caption"><span>Course</span><select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white"
          >
            <option value="all">All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.code}</option>
            ))}
          </select></label>
          <label className="field-caption"><span>Semester</span><select
            value={semFilter}
            onChange={(e) => setSemFilter(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white"
          >
            <option value="all">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
              <option key={sem} value={String(sem)}>Semester {sem}</option>
            ))}
          </select></label>
          <label className="field-caption"><span>Status</span><select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="correction_required">Correction Required</option>
            <option value="rejected">Rejected</option>
            <option value="graduated">Graduated</option>
          </select></label>
        </div>

        {/* List */}
        {loading ? (
          <div className="flow-block quiet text-sm text-[#52635D]">
            Loading students...
          </div>
        ) : filtered.length === 0 ? (
          <div className="flow-block quiet text-sm text-[#52635D]">
            No student records match the current filters.
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((s) => {
              const badge = STATUS_BADGE[s.status]
              return (
                <div
                  key={s.id}
                  className="flow-block record-line flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={s.profile_photo_url || "/seal.webp"}
                      alt={s.full_name || s.student_name}
                      className="h-12 w-12 rounded-xl object-cover border border-[#E5EAE7] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-sm text-[#202B27] truncate">
                          {s.full_name}
                        </p>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-xs text-[#52635D] mt-0.5">
                        {s.student_id ? `${s.student_id} · ` : `${s.application_id} · `}
                        Sem {s.current_semester} · {s.mobile_number}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => openStudent(s, 'view')}
                      className="min-h-[40px] px-3 rounded-xl border border-[#E5EAE7] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View &amp; Manage
                    </button>
                    {s.status === 'pending' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => { openStudent(s); void handleApprove(s) }}
                        className="min-h-[40px] px-3 rounded-xl bg-[#145A43] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Student Detail / Action Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-[#E5EAE7] max-w-2xl w-full p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={selected.profile_photo_url || "/seal.webp"}
                  alt={selected.full_name || 'Student'}
                  className="h-14 w-14 rounded-xl object-cover border border-[#E5EAE7]"
                />
                <div>
                  <h2 className="font-bold text-lg text-[#145A43]">{selected.full_name}</h2>
                  <p className="text-xs text-[#52635D]">
                    {selected.student_id || selected.application_id} · Sem {selected.current_semester}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="h-9 w-9 rounded-lg hover:bg-[#F7F9F8] flex items-center justify-center"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalMode === 'view' && (
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F7F9F8] rounded-xl p-4">
                  <p><span className="text-[#52635D]">DOB:</span> {selected.date_of_birth}</p>
                  <p><span className="text-[#52635D]">Gender:</span> {selected.gender}</p>
                  <p><span className="text-[#52635D]">Category:</span> {selected.category}</p>
                  <p><span className="text-[#52635D]">Blood Group:</span> {selected.blood_group || '—'}</p>
                  <p><span className="text-[#52635D]">Email:</span> {selected.email}</p>
                  <p><span className="text-[#52635D]">Mobile:</span> {selected.mobile_number}</p>
                  <p><span className="text-[#52635D]">Enrollment:</span> {selected.enrollment_number || '—'}</p>
                  <p><span className="text-[#52635D]">Roll No:</span> {selected.roll_number || '—'}</p>
                  <p className="sm:col-span-2">
                    <span className="text-[#52635D]">Address:</span>{' '}
                    {selected.address}, {selected.village_city}, {selected.taluka}, {selected.district}, {selected.state} - {selected.pin_code}
                  </p>
                  <p className="sm:col-span-2">
                    <span className="text-[#52635D]">Guardian:</span>{' '}
                    {selected.guardian_name} ({selected.guardian_relationship}) · {selected.guardian_mobile}
                  </p>
                </div>

                <ActionFeedback message={actionMsg} success={actionMsg === "Student details updated." || actionMsg === "Application rejected." || actionMsg === "Correction request sent to student." || actionMsg?.startsWith("Approved!") || actionMsg?.startsWith("Student marked as Graduated") || actionMsg?.startsWith("Student password updated")} />
                <div className="flex flex-wrap gap-2 pt-2">
                  {(selected.status === 'pending' || selected.status === 'correction_required') && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleApprove(selected)}
                      className="min-h-[42px] px-4 rounded-xl bg-[#145A43] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve &amp; Generate ID
                    </button>
                  )}
                  {selected.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => { setActionMsg(null); setModalMode('correction') }}
                        className="min-h-[42px] px-4 rounded-xl bg-orange-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <AlertTriangle className="h-4 w-4" />
                        Request Correction
                      </button>
                      <button
                        type="button"
                        onClick={() => { setActionMsg(null); setModalMode('reject') }}
                        className="min-h-[42px] px-4 rounded-xl bg-red-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <XCircle className="h-4 w-4" />
                        Reject
                      </button>
                    </>
                  )}
                  {selected.status !== 'graduated' && <>
                  <button
                    type="button"
                    onClick={() => { setActionMsg(null); setModalMode('edit') }}
                    className="min-h-[42px] px-4 rounded-xl border border-[#E5EAE7] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="h-4 w-4" />
                    Edit Details
                  </button>
                  <button
                    type="button"
                    onClick={() => { setActionMsg(null); setModalMode('password') }}
                    className="min-h-[42px] px-4 rounded-xl border border-[#E5EAE7] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <KeyRound className="h-4 w-4" />
                    Reset Password
                  </button>
                  </>}
                  {selected.status === 'active' && selected.current_semester === 8 && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleGraduate(selected)}
                      className="min-h-[42px] px-4 rounded-xl bg-[#083D30] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <GraduationCap className="h-4 w-4" />
                      Mark Graduated
                    </button>
                  )}
                </div>
              </div>
            )}

            {modalMode === 'reject' && (
              <ActionForm onClear={() => setActionMsg(null)} className="space-y-3 text-sm" onSubmit={() => void handleReject()}>
                <p className="font-semibold">Reject Application</p>
                <label className="field-caption"><span>Rejection reason *</span><textarea required aria-label="Rejection reason"
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full rounded-xl border border-[#E5EAE7] p-3 text-base"
                /></label>
                <ActionFeedback message={actionMsg} />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setActionMsg(null); setModalMode('view') }}
                    className="min-h-[42px] px-4 rounded-xl border border-[#E5EAE7] text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busy}

                    className="min-h-[42px] px-4 rounded-xl bg-red-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Confirm Reject
                  </button>
                </div>
              </ActionForm>
            )}

            {modalMode === 'correction' && (
              <ActionForm onClear={() => setActionMsg(null)} className="space-y-3 text-sm" onSubmit={() => void handleRequestCorrection()}>
                <p className="font-semibold">Select Fields for Correction</p>
                <div className="grid grid-cols-2 gap-2">
                  {CORRECTION_FIELD_OPTIONS.map((opt) => (
                    <label key={opt.key} className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={selectedCorrFields.includes(opt.key)}
                        onChange={(e) =>
                          setSelectedCorrFields((prev) =>
                            e.target.checked
                              ? [...prev, opt.key]
                              : prev.filter((k) => k !== opt.key)
                          )
                        }
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
                <label className="field-caption"><span>Note for student (optional)</span><textarea
                  rows={2}
                  value={corrNote}
                  onChange={(e) => setCorrNote(e.target.value)}
                  className="w-full rounded-xl border border-[#E5EAE7] p-3 text-base"
                /></label>
                <ActionFeedback message={actionMsg} />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setActionMsg(null); setModalMode('view') }}
                    className="min-h-[42px] px-4 rounded-xl border border-[#E5EAE7] text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busy}

                    className="min-h-[42px] px-4 rounded-xl bg-orange-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Send Correction Request
                  </button>
                </div>
              </ActionForm>
            )}

            {modalMode === 'edit' && (
              <ActionForm onClear={() => setActionMsg(null)} className="space-y-3 text-sm" onSubmit={() => void handleSaveEdit()}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="field-caption"><span>Surname</span><input required
                    type="text"
                    value={editForm.surname || ''}
                    onChange={(e) => setEditForm((p) => ({ ...p, surname: e.target.value }))}
                    className="min-h-[42px] rounded-xl border border-[#E5EAE7] px-3"
                  /></label>
                  <label className="field-caption"><span>Student Name</span><input required
                    type="text"
                    value={editForm.student_name || ''}
                    onChange={(e) => setEditForm((p) => ({ ...p, student_name: e.target.value }))}
                    className="min-h-[42px] rounded-xl border border-[#E5EAE7] px-3"
                  /></label>
                  <label className="field-caption"><span>Father's Name</span><input required
                    type="text"
                    value={editForm.father_name || ''}
                    onChange={(e) => setEditForm((p) => ({ ...p, father_name: e.target.value }))}
                    className="min-h-[42px] rounded-xl border border-[#E5EAE7] px-3"
                  /></label>
                  <label className="field-caption"><span>Student ID</span><input
                    type="text"
                    value={editForm.student_id || ''}
                    onChange={(e) => setEditForm((p) => ({ ...p, student_id: e.target.value }))}
                    className="min-h-[42px] rounded-xl border border-[#E5EAE7] px-3"
                  /></label>
                  <label className="field-caption"><span>Enrollment Number</span><input
                    type="text"
                    value={editForm.enrollment_number || ''}
                    onChange={(e) => setEditForm((p) => ({ ...p, enrollment_number: e.target.value }))}
                    className="min-h-[42px] rounded-xl border border-[#E5EAE7] px-3"
                  /></label>
                  <label className="field-caption"><span>Roll Number</span><input
                    type="text"
                    value={editForm.roll_number || ''}
                    onChange={(e) => setEditForm((p) => ({ ...p, roll_number: e.target.value }))}
                    className="min-h-[42px] rounded-xl border border-[#E5EAE7] px-3"
                  /></label>
                  <label className="field-caption"><span>Email</span><input
                    type="email"
                    required
                    value={editForm.email || ''}
                    onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))}
                    className="min-h-[42px] rounded-xl border border-[#E5EAE7] px-3"
                  /></label>
                  <label className="field-caption"><span>Mobile Number (10 digits)</span><input
                    type="tel"
                    required
                    pattern="[0-9]{10}" title="Enter a 10-digit mobile number."  value={editForm.mobile_number || ''}
                    onChange={(e) => setEditForm((p) => ({ ...p, mobile_number: e.target.value }))}
                    className="min-h-[42px] rounded-xl border border-[#E5EAE7] px-3"
                  /></label>
                  <label className="field-caption"><span>Semester</span><select
                    value={String(editForm.current_semester || 1)}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, current_semester: Number(e.target.value) }))
                    }
                    className="min-h-[42px] rounded-xl border border-[#E5EAE7] px-3 bg-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={String(s)}>Semester {s}</option>
                    ))}
                  </select></label>
                </div>
                <ActionFeedback message={actionMsg} />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setActionMsg(null); setModalMode('view') }}
                    className="min-h-[42px] px-4 rounded-xl border border-[#E5EAE7] text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busy}

                    className="min-h-[42px] px-4 rounded-xl bg-[#145A43] text-white text-xs font-semibold cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </ActionForm>
            )}

            {modalMode === 'password' && (
              <ActionForm onClear={() => setActionMsg(null)} className="space-y-3 text-sm" onSubmit={() => void handleResetPassword()}>
                <p className="font-semibold">Set New Password Directly (No Temporary Password)</p>
                <label className="field-caption"><span>New password (8 or more characters) *</span><input required minLength={8} aria-label="New password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                /></label>
                <ActionFeedback message={actionMsg} />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setActionMsg(null); setModalMode('view') }}
                    className="min-h-[42px] px-4 rounded-xl border border-[#E5EAE7] text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busy}

                    className="min-h-[42px] px-4 rounded-xl bg-[#145A43] text-white text-xs font-semibold cursor-pointer"
                  >
                    Update Password
                  </button>
                </div>
              </ActionForm>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function SummaryCard({
  label,
  value,
  accent = 'text-[#202B27]',
}: {
  label: string
  value: number
  accent?: string
}) {
  return (
    <div className="flow-block">
      <p className="text-xs text-[#52635D]">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${accent}`}>{value}</p>
    </div>
  )
}
