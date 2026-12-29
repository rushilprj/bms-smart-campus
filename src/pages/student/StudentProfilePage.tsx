import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, KeyRound, Loader2, Lock, Save } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'

export function StudentProfilePage() {
  const { student, refreshProfile } = useAuth()
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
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
    setMsg(null)

    if (
      !form.surname.trim() ||
      !form.student_name.trim() ||
      !form.father_name.trim() ||
      !form.address.trim() ||
      !form.village_city.trim() ||
      !form.guardian_name.trim()
    ) {
      setMsg('Please fill all required profile fields (name, address, village/city, and guardian name).')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setMsg('Please enter a valid Email ID.')
      return
    }
    if (!/^[0-9]{10}$/.test(form.mobile_number.trim())) {
      setMsg('Mobile Number must be exactly 10 digits.')
      return
    }
    if (!/^[0-9]{10}$/.test(form.guardian_mobile.trim())) {
      setMsg('Guardian Mobile Number must be exactly 10 digits.')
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
      setMsg(error.message)
      return
    }
    await refreshProfile()
    setMsg('Profile updated successfully.')
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault()
    if (newPassword.length < 8) {
      setMsg('Password must be at least 8 characters.')
      return
    }
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    setBusy(false)
    if (error) setMsg(error.message)
    else {
      setNewPassword('')
      setMsg('Password changed successfully.')
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F9F8] text-[#202B27] p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          to="/student"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Student Dashboard
        </Link>

        <h1 className="text-2xl font-bold text-[#145A43]">My Student Profile</h1>

        {isGraduated && (
          <div className="rounded-xl bg-slate-100 border border-slate-300 px-4 py-3 text-sm text-slate-800 flex items-center gap-2">
            <Lock className="h-4 w-4" />
            Graduated Account — Read-Only Access (Profile editing is disabled).
          </div>
        )}

        {msg && (
          <div className="rounded-xl bg-[#FAF9F5] border border-[#C8A45D] px-4 py-3 text-sm text-[#083D30]">
            {msg}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-[#E5EAE7] p-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs sm:text-sm">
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

        <form onSubmit={handleSave} className="bg-white rounded-2xl border border-[#E5EAE7] p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <input
              disabled={isGraduated}
              value={form.surname}
              onChange={(e) => setForm((p) => ({ ...p, surname: e.target.value }))}
              placeholder="Surname"
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 disabled:bg-[#F7F9F8]"
            />
            <input
              disabled={isGraduated}
              value={form.student_name}
              onChange={(e) => setForm((p) => ({ ...p, student_name: e.target.value }))}
              placeholder="Student Name"
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 disabled:bg-[#F7F9F8]"
            />
            <input
              disabled={isGraduated}
              value={form.father_name}
              onChange={(e) => setForm((p) => ({ ...p, father_name: e.target.value }))}
              placeholder="Father's Name"
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 disabled:bg-[#F7F9F8]"
            />
            <select
              disabled={isGraduated}
              value={form.current_semester}
              onChange={(e) => setForm((p) => ({ ...p, current_semester: e.target.value }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 bg-white disabled:bg-[#F7F9F8]"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={String(s)}>Semester {s}</option>
              ))}
            </select>
            <input
              disabled={isGraduated}
              value={form.roll_number}
              onChange={(e) => setForm((p) => ({ ...p, roll_number: e.target.value }))}
              placeholder="Roll Number"
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 disabled:bg-[#F7F9F8]"
            />
            <input
              disabled={isGraduated}
              value={form.mobile_number}
              maxLength={10}
              onChange={(e) => setForm((p) => ({ ...p, mobile_number: e.target.value.replace(/\D/g, '') }))}
              placeholder="Mobile Number"
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 disabled:bg-[#F7F9F8]"
            />
            <input
              disabled={isGraduated}
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="Email ID"
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 sm:col-span-2 disabled:bg-[#F7F9F8]"
            />
            <input
              disabled={isGraduated}
              value={form.village_city}
              onChange={(e) => setForm((p) => ({ ...p, village_city: e.target.value }))}
              placeholder="Village / City"
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 disabled:bg-[#F7F9F8]"
            />
            <textarea
              disabled={isGraduated}
              rows={2}
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              placeholder="Residential Address"
              className="rounded-xl border border-[#E5EAE7] p-3 sm:col-span-3 disabled:bg-[#F7F9F8]"
            />
            <input
              disabled={isGraduated}
              value={form.guardian_name}
              onChange={(e) => setForm((p) => ({ ...p, guardian_name: e.target.value }))}
              placeholder="Guardian Name"
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 sm:col-span-2 disabled:bg-[#F7F9F8]"
            />
            <input
              disabled={isGraduated}
              value={form.guardian_mobile}
              maxLength={10}
              onChange={(e) => setForm((p) => ({ ...p, guardian_mobile: e.target.value.replace(/\D/g, '') }))}
              placeholder="Guardian Mobile"
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 disabled:bg-[#F7F9F8]"
            />
          </div>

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
        </form>

        <form
          onSubmit={handleChangePassword}
          className="bg-white rounded-2xl border border-[#E5EAE7] p-6 space-y-3"
        >
          <h2 className="font-bold text-base flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#145A43]" />
            Change Password
          </h2>
          <div className="flex flex-wrap gap-2">
            <input
              type="password"
              minLength={8}
              placeholder="New Password (min 8 chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="flex-1 min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
            />
            <button
              type="submit"
              disabled={busy}
              className="min-h-[44px] px-5 rounded-xl bg-[#145A43] text-white text-sm font-semibold cursor-pointer"
            >
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
