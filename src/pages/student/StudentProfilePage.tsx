import { ActionForm, ActionFeedback, useActionFeedback } from '@/components/ActionForm'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, KeyRound, Loader2, Lock, Save } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'

export function StudentProfilePage() {
  const { student, refreshProfile } = useAuth()
  const [busy, setBusy] = useState(false)
  const { clear, report, feedback } = useActionFeedback()
  const [newPassword, setNewPassword] = useState('')

  const [form, setForm] = useState({
    surname: student?.surname ?? '',
    student_name: student?.student_name ?? '',
    father_name: student?.father_name ?? '',
    current_semester: String(student?.current_semester ?? 1),
    roll_number: student?.roll_number ?? '',
    email: student?.email ?? '',
    mobile_number: student?.mobile_number ?? '',
    address: student?.address ?? '',
    village_city: student?.village_city ?? '',
    guardian_name: student?.guardian_name ?? '',
    guardian_mobile: student?.guardian_mobile ?? '',
  })

  if (!student) return null
  const isGraduated = student.status === 'graduated'

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    if (!student || isGraduated) return
    clear()

    if (
      !form.surname.trim() ||
      !form.student_name.trim() ||
      !form.father_name.trim() ||
      !form.address.trim() ||
      !form.village_city.trim() ||
      !form.guardian_name.trim()
    ) {
      report('profile', 'Please fill all required profile fields (name, address, village/city, and guardian name).')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      report('profile', 'Please enter a valid Email ID.')
      return
    }
    if (!/^[0-9]{10}$/.test(form.mobile_number.trim())) {
      report('profile', 'Mobile Number must be exactly 10 digits.')
      return
    }
    if (!/^[0-9]{10}$/.test(form.guardian_mobile.trim())) {
      report('profile', 'Guardian Mobile Number must be exactly 10 digits.')
      return
    }

    setBusy(true)
    const { error } = await supabase
      .from('students')
      .update({
        surname: form.surname.trim(),
        student_name: form.student_name.trim(),
        father_name: form.father_name.trim(),
        current_semester: Number(form.current_semester),
        roll_number: form.roll_number.trim() || null,
        email: form.email.trim(),
        mobile_number: form.mobile_number.trim(),
        address: form.address.trim(),
        village_city: form.village_city.trim(),
        guardian_name: form.guardian_name.trim(),
        guardian_mobile: form.guardian_mobile.trim(),
      })
      .eq('id', student.id)

    setBusy(false)
    if (error) {
      report('profile', error.message)
      return
    }
    await refreshProfile()
    report('profile', 'Profile updated successfully.', true)
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault()
    if (newPassword.length < 8) {
      report('password', 'Password must be at least 8 characters.')
      return
    }
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    setBusy(false)
    if (error) report('password', error.message)
    else {
      setNewPassword('')
      report('password', 'Password changed successfully.', true)
    }
  }

  return (
    <div className="portal-page">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          to="/student"
          className="crumb inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Dashboard
        </Link>

        <h1 className="text-2xl font-bold text-[#145A43]">My Student Profile</h1>

        {isGraduated && (
          <div className="rounded-xl bg-slate-100 border border-slate-300 px-4 py-3 text-sm text-slate-800 flex items-center gap-2">
            <Lock className="h-4 w-4" />
            Graduated Account — Read-Only Access (Profile editing is disabled).
          </div>
        )}

        <div className="flow-block field-grid grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs sm:text-sm">
          <div>
            <p className="text-[#52635D]">Student ID</p>
            <p className="font-bold text-[#145A43]">{student.student_id || '—'}</p>
          </div>
          <div>
            <p className="text-[#52635D]">Enrollment No.</p>
            <p className="font-bold">{student.enrollment_number || '—'}</p>
          </div>
          <div>
            <p className="text-[#52635D]">Admission Year</p>
            <p className="font-bold">{student.admission_year}</p>
          </div>
          <div>
            <p className="text-[#52635D]">Account Status</p>
            <p className="font-bold capitalize">{student.status}</p>
          </div>
        </div>

        <ActionForm onClear={clear} onSubmit={handleSave} className="flow-block space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <label className="field-caption"><span>Surname</span><input
              disabled={isGraduated}
              required value={form.surname}
              onChange={(e) => setForm((p) => ({ ...p, surname: e.target.value }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 disabled:bg-[#F7F9F8]"
            /></label>
            <label className="field-caption"><span>Student Name</span><input
              disabled={isGraduated}
              required value={form.student_name}
              onChange={(e) => setForm((p) => ({ ...p, student_name: e.target.value }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 disabled:bg-[#F7F9F8]"
            /></label>
            <label className="field-caption"><span>Father's Name</span><input
              disabled={isGraduated}
              required value={form.father_name}
              onChange={(e) => setForm((p) => ({ ...p, father_name: e.target.value }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 disabled:bg-[#F7F9F8]"
            /></label>
            <label className="field-caption"><span>Semester</span><select
              disabled={isGraduated}
              value={form.current_semester}
              onChange={(e) => setForm((p) => ({ ...p, current_semester: e.target.value }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 bg-white disabled:bg-[#F7F9F8]"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={String(s)}>Semester {s}</option>
              ))}
            </select></label>
            <label className="field-caption"><span>Roll Number</span><input
              disabled={isGraduated}
              value={form.roll_number}
              onChange={(e) => setForm((p) => ({ ...p, roll_number: e.target.value }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 disabled:bg-[#F7F9F8]"
            /></label>
            <label className="field-caption"><span>Mobile Number</span><input
              disabled={isGraduated}
              required pattern="[0-9]{10}" title="Enter a 10-digit mobile number."  value={form.mobile_number}
              maxLength={10}
              onChange={(e) => setForm((p) => ({ ...p, mobile_number: e.target.value.replace(/\D/g, '') }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 disabled:bg-[#F7F9F8]"
            /></label>
            <label className="field-caption"><span>Email ID</span><input
              disabled={isGraduated}
              type="email"
              required value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 sm:col-span-2 disabled:bg-[#F7F9F8]"
            /></label>
            <label className="field-caption"><span>Village / City</span><input
              disabled={isGraduated}
              required value={form.village_city}
              onChange={(e) => setForm((p) => ({ ...p, village_city: e.target.value }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 disabled:bg-[#F7F9F8]"
            /></label>
            <label className="field-caption"><span>Residential Address</span><textarea
              disabled={isGraduated}
              rows={2}
              required value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              className="rounded-xl border border-[#E5EAE7] p-3 sm:col-span-3 disabled:bg-[#F7F9F8]"
            /></label>
            <label className="field-caption"><span>Guardian Name</span><input
              disabled={isGraduated}
              required value={form.guardian_name}
              onChange={(e) => setForm((p) => ({ ...p, guardian_name: e.target.value }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 sm:col-span-2 disabled:bg-[#F7F9F8]"
            /></label>
            <label className="field-caption"><span>Guardian Mobile</span><input
              disabled={isGraduated}
              required pattern="[0-9]{10}" title="Enter a 10-digit mobile number."  value={form.guardian_mobile}
              maxLength={10}
              onChange={(e) => setForm((p) => ({ ...p, guardian_mobile: e.target.value.replace(/\D/g, '') }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 disabled:bg-[#F7F9F8]"
            /></label>
          </div>

          <ActionFeedback {...feedback('profile')} />
          {!isGraduated && (
            <button
              type="submit"
              disabled={busy}
              className="min-h-[44px] px-5 rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Profile
            </button>
          )}
        </ActionForm>

        <ActionForm onClear={clear}
          onSubmit={handleChangePassword}
          className="flow-block space-y-3"
        >
          <h2 className="font-bold text-base flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#145A43]" />
            Change Password
          </h2>
          <div className="flex flex-wrap gap-2">
            <label className="field-caption"><span>New Password (min 8 chars)</span><input
              type="password"
              minLength={8}
              required value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="flex-1 min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
            /></label>
            <ActionFeedback {...feedback('password')} />
            <button
              type="submit"
              disabled={busy}
              className="min-h-[44px] px-5 rounded-xl bg-[#145A43] text-white text-sm font-semibold cursor-pointer"
            >
              Update Password
            </button>
          </div>
        </ActionForm>
      </div>
    </div>
  )
}
