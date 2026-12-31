import { ActionForm, ActionFeedback } from '@/components/ActionForm'
import { useEffect, useMemo, useState, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  RotateCcw,
  Upload,
} from 'lucide-react'
import { extractEdgeFunctionError, supabase } from '@/lib/supabase'
import { uploadPublicFile } from '@/lib/storage'
import { PhotoCropModal } from '@/components/registration/PhotoCropModal'
import { PageMeta } from '@/components/seo/PageMeta'
import type { Database } from '@/types/database'

type CourseRow = Database['public']['Tables']['courses']['Row']
type SemesterRow = Database['public']['Tables']['semesters']['Row']

const DRAFT_KEY = 'bms_student_reg_draft_v1'

interface RegistrationDraft {
  step: number
  surname: string
  student_name: string
  father_name: string
  date_of_birth: string
  gender: string
  category: string
  blood_group: string
  pwd: string
  course_id: string
  admission_year: string
  current_semester: string
  enrollment_number: string
  roll_number: string
  email: string
  mobile_number: string
  address: string
  village_city: string
  taluka: string
  district: string
  state: string
  pin_code: string
  guardian_name: string
  guardian_relationship: string
  guardian_mobile: string
  photo_data_url?: string
}

const INITIAL_DRAFT: RegistrationDraft = {
  step: 1,
  surname: '',
  student_name: '',
  father_name: '',
  date_of_birth: '',
  gender: '',
  category: '',
  blood_group: '',
  pwd: '',
  course_id: '',
  admission_year: String(new Date().getFullYear()),
  current_semester: '1',
  enrollment_number: '',
  roll_number: '',
  email: '',
  mobile_number: '',
  address: '',
  village_city: '',
  taluka: '',
  district: '',
  state: 'Gujarat',
  pin_code: '',
  guardian_name: '',
  guardian_relationship: '',
  guardian_mobile: '',
}

const STEP_TITLES = [
  'Personal Information',
  'Academic Information',
  'Contact Information',
  'Residential Address',
  'Guardian Information',
  'Account Security',
  'Preview & Submit',
]

const GENDER_OPTIONS = ['Male', 'Female', 'Other', 'Prefer not to say']
const CATEGORY_OPTIONS = ['General', 'EWS', 'SEBC', 'SC', 'ST']
const BLOOD_GROUP_OPTIONS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown']
const RELATION_OPTIONS = ['Father', 'Mother', 'Brother', 'Sister', 'Uncle', 'Aunt', 'Other']
const ALLOWED_MIME = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
const MAX_PHOTO_BYTES = 2 * 1024 * 1024

function getPasswordStrength(pw: string): { label: string; score: number; color: string } {
  let score = 0
  if (pw.length >= 8) score += 1
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1
  if (/[0-9]/.test(pw)) score += 1
  if (/[^A-Za-z0-9]/.test(pw)) score += 1

  if (score <= 1) return { label: 'Weak', score, color: 'bg-red-500' }
  if (score === 2) return { label: 'Fair', score, color: 'bg-amber-500' }
  if (score === 3) return { label: 'Good', score, color: 'bg-emerald-500' }
  return { label: 'Strong', score, color: 'bg-[#145A43]' }
}

