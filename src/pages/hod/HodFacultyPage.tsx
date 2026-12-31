import { ActionForm, ActionFeedback, useActionFeedback } from '@/components/ActionForm'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  BookOpen,
  Edit3,
  KeyRound,
  Loader2,
  Plus,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { supabase, extractEdgeFunctionError } from '@/lib/supabase'
import { uploadPublicFile } from '@/lib/storage'
import type { Database } from '@/types/database'

type FacultyRow = Database['public']['Tables']['faculty']['Row']
type CourseRow = Database['public']['Tables']['courses']['Row']
type SubjectRow = Database['public']['Tables']['subjects']['Row']
type SemTeacherRow = Database['public']['Tables']['semester_teachers']['Row']
type AssignmentRow = Database['public']['Tables']['faculty_subject_assignments']['Row']

type TabKey = 'faculty' | 'semester_teachers' | 'subjects'

const GENDER_OPTIONS = ['Male', 'Female', 'Other', 'Prefer not to say']

export function HodFacultyPage() {
  const [tab, setTab] = useState<TabKey>('faculty')
  const [facultyList, setFacultyList] = useState<FacultyRow[]>([])
  const [courses, setCourses] = useState<CourseRow[]>([])
  const [subjects, setSubjects] = useState<SubjectRow[]>([])
  const [semTeachers, setSemTeachers] = useState<SemTeacherRow[]>([])
  const [assignments, setAssignments] = useState<AssignmentRow[]>([])
  const { clear, report, feedback } = useActionFeedback()
  const [busy, setBusy] = useState(false)

  // Add Faculty Modal
  const [showAdd, setShowAdd] = useState(false)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [addForm, setAddForm] = useState({
    surname: '',
    first_name: '',
    middle_name: '',
    gender: 'Male',
    mobile_number: '',
    username: '',
    password: '',
    joining_date: new Date().toISOString().slice(0, 10),
    date_of_birth: '',
    email: '',
    designation: '',
    qualification: '',
    department: '',
    residential_address: '',
    teaching_experience: '',
  })

  // Edit / Password Modal
  const [selectedFac, setSelectedFac] = useState<FacultyRow | null>(null)
  const [modalMode, setModalMode] = useState<'edit' | 'password' | null>(null)
  const [editForm, setEditForm] = useState<Partial<FacultyRow>>({})
  const [newPassword, setNewPassword] = useState('')

  // Subject Assignment form
  const [assignFacId, setAssignFacId] = useState('')
  const [assignSem, setAssignSem] = useState('1')
  const [assignSubId, setAssignSubId] = useState('')
  const [selectedCourseId, setSelectedCourseId] = useState('')

  const loadAll = useCallback(async () => {
    const [fRes, cRes, sRes, stRes, aRes] = await Promise.all([
      supabase.from('faculty').select('*').order('full_name'),
      supabase.from('courses').select('*').eq('is_active', true).order('code'),
      supabase.from('subjects').select('*').eq('is_active', true).order('semester_number').order('name'),
      supabase.from('semester_teachers').select('*').order('semester_number'),
      supabase.from('faculty_subject_assignments').select('*').order('semester_number'),
    ])
    const err = fRes.error || cRes.error || sRes.error || stRes.error || aRes.error
    if (err) {
      report('list', err.message)
      return
    }
    setFacultyList(fRes.data ?? [])
    setCourses(cRes.data ?? [])
    setSubjects(sRes.data ?? [])
    setSemTeachers(stRes.data ?? [])
    setAssignments(aRes.data ?? [])
  }, [])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  async function handleCreateFaculty(e: FormEvent) {
    e.preventDefault()
    clear()
    if (!/^[0-9]{10}$/.test(addForm.mobile_number.trim())) {
      report('create', 'Mobile Number must be exactly 10 digits.')
      return
    }
    if (addForm.password.length < 8) {
      report('create', 'Password must be at least 8 characters.')
      return
    }

    setBusy(true)
    let photoUrl: string | null = null
    if (photoFile) {
      const up = await uploadPublicFile('faculty-photos', 'profiles', photoFile)
      if (up.error) {
        setBusy(false)
        report('create', up.error)
        return
      }
      photoUrl = up.url
    }

    const { data, error } = await supabase.functions.invoke('hod-faculty-actions', {
      body: {
        action: 'create_faculty',
        ...addForm,
        profile_photo_url: photoUrl,
      },
    })
    setBusy(false)

    if (error || !data?.ok) {
      report('create', await extractEdgeFunctionError(data, error, 'Failed to create faculty account.'))
      return
    }

    setShowAdd(false)
    setPhotoFile(null)
    setAddForm({
      surname: '',
      first_name: '',
      middle_name: '',
      gender: 'Male',
      mobile_number: '',
      username: '',
      password: '',
      joining_date: new Date().toISOString().slice(0, 10),
      date_of_birth: '',
      email: '',
      designation: '',
      qualification: '',
      department: '',
      residential_address: '',
      teaching_experience: '',
    })
    report('list', 'Faculty account created successfully.', true)
    void loadAll()
  }

  async function handleToggleStatus(fac: FacultyRow) {
    const next = fac.status === 'active' ? 'inactive' : 'active'
    setBusy(true)
    const { data, error } = await supabase.functions.invoke('hod-faculty-actions', {
      body: { action: 'toggle_status', faculty_id: fac.id, status: next },
    })
    setBusy(false)
    if (error || !data?.ok) {
      report('list', await extractEdgeFunctionError(data, error, 'Unable to update status.'))
      return
    }
    report('list', `Faculty marked as ${next}.`, true)
    void loadAll()
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault()
    if (!selectedFac) return
    const surname = (editForm.surname ?? '').trim()
    const first_name = (editForm.first_name ?? '').trim()
    const middle_name = (editForm.middle_name ?? '').trim()
    const mobile_number = (editForm.mobile_number ?? '').trim()
    const email = (editForm.email ?? '').trim()

    if (!surname || !first_name || !middle_name) {
      report('edit', 'Surname, First Name, and Middle Name are required.')
      return
    }
    if (!/^[0-9]{10}$/.test(mobile_number)) {
      report('edit', 'Mobile Number must be exactly 10 digits.')
      return
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      report('edit', 'Please enter a valid email address.')
      return
    }

    setBusy(true)
    const { error } = await supabase
      .from('faculty')
      .update({
        surname,
        first_name,
        middle_name,
        gender: editForm.gender,
        mobile_number,
        email: email || null,
        designation: editForm.designation?.trim() || null,
        qualification: editForm.qualification?.trim() || null,
        department: editForm.department?.trim() || null,
        teaching_experience: editForm.teaching_experience?.trim() || null,
        residential_address: editForm.residential_address?.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', selectedFac.id)
    setBusy(false)
    if (error) {
      report('edit', error.message)
      return
    }
    setModalMode(null)
    setSelectedFac(null)
    report('list', 'Faculty profile updated.', true)
    void loadAll()
  }

  async function handleResetPassword(e: FormEvent) {
    e.preventDefault()
    if (!selectedFac?.user_id || newPassword.length < 8) {
      report('password', 'Password must be at least 8 characters.')
      return
    }
    setBusy(true)
    const { data, error } = await supabase.functions.invoke('hod-faculty-actions', {
      body: {
        action: 'reset_password',
        target_user_id: selectedFac.user_id,
        new_password: newPassword,
      },
    })
    setBusy(false)
    if (error || !data?.ok) {
      report('password', await extractEdgeFunctionError(data, error, 'Failed to reset password.'))
      return
    }
    setModalMode(null)
    setSelectedFac(null)
    setNewPassword('')
    report('list', 'Faculty password updated directly by HOD.', true)
  }

  async function handleAssignSemesterTeacher(courseId: string, semNum: number, facultyId: string) {
    setBusy(true)
    const { error } = await supabase.from('semester_teachers').upsert(
      {
        course_id: courseId,
        semester_number: semNum,
        faculty_id: facultyId || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'course_id,semester_number' }
    )
    setBusy(false)
    if (error) {
      report('allocation', error.message)
      return
    }
    report('allocation', `Semester ${semNum} Teacher updated.`, true)
    void loadAll()
  }

  async function handleAssignSubject(e: FormEvent) {
    e.preventDefault()
    if (!assignFacId || !assignSubId) return
    setBusy(true)
    const { error } = await supabase.from('faculty_subject_assignments').insert({
      faculty_id: assignFacId,
      subject_id: assignSubId,
      semester_number: Number(assignSem),
    })
    setBusy(false)
    if (error) {
      report('subject', error.message)
      return
    }
    report('subject', 'Subject assigned to faculty.', true)
    void loadAll()
  }

  async function handleRemoveAssignment(id: string) {
    const { error } = await supabase.from('faculty_subject_assignments').delete().eq('id', id)
    if (error) {
      report('subject', error.message)
      return
    }
    report('subject', 'Subject assignment removed.', true)
    void loadAll()
  }

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) ?? courses[0]
  const activeFaculty = facultyList.filter((f) => f.status === 'active')
  const semSubjects = subjects.filter((s) => String(s.semester_number) === assignSem)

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
            <h1 className="text-2xl font-bold text-[#145A43]">Faculty Management &amp; Allocations</h1>
          </div>
          <button
            type="button"
            onClick={() => { clear(); setShowAdd(true) }}
            className="min-h-[44px] px-4 rounded-xl bg-[#145A43] hover:bg-[#083D30] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            Add Faculty
          </button>
        </div>

        <ActionFeedback {...feedback('list')} />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => { clear(); setTab('faculty') }}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer ${
              tab === 'faculty' ? 'bg-[#145A43] text-white' : 'bg-white border border-[#E5EAE7]'
            }`}
          >
            <Users className="h-4 w-4" />
            Faculty Accounts ({facultyList.length})
          </button>
          <button
            type="button"
            onClick={() => { clear(); setTab('semester_teachers') }}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer ${
              tab === 'semester_teachers'
                ? 'bg-[#145A43] text-white'
                : 'bg-white border border-[#E5EAE7]'
            }`}
          >
            <UserCheck className="h-4 w-4" />
            Semester Teachers
          </button>
          <button
            type="button"
            onClick={() => { clear(); setTab('subjects') }}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer ${
              tab === 'subjects' ? 'bg-[#145A43] text-white' : 'bg-white border border-[#E5EAE7]'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Subject Allocations
          </button>
        </div>

        {tab === 'faculty' && (
          <div className="space-y-3">
            {facultyList.length === 0 ? (
              <div className="flow-block quiet text-sm text-[#52635D]">
                No faculty accounts created yet. Click &ldquo;Add Faculty&rdquo; to create one.
              </div>
            ) : (
              facultyList.map((f) => (
                <div
                  key={f.id}
                  className="flow-block record-line flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-12 w-12 rounded-xl bg-[#FAF9F5] border border-[#E5EAE7] overflow-hidden flex items-center justify-center shrink-0">
                      {f.profile_photo_url ? (
                        <img
                          src={f.profile_photo_url}
                          alt={f.full_name || f.first_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Users className="h-5 w-5 text-[#145A43]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-sm truncate">{f.full_name}</p>
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                            f.status === 'active'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-slate-100 text-slate-700 border-slate-300'
                          }`}
                        >
                          {f.status === 'active' ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="text-xs text-[#52635D]">
                        @{f.username} · {f.mobile_number}
                        {f.designation ? ` · ${f.designation}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFac(f)
                        setEditForm(f)
                        clear()
                        setModalMode('edit')
                      }}
                      className="min-h-[40px] px-3 rounded-xl border border-[#E5EAE7] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFac(f)
                        setNewPassword('')
                        clear()
                        setModalMode('password')
                      }}
                      className="min-h-[40px] px-3 rounded-xl border border-[#E5EAE7] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      Reset Password
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleToggleStatus(f)}
                      className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold cursor-pointer ${
                        f.status === 'active'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-[#145A43] text-white'
                      }`}
                    >
                      {f.status === 'active' ? 'Mark Inactive' : 'Reactivate'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'semester_teachers' && selectedCourse && (
          <div className="flow-block space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-bold text-lg text-[#145A43]">
                Semester Teacher Allocation ({selectedCourse.code})
              </h2>
              <label className="field-caption"><span>Course</span><select
                aria-label="Select Course"
                value={selectedCourse.id}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="min-h-[40px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select></label>
            </div>
            <ActionFeedback {...feedback('allocation')} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => {
                const current = semTeachers.find(
                  (st) => st.course_id === selectedCourse.id && st.semester_number === sem
                )
                return (
                  <div
                    key={sem}
                    className="rounded-xl border border-[#E5EAE7] p-4 flex items-center justify-between gap-3"
                  >
                    <span className="font-semibold text-sm">Semester {sem}</span>
                    <label className="field-caption"><span>Teacher</span><select
                      value={current?.faculty_id || ''}
                      onChange={(e) =>
                        void handleAssignSemesterTeacher(selectedCourse.id, sem, e.target.value)
                      }
                      className="min-h-[40px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white max-w-[220px]"
                    >
                      <option value="">Not Assigned</option>
                      {activeFaculty.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.full_name}
                        </option>
                      ))}
                    </select></label>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {tab === 'subjects' && (
          <div className="space-y-6">
            <ActionForm onClear={clear}
              onSubmit={handleAssignSubject}
              className="flow-block space-y-4"
            >
              <h2 className="font-bold text-lg text-[#145A43]">Assign Subject to Faculty</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="field-caption"><span>Faculty *</span><select
                  required
                  aria-label="Faculty" value={assignFacId}
                  onChange={(e) => setAssignFacId(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white"
                >
                  <option value="">Select Faculty</option>
                  {activeFaculty.map((f) => (
                    <option key={f.id} value={f.id}>{f.full_name}</option>
                  ))}
                </select></label>
                <label className="field-caption"><span>Semester</span><select
                  value={assignSem}
                  onChange={(e) => {
                    setAssignSem(e.target.value)
                    setAssignSubId('')
                  }}
                  className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={String(s)}>Semester {s}</option>
                  ))}
                </select></label>
                <label className="field-caption"><span>Subject *</span><select
                  required
                  aria-label="Subject" value={assignSubId}
                  onChange={(e) => setAssignSubId(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white"
                >
                  <option value="">Select Subject</option>
                  {semSubjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>{sub.name}</option>
                  ))}
                </select></label>
              </div>
              <ActionFeedback {...feedback('subject')} />
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] px-5 rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Assign Subject
              </button>
            </ActionForm>

            <div className="flow-block space-y-3">
              <h3 className="font-bold text-base">Current Allocations</h3>
              {assignments.length === 0 ? (
                <p className="text-sm text-[#52635D]">No subject allocations yet.</p>
              ) : (
                assignments.map((a) => {
                  const fac = facultyList.find((f) => f.id === a.faculty_id)
                  const sub = subjects.find((s) => s.id === a.subject_id)
                  return (
                    <div
                      key={a.id}
                      className="flex items-center justify-between border border-[#E5EAE7] rounded-xl px-4 py-2.5 text-sm"
                    >
                      <span>
                        <span className="font-semibold">{fac?.full_name}</span> · Sem {a.semester_number} ·{' '}
                        <span className="text-[#145A43] font-medium">{sub?.name}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleRemoveAssignment(a.id)}
                        className="text-red-600 p-1.5 rounded-lg hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add Faculty Modal (8 Required + 8 Optional) */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <ActionForm onClear={clear}
            onSubmit={handleCreateFaculty}
            className="bg-white rounded-2xl border border-[#E5EAE7] max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg text-[#145A43]">Add Faculty Account</h2>
              <button
                type="button"
                onClick={() => { clear(); setShowAdd(false) }}
                className="h-9 w-9 rounded-lg hover:bg-[#F7F9F8] flex items-center justify-center"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">
              Required Fields (8)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <label className="field-caption"><span>Surname *</span><input
                required
                value={addForm.surname}
                onChange={(e) => setAddForm((p) => ({ ...p, surname: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>First Name *</span><input
                required
                value={addForm.first_name}
                onChange={(e) => setAddForm((p) => ({ ...p, first_name: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Middle Name *</span><input
                required
                value={addForm.middle_name}
                onChange={(e) => setAddForm((p) => ({ ...p, middle_name: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Gender</span><select
                value={addForm.gender}
                onChange={(e) => setAddForm((p) => ({ ...p, gender: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 bg-white"
              >
                {GENDER_OPTIONS.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select></label>
              <label className="field-caption"><span>Mobile Number (10 digits) *</span><input
                required
                maxLength={10}
                pattern="[0-9]{10}" title="Enter a 10-digit mobile number."  value={addForm.mobile_number}
                onChange={(e) =>
                  setAddForm((p) => ({ ...p, mobile_number: e.target.value.replace(/\D/g, '') }))
                }
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Joining date *</span><input
                required
                type="date"
                aria-label="Joining date" value={addForm.joining_date}
                onChange={(e) => setAddForm((p) => ({ ...p, joining_date: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Username (unique) *</span><input
                required
                value={addForm.username}
                onChange={(e) => setAddForm((p) => ({ ...p, username: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Password (min 8 chars) *</span><input
                required
                type="password"
                minLength={8}
                value={addForm.password}
                onChange={(e) => setAddForm((p) => ({ ...p, password: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 sm:col-span-2"
              /></label>
            </div>

            <p className="text-xs font-semibold uppercase tracking-wider text-[#52635D] pt-2">
              Optional Fields (8)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <label className="field-caption"><span>Email ID (Optional)</span><input
                type="email"
                value={addForm.email}
                onChange={(e) => setAddForm((p) => ({ ...p, email: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Date of Birth</span><input
                type="date"
                value={addForm.date_of_birth}
                onChange={(e) => setAddForm((p) => ({ ...p, date_of_birth: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Designation</span><input
                value={addForm.designation}
                onChange={(e) => setAddForm((p) => ({ ...p, designation: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Qualification</span><input
                value={addForm.qualification}
                onChange={(e) => setAddForm((p) => ({ ...p, qualification: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Department</span><input
                value={addForm.department}
                onChange={(e) => setAddForm((p) => ({ ...p, department: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Teaching Experience</span><input
                value={addForm.teaching_experience}
                onChange={(e) => setAddForm((p) => ({ ...p, teaching_experience: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Residential Address</span><input
                value={addForm.residential_address}
                onChange={(e) => setAddForm((p) => ({ ...p, residential_address: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 sm:col-span-2"
              /></label>
              <label className="sm:col-span-2 text-xs space-y-1">
                <span>Profile Photo (Optional)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-sm"
                />
              </label>
            </div>

            <ActionFeedback {...feedback('create')} />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => { clear(); setShowAdd(false) }}
                className="min-h-[44px] px-4 rounded-xl border border-[#E5EAE7] text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] px-5 rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                Create Faculty
              </button>
            </div>
          </ActionForm>
        </div>
      )}

      {/* Edit / Password Modal */}
      {selectedFac && modalMode === 'edit' && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <ActionForm onClear={clear}
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl border border-[#E5EAE7] max-w-lg w-full p-6 space-y-4"
          >
            <h2 className="font-bold text-lg text-[#145A43]">Edit Faculty: {selectedFac.full_name}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <label className="field-caption"><span>Surname</span><input required
                value={editForm.surname || ''}
                onChange={(e) => setEditForm((p) => ({ ...p, surname: e.target.value }))}
                className="min-h-[42px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>First Name</span><input required
                value={editForm.first_name || ''}
                onChange={(e) => setEditForm((p) => ({ ...p, first_name: e.target.value }))}
                className="min-h-[42px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Middle Name</span><input required
                value={editForm.middle_name || ''}
                onChange={(e) => setEditForm((p) => ({ ...p, middle_name: e.target.value }))}
                className="min-h-[42px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Mobile Number (10 digits)</span><input
                required
                maxLength={10}
                pattern="[0-9]{10}"
                title="Enter a 10-digit mobile number."
                value={editForm.mobile_number || ''}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, mobile_number: e.target.value.replace(/\D/g, '') }))
                }
                className="min-h-[42px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Email ID (Optional)</span><input
                type="email"
                value={editForm.email || ''}
                onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))}
                className="min-h-[42px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Designation</span><input
                value={editForm.designation || ''}
                onChange={(e) => setEditForm((p) => ({ ...p, designation: e.target.value }))}
                className="min-h-[42px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Department</span><input
                value={editForm.department || ''}
                onChange={(e) => setEditForm((p) => ({ ...p, department: e.target.value }))}
                className="min-h-[42px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              <label className="field-caption"><span>Qualification</span><input
                value={editForm.qualification || ''}
                onChange={(e) => setEditForm((p) => ({ ...p, qualification: e.target.value }))}
                className="min-h-[42px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
            </div>
            <ActionFeedback {...feedback('edit')} />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => { clear(); setModalMode(null) }}
                className="min-h-[42px] px-4 rounded-xl border border-[#E5EAE7] text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[42px] px-5 rounded-xl bg-[#145A43] text-white text-sm font-semibold cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </ActionForm>
        </div>
      )}

      {selectedFac && modalMode === 'password' && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <ActionForm onClear={clear}
            onSubmit={handleResetPassword}
            className="bg-white rounded-2xl border border-[#E5EAE7] max-w-md w-full p-6 space-y-4"
          >
            <h2 className="font-bold text-lg text-[#145A43]">
              Reset Password: {selectedFac.full_name}
            </h2>
            <label className="field-caption"><span>New Password (min 8 chars)</span><input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
            /></label>
            <ActionFeedback {...feedback('password')} />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => { clear(); setModalMode(null) }}
                className="min-h-[42px] px-4 rounded-xl border border-[#E5EAE7] text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[42px] px-5 rounded-xl bg-[#145A43] text-white text-sm font-semibold cursor-pointer"
              >
                Update Password
              </button>
            </div>
          </ActionForm>
        </div>
      )}
    </div>
  )
}