export function StudentRegisterPage() {
  const [form, setForm] = useState<RegistrationDraft>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY)
      if (saved) {
        return { ...INITIAL_DRAFT, ...(JSON.parse(saved) as Partial<RegistrationDraft>) }
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_DRAFT
  })

  const [hasSavedDraft, setHasSavedDraft] = useState(() => {
    try {
      return Boolean(localStorage.getItem(DRAFT_KEY))
    } catch {
      return false
    }
  })

  const [courses, setCourses] = useState<CourseRow[]>([])
  const [semesters, setSemesters] = useState<SemesterRow[]>([])
  const [catalogMessage, setCatalogMessage] = useState('')
  const [catalogVersion, setCatalogVersion] = useState(0)
  const [rawPhotoFile, setRawPhotoFile] = useState<File | null>(null)
  const [croppedPhotoFile, setCroppedPhotoFile] = useState<File | null>(null)
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(
    () => form.photo_data_url || null
  )

  useEffect(() => {
    if (form.photo_data_url && !croppedPhotoFile) {
      fetch(form.photo_data_url)
        .then((res) => res.blob())
        .then((blob) => {
          setCroppedPhotoFile(new File([blob], 'profile-photo.jpg', { type: 'image/jpeg' }))
        })
        .catch(() => {
          // ignore invalid saved data URL
        })
    }
  }, [form.photo_data_url, croppedPhotoFile])

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submittedApp, setSubmittedApp] = useState<{
    application_id: string
    created_at: string
  } | null>(null)

  useEffect(() => {
    let cancelled = false
    setCatalogMessage('')
    supabase
      .from('courses')
      .select('*')
      .eq('is_active', true)
      .order('code')
      .then(({ data, error }) => {
        if (cancelled) return
        const list = data ?? []
        setCourses(list)
        if (error || !list.length) {
          setCatalogMessage(error ? 'Could not load courses. Check your connection.' : 'No active courses are available. Contact the college.')
        } else {
          setForm(prev => list.some(course => course.id === prev.course_id)
            ? prev : { ...prev, course_id: list[0].id, current_semester: '' })
        }
      })
    return () => { cancelled = true }
  }, [catalogVersion])

  useEffect(() => {
    let cancelled = false
    setSemesters([])
    if (!courses.some(c => c.id === form.course_id)) return
    setCatalogMessage('')
    supabase
      .from('semesters')
      .select('*')
      .eq('course_id', form.course_id)
      .eq('is_active', true)
      .order('semester_number')
      .then(({ data, error }) => {
        if (cancelled) return
        const available = data ?? []
        setSemesters(available)
        if (error || !available.length) {
          setCatalogMessage(error ? 'Could not load semesters. Check your connection.' : 'This course has no active semesters. Contact the college.')
        } else {
          setForm(prev => prev.course_id !== form.course_id || available.some(s => String(s.semester_number) === prev.current_semester)
            ? prev : { ...prev, current_semester: String(available[0].semester_number) })
        }
      })
    return () => { cancelled = true }
  }, [courses, form.course_id])

  // Auto-save draft (never saves password!)
  useEffect(() => {
    if (submittedApp) return
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(form))
    } catch {
      // ignore storage errors
    }
  }, [form, submittedApp])

  const fullNamePreview = useMemo(
    () => [form.surname, form.student_name, form.father_name].filter(Boolean).join(' ').trim(),
    [form.surname, form.student_name, form.father_name]
  )

  const selectedCourse = courses.find((c) => c.id === form.course_id)
  const validSemester = selectedCourse && semesters.some(sem =>
    sem.course_id === selectedCourse.id && String(sem.semester_number) === form.current_semester)
  const strength = getPasswordStrength(password)

  function updateField<K extends keyof RegistrationDraft>(key: K, value: RegistrationDraft[K]) {
    if (key === 'step') setError(null)
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleStartFresh() {
    try {
      localStorage.removeItem(DRAFT_KEY)
    } catch {
      // ignore
    }
    setForm({
      ...INITIAL_DRAFT,
      course_id: courses[0]?.id ?? '',
    })
    setCroppedPhotoFile(null)
    setPhotoPreviewUrl(null)
    setPassword('')
    setConfirmPassword('')
    setHasSavedDraft(false)
    setError(null)
  }

  function handlePhotoSelect(e: ChangeEvent<HTMLInputElement>) {
    setError(null)
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (!ALLOWED_MIME.includes(file.type)) {
      setError('Profile photo must be JPG, JPEG, PNG, or WebP.')
      return
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setError('Profile photo must be 2 MB or smaller.')
      return
    }
    setRawPhotoFile(file)
  }

  async function validateAndNext() {
    setError(null)
    const s = form.step

    if (s === 1) {
      if (
        !form.surname.trim() ||
        !form.student_name.trim() ||
        !form.father_name.trim() ||
        !form.date_of_birth ||
        !form.gender ||
        !form.category
      ) {
        setError('Please fill all required personal information fields.')
        return
      }
    } else if (s === 2) {
      if (!validSemester || !form.admission_year) {
        setError('Please select Course, Admission Year, and Current Semester.')
        return
      }
    } else if (s === 3) {
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
      const mobileOk = /^[0-9]{10}$/.test(form.mobile_number.trim())
      if (!emailOk) {
        setError('Please enter a valid Email ID.')
        return
      }
      if (!mobileOk) {
        setError('Mobile Number must be exactly 10 digits.')
        return
      }

      setSubmitting(true)
      const { data: dupRaw, error: dupErr } = await supabase.rpc('check_student_uniqueness', {
        p_email: form.email.trim(),
        p_mobile: form.mobile_number.trim(),
        p_enrollment: form.enrollment_number.trim() || undefined,
      })
      setSubmitting(false)
      if (dupErr) {
        setError('Unable to verify uniqueness right now. Please try again.')
        return
      }
      const dup = dupRaw as unknown as { ok: boolean; error?: string } | null
      if (!dup?.ok) {
        setError(dup?.error || 'Could not confirm that your details are available. Check your email, mobile and enrollment number.')
        return
      }
    } else if (s === 4) {
      if (
        !form.address.trim() ||
        !form.village_city.trim() ||
        !form.taluka.trim() ||
        !form.district.trim() ||
        !form.state.trim()
      ) {
        setError('Please fill all residential address fields.')
        return
      }
      if (!/^[0-9]{6}$/.test(form.pin_code.trim())) {
        setError('PIN Code must be exactly 6 digits.')
        return
      }
    } else if (s === 5) {
      if (!form.guardian_name.trim() || !form.guardian_relationship) {
        setError('Please enter Guardian Name and Relationship.')
        return
      }
      if (!/^[0-9]{10}$/.test(form.guardian_mobile.trim())) {
        setError('Guardian Mobile Number must be exactly 10 digits.')
        return
      }
    } else if (s === 6) {
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.')
        return
      }
      if (password !== confirmPassword) {
        setError('Password and Confirm Password do not match.')
        return
      }
    }

    updateField('step', Math.min(7, s + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmitRegistration() {
    if (!validSemester) {
      setError('Check that your course and semester are available in Step 2.')
      return
    }
    if (password.length < 8 || password !== confirmPassword) {
      setError('Please verify your Password in Step 6.')
      return
    }

    setSubmitting(true)
    setError(null)

    // The existing student record uses a non-null text column.
    let photoUrl = ''
    if (croppedPhotoFile) {
      const photoUp = await uploadPublicFile('student-photos', 'registrations', croppedPhotoFile)
      if (!photoUp.url) {
        setSubmitting(false)
        setError(photoUp.error || 'Failed to upload profile photo.')
        return
      }
      photoUrl = photoUp.url
    }

    // 2. Call register-student Edge Function
    const { data, error: fnErr } = await supabase.functions.invoke('register-student', {
      body: {
        surname: form.surname.trim(),
        student_name: form.student_name.trim(),
        father_name: form.father_name.trim(),
        date_of_birth: form.date_of_birth,
        gender: form.gender,
        category: form.category,
        blood_group: form.blood_group || null,
        pwd: form.pwd === 'Yes' ? true : form.pwd === 'No' ? false : null,
        profile_photo_url: photoUrl,
        course_id: form.course_id,
        admission_year: Number(form.admission_year),
        current_semester: Number(form.current_semester),
        enrollment_number: form.enrollment_number.trim() || null,
        roll_number: form.roll_number.trim() || null,
        email: form.email.trim(),
        mobile_number: form.mobile_number.trim(),
        address: form.address.trim(),
        village_city: form.village_city.trim(),
        taluka: form.taluka.trim(),
        district: form.district.trim(),
        state: form.state.trim(),
        pin_code: form.pin_code.trim(),
        guardian_name: form.guardian_name.trim(),
        guardian_relationship: form.guardian_relationship,
        guardian_mobile: form.guardian_mobile.trim(),
        password,
      },
    })

    setSubmitting(false)

    if (fnErr || !data?.ok || !data?.student?.application_id) {
      setError(
        await extractEdgeFunctionError(
          data,
          fnErr,
          'Registration failed. Please check your details.'
        )
      )
      return
    }

    try {
      localStorage.removeItem(DRAFT_KEY)
    } catch {
      // ignore
    }

    setSubmittedApp({
      application_id: data.student.application_id,
      created_at: data.student.created_at,
    })
  }

  const pageMeta = (
    <PageMeta
      title="New Student Registration (B.R.S.) | BM SHAH ZILIYA"
      description="Apply online for the Bachelor of Rural Studies (B.R.S.) programme at BM SHAH ZILIYA through the 7-step student registration portal."
    />
  )

  if (submittedApp) {
    return (
      <main className="min-h-screen bg-[#F7F9F8] flex items-center justify-center p-4">
        {pageMeta}
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#E5EAE7] p-6 sm:p-8 shadow-sm text-center space-y-5">
          <div className="h-14 w-14 mx-auto rounded-full bg-emerald-50 text-[#145A43] flex items-center justify-center">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl font-bold text-[#145A43]">
              Registration Submitted Successfully!
            </h1>
            <p className="text-sm text-[#52635D]">
              Your registration has been submitted. Please wait for HOD approval.
            </p>
          </div>

          <div className="bg-[#FAF9F5] border border-[#E5EAE7] rounded-xl p-4 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#52635D]">Application ID</span>
              <span className="font-bold text-[#145A43]">{submittedApp.application_id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52635D]">Status</span>
              <span className="font-semibold text-amber-700">🟡 Pending Approval</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52635D]">Submission Date</span>
              <span className="font-medium text-[#202B27]">
                {new Date(submittedApp.created_at).toLocaleDateString('en-IN')}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <Link
              to="/registration-status"
              className="w-full min-h-[44px] rounded-xl bg-[#145A43] hover:bg-[#083D30] text-white font-semibold text-sm flex items-center justify-center"
            >
              Check Application Status
            </Link>
            <Link
              to="/login/student"
              className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] text-[#202B27] font-semibold text-sm flex items-center justify-center"
            >
              Back to Login
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="b-form min-h-screen bg-[#F7F9F8] text-[#202B27] py-6 sm:py-10 px-4">
      {pageMeta}
      {rawPhotoFile && (
        <PhotoCropModal
          file={rawPhotoFile}
          onCancel={() => setRawPhotoFile(null)}
          onCropped={(file, url) => {
            setCroppedPhotoFile(file)
            setPhotoPreviewUrl(url)
            updateField('photo_data_url', url)
            setRawPhotoFile(null)
          }}
        />
      )}

      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/login/student"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] min-h-[44px]"
          >
            <ArrowLeft className="h-4 w-4" />
            Student Login
          </Link>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#FAF9F5] border border-[#C8A45D]/50 text-[#083D30]">
            Step {form.step} of 7
          </span>
        </div>

        {hasSavedDraft && (
          <div className="bg-[#FAF9F5] border border-[#C8A45D]/60 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="text-[#083D30]">
              Saved registration draft loaded on this device.
            </span>
            <button
              type="button"
              onClick={handleStartFresh}
              className="inline-flex items-center gap-1 font-semibold text-[#145A43] hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Start Fresh
            </button>
          </div>
        )}

        {/* Progress Bar */}
        <ActionForm key={form.step} onSubmit={() => {
          if (submitting) return
          const finalStep = form.step === 7
          void (finalStep ? handleSubmitRegistration() : validateAndNext()).catch(() => {
            setSubmitting(false)
            setError(finalStep
              ? 'Submission could not be confirmed. Check your application status before trying again.'
              : 'Could not verify your details. Check your connection and try again.')
          })
        }} className="flow-block space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h1 className="text-lg sm:text-xl font-bold text-[#145A43]">
                {STEP_TITLES[form.step - 1]}
              </h1>
              <span className="text-xs text-[#52635D]">
                {Math.round((form.step / 7) * 100)}%
              </span>
            </div>
            <div className="h-2 w-full bg-[#EFF3F1] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#145A43] transition-all duration-300"
                style={{ width: `${(form.step / 7) * 100}%` }}
              />
            </div>
          </div>

          {/* STEP 1: Personal Information */}
          {form.step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1 text-sm">
                  <span className="font-medium">01. Surname *</span>
                  <input
                    type="text"
                    required value={form.surname}
                    onChange={(e) => updateField('surname', e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium">02. Student Name *</span>
                  <input
                    type="text"
                    required value={form.student_name}
                    onChange={(e) => updateField('student_name', e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium">03. Father&apos;s Name *</span>
                  <input
                    type="text"
                    required value={form.father_name}
                    onChange={(e) => updateField('father_name', e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                  />
                </label>
              </div>

              {fullNamePreview && (
                <div className="rounded-xl bg-[#FAF9F5] border border-[#E5EAE7] px-3.5 py-2 text-xs sm:text-sm">
                  <span className="text-[#52635D]">Full Name (Auto): </span>
                  <span className="font-bold text-[#145A43]">{fullNamePreview}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 text-sm">
                  <span className="font-medium">04. Date of Birth *</span>
                  <input
                    type="date"
                    required value={form.date_of_birth}
                    onChange={(e) => updateField('date_of_birth', e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium">05. Gender *</span>
                  <select
                    required value={form.gender}
                    onChange={(e) => updateField('gender', e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base bg-white"
                  >
                    <option value="">Select Gender</option>
                    {GENDER_OPTIONS.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium">06. Category *</span>
                  <select
                    required value={form.category}
                    onChange={(e) => updateField('category', e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base bg-white"
                  >
                    <option value="">Select Category</option>
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium">07. Blood Group (Optional)</span>
                  <select
                    value={form.blood_group}
                    onChange={(e) => updateField('blood_group', e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base bg-white"
                  >
                    <option value="">Select Blood Group</option>
                    {BLOOD_GROUP_OPTIONS.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block space-y-1 text-sm">
                <span className="font-medium">08. PwD (Person with Disability — Optional)</span>
                <select
                  value={form.pwd}
                  onChange={(e) => updateField('pwd', e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base bg-white"
                >
                  <option value="">Select</option>
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </label>

              <div className="space-y-2 text-sm">
                <span className="font-medium block">
                  09. Profile Photo (optional) (JPG, JPEG, PNG, WebP · Max 2 MB)
                </span>
                <div className="flex flex-wrap items-center gap-4">
                  {photoPreviewUrl && (
                    <img
                      src={photoPreviewUrl}
                      alt="Profile preview"
                      className="h-20 w-20 rounded-xl object-cover border border-[#E5EAE7]"
                    />
                  )}
                  <label className="min-h-[44px] px-4 rounded-xl border border-[#145A43] text-[#145A43] font-semibold inline-flex items-center gap-2 cursor-pointer">
                    <Upload className="h-4 w-4" />
                    {photoPreviewUrl ? 'Replace Photo' : 'Upload Photo'}
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      onChange={handlePhotoSelect}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Academic Information */}
          {form.step === 2 && (
            <div className="space-y-4">
              <label className="block space-y-1 text-sm">
                <span className="font-medium">10. Course *</span>
                <select
                  required value={form.course_id}
                  onChange={(e) => {
                    const course_id = e.target.value
                    setForm(prev => ({ ...prev, course_id, current_semester: '' }))
                  }}
                  className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base bg-white"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.name} ({c.duration_years} Years)
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 text-sm">
                  <span className="font-medium">11. Admission Year *</span>
                  <input
                    type="number"
                    min="2015"
                    max="2035"
                    required value={form.admission_year}
                    onChange={(e) => updateField('admission_year', e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium">12. Current Semester *</span>
                  <select
                    required value={form.current_semester}
                    onChange={(e) => updateField('current_semester', e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base bg-white"
                  >
                    {semesters.map((sem) => (
                      <option key={sem.id} value={String(sem.semester_number)}>
                        Semester {sem.semester_number} ({sem.academic_year_label})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium">13. Enrollment Number (Optional)</span>
                  <input
                    type="text"
                    value={form.enrollment_number}
                    onChange={(e) => updateField('enrollment_number', e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium">14. Roll Number (Optional)</span>
                  <input
                    type="text"
                    value={form.roll_number}
                    onChange={(e) => updateField('roll_number', e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                  />
                </label>
              </div>
            </div>
          )}

          {/* STEP 3: Contact Information */}
          {form.step === 3 && (
            <div className="space-y-4">
              <label className="block space-y-1 text-sm">
                <span className="font-medium">15. Email ID *</span>
                <input
                  type="email"
                  required value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                />
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">16. Mobile Number (10 Digits) *</span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  required pattern="[0-9]{10}" title="Enter a 10-digit mobile number."  value={form.mobile_number}
                  onChange={(e) => updateField('mobile_number', e.target.value.replace(/\D/g, ''))}
                  className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                />
              </label>
              <p className="text-xs text-[#52635D] bg-[#FAF9F5] border border-[#E5EAE7] rounded-xl p-3">
                No OTP required. HOD will manually verify your contact details before approving your account.
              </p>
            </div>
          )}

          {/* STEP 4: Residential Address */}
          {form.step === 4 && (
            <div className="space-y-4">
              <label className="block space-y-1 text-sm">
                <span className="font-medium">17. Address *</span>
                <textarea
                  rows={3}
                  required value={form.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  className="w-full rounded-xl border border-[#E5EAE7] p-3 text-base"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 text-sm">
                  <span className="font-medium">18. Village / City *</span>
                  <input
                    type="text"
                    required value={form.village_city}
                    onChange={(e) => updateField('village_city', e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium">19. Taluka *</span>
                  <input
                    type="text"
                    required value={form.taluka}
                    onChange={(e) => updateField('taluka', e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium">20. District *</span>
                  <input
                    type="text"
                    required value={form.district}
                    onChange={(e) => updateField('district', e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium">21. State *</span>
                  <input
                    type="text"
                    required value={form.state}
                    onChange={(e) => updateField('state', e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                  />
                </label>
                <label className="space-y-1 text-sm sm:col-span-2">
                  <span className="font-medium">22. PIN Code (6 Digits) *</span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={6}
                    required pattern="[0-9]{6}" title="Enter a six-digit PIN code." value={form.pin_code}
                    onChange={(e) => updateField('pin_code', e.target.value.replace(/\D/g, ''))}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                  />
                </label>
              </div>
            </div>
          )}

          {/* STEP 5: Guardian Information */}
          {form.step === 5 && (
            <div className="space-y-4">
              <label className="block space-y-1 text-sm">
                <span className="font-medium">23. Guardian Name *</span>
                <input
                  type="text"
                  required value={form.guardian_name}
                  onChange={(e) => updateField('guardian_name', e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                />
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">24. Relationship *</span>
                <select
                  required value={form.guardian_relationship}
                  onChange={(e) => updateField('guardian_relationship', e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base bg-white"
                >
                  <option value="">Select Relationship</option>
                  {RELATION_OPTIONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">25. Guardian Mobile Number (10 Digits) *</span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  required pattern="[0-9]{10}" title="Enter a 10-digit mobile number."  value={form.guardian_mobile}
                  onChange={(e) => updateField('guardian_mobile', e.target.value.replace(/\D/g, ''))}
                  className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                />
              </label>
            </div>
          )}

          {/* STEP 6: Account Security */}
          {form.step === 6 && (
            <div className="space-y-4">
              <div className="space-y-1.5 text-sm">
                <label className="font-medium block">26. Password (Min 8 Characters) *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required minLength={8} aria-label="Password" value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] pl-3 pr-12 text-base"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-[#52635D]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {password && (
                  <div className="space-y-1 pt-1">
                    <div className="flex gap-1 h-1.5">
                      {[1, 2, 3, 4].map((idx) => (
                        <div
                          key={idx}
                          className={`flex-1 rounded-full ${
                            idx <= strength.score ? strength.color : 'bg-[#EFF3F1]'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-[#52635D]">
                      Strength: <span className="font-semibold">{strength.label}</span>
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-1.5 text-sm">
                <label className="font-medium block">27. Confirm Password *</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required minLength={8} aria-label="Confirm password" value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                />
                {confirmPassword && confirmPassword !== password && (
                  <p className="text-xs text-red-600">Passwords do not match.</p>
                )}
              </div>
            </div>
          )}

          {/* STEP 7: Preview & Submit */}
          {form.step === 7 && (
            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-[#FAF9F5] border border-[#E5EAE7]">
                {photoPreviewUrl && (
                  <img
                    src={photoPreviewUrl}
                    alt="Profile"
                    className="h-16 w-16 rounded-xl object-cover border border-[#E5EAE7]"
                  />
                )}
                <div>
                  <p className="font-bold text-base text-[#145A43]">{fullNamePreview}</p>
                  <p className="text-xs text-[#52635D]">
                    {selectedCourse?.code} · Semester {form.current_semester} · Admission {form.admission_year}
                  </p>
                </div>
              </div>

              <PreviewSection title="Personal Information" onEdit={() => updateField('step', 1)}>
                <p>DOB: {form.date_of_birth} · Gender: {form.gender} · Category: {form.category}</p>
                <p>Blood Group: {form.blood_group || '—'} · PwD: {form.pwd || '—'}</p>
              </PreviewSection>

              <PreviewSection title="Academic Information" onEdit={() => updateField('step', 2)}>
                <p>Course: {selectedCourse?.code} — {selectedCourse?.name}</p>
                <p>Enrollment: {form.enrollment_number || '—'} · Roll No: {form.roll_number || '—'}</p>
              </PreviewSection>

              <PreviewSection title="Contact & Address" onEdit={() => updateField('step', 3)}>
                <p>Email: {form.email} · Mobile: {form.mobile_number}</p>
                <p>{form.address}, {form.village_city}, {form.taluka}, {form.district}, {form.state} - {form.pin_code}</p>
              </PreviewSection>

              <PreviewSection title="Guardian Information" onEdit={() => updateField('step', 5)}>
                <p>{form.guardian_name} ({form.guardian_relationship}) · {form.guardian_mobile}</p>
              </PreviewSection>
            </div>
          )}

          {catalogMessage && form.step === 2 && (
            <div role="alert" className="action-feedback">
              <span>{catalogMessage}</span>
              <button type="button" onClick={() => setCatalogVersion(v => v + 1)}>Retry</button>
            </div>
          )}
          <ActionFeedback message={error} />
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#E5EAE7]">
            {form.step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setError(null)
                  updateField('step', form.step - 1)
                  window.scrollTo(0, 0)
                }}
                className="min-h-[44px] px-4 rounded-xl border border-[#E5EAE7] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </button>
            ) : (
              <div />
            )}

            {form.step < 7 ? (
              <button
                type="submit"
                disabled={submitting}

                className="min-h-[44px] px-5 rounded-xl bg-[#145A43] hover:bg-[#083D30] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Checking...
                  </>
                ) : (
                  <>
                    {form.step === 6 ? 'Preview Registration' : 'Next'}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}

                className="min-h-[44px] px-6 rounded-xl bg-[#145A43] hover:bg-[#083D30] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Submit Registration
                  </>
                )}
              </button>
            )}
          </div>
        </ActionForm>
      </div>
    </main>
  )
}

function PreviewSection({
  title,
  onEdit,
  children,
}: {
  title: string
  onEdit: () => void
  children: React.ReactNode
}) {
  return (
    <div className="review-section space-y-1">
      <div className="flex items-center justify-between">
        <p className="font-bold text-xs uppercase tracking-wider text-[#145A43]">{title}</p>
        <button
          type="button"
          onClick={() => { onEdit(); window.scrollTo(0, 0) }}
          className="text-xs font-semibold text-[#145A43] inline-flex items-center gap-1 hover:underline cursor-pointer"
        >
          <Edit3 className="h-3.5 w-3.5" />
          Edit
        </button>
      </div>
      <div className="text-[#52635D] text-xs sm:text-sm space-y-0.5">{children}</div>
    </div>
  )
}
