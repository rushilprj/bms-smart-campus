import { ActionForm, ActionFeedback, useActionFeedback } from '@/components/ActionForm'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, KeyRound, Loader2, Save, Upload } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { uploadPublicFile } from '@/lib/storage'

export function FacultyProfilePage() {
  const { faculty, refreshProfile } = useAuth()
  const [busy, setBusy] = useState(false)
  const { clear, report, feedback } = useActionFeedback()
  const [newPassword, setNewPassword] = useState('')

  const [form, setForm] = useState({
    surname: faculty?.surname ?? '',
    first_name: faculty?.first_name ?? '',
    middle_name: faculty?.middle_name ?? '',
    gender: faculty?.gender ?? 'Male',
    date_of_birth: faculty?.date_of_birth ?? '',
    mobile_number: faculty?.mobile_number ?? '',
    email: faculty?.email ?? '',
    qualification: faculty?.qualification ?? '',
    residential_address: faculty?.residential_address ?? '',
    teaching_experience: faculty?.teaching_experience ?? '',
  })

  if (!faculty) return null

  async function handlePhotoChange(file: File | undefined) {
    if (!file || !faculty) return
    setBusy(true)
    clear()
    const up = await uploadPublicFile('faculty-photos', 'profiles', file)
    if (up.url) {
      const { error } = await supabase
        .from('faculty')
        .update({ profile_photo_url: up.url })
        .eq('id', faculty.id)
      if (error) {
        report('photo', error.message)
      } else {
        await refreshProfile()
        report('photo', 'Profile photo updated.', true)
      }
    } else if (up.error) {
      report('photo', up.error)
    }
    setBusy(false)
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    if (!faculty) return
    clear()

    if (!form.surname.trim() || !form.first_name.trim() || !form.middle_name.trim()) {
      report('profile', 'Surname, First Name, and Middle Name are required.')
      return
    }
    if (!/^[0-9]{10}$/.test(form.mobile_number.trim())) {
      report('profile', 'Mobile Number must be exactly 10 digits.')
      return
    }

    setBusy(true)
    const { error } = await supabase
      .from('faculty')
      .update({
        surname: form.surname.trim(),
        first_name: form.first_name.trim(),
        middle_name: form.middle_name.trim(),
        gender: form.gender as typeof faculty.gender,
        date_of_birth: form.date_of_birth || null,
        mobile_number: form.mobile_number.trim(),
        email: form.email.trim() || null,
        qualification: form.qualification.trim() || null,
        residential_address: form.residential_address.trim() || null,
        teaching_experience: form.teaching_experience.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', faculty.id)

    setBusy(false)
    if (error) {
      report('profile', error.message)
      return
    }
    await refreshProfile()
    report('profile', 'Profile updated immediately.', true)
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
          to="/faculty"
          className="crumb inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Dashboard
        </Link>

        <h1 className="text-2xl font-bold text-[#145A43]">My Faculty Profile</h1>

        {/* HOD-Controlled Read-Only Info */}
        <div className="flow-block field-grid grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs sm:text-sm">
          <div>
            <p className="text-[#52635D]">Username</p>
            <p className="font-bold">@{faculty.username}</p>
          </div>
          <div>
            <p className="text-[#52635D]">Designation</p>
            <p className="font-bold">{faculty.designation || '—'}</p>
          </div>
          <div>
            <p className="text-[#52635D]">Department</p>
            <p className="font-bold">{faculty.department || '—'}</p>
          </div>
          <div>
            <p className="text-[#52635D]">Joining Date</p>
            <p className="font-bold">{faculty.joining_date}</p>
          </div>
        </div>

        <ActionForm onClear={clear} onSubmit={handleSave} className="flow-block space-y-4">
          <div className="flex items-center gap-4">
            {faculty.profile_photo_url && (
              <img
                src={faculty.profile_photo_url}
                alt={faculty.full_name || 'Faculty'}
                className="h-16 w-16 rounded-xl object-cover border border-[#E5EAE7]"
              />
            )}
            <label className="min-h-[44px] px-4 rounded-xl border border-[#145A43] text-[#145A43] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
              <Upload className="h-4 w-4" />
              Update Photo
              <input
                type="file"
                accept="image/*"
                onChange={(e) => void handlePhotoChange(e.target.files?.[0])}
                className="hidden"
              />
            </label>
          </div>
<ActionFeedback {...feedback('photo')} />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <label className="field-caption"><span>Surname</span><input
              required
              value={form.surname}
              onChange={(e) => setForm((p) => ({ ...p, surname: e.target.value }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
            /></label>
            <label className="field-caption"><span>First Name</span><input
              required
              value={form.first_name}
              onChange={(e) => setForm((p) => ({ ...p, first_name: e.target.value }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
            /></label>
            <label className="field-caption"><span>Middle Name</span><input
              required
              value={form.middle_name}
              onChange={(e) => setForm((p) => ({ ...p, middle_name: e.target.value }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
            /></label>
            <label className="field-caption"><span>Gender *</span><select
              required
              aria-label="Gender"
              value={form.gender}
              onChange={(e) =>
                setForm((p) => ({ ...p, gender: e.target.value as typeof faculty.gender }))
              }
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 bg-white"
            >
              {(['Male', 'Female', 'Other', 'Prefer not to say'] as const).map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select></label>
            <label className="field-caption"><span>Mobile Number</span><input
              required
              maxLength={10}
              pattern="[0-9]{10}" title="Enter a 10-digit mobile number."  value={form.mobile_number}
              onChange={(e) => setForm((p) => ({ ...p, mobile_number: e.target.value.replace(/\D/g, '') }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
            /></label>
            <label className="field-caption"><span>Email ID</span><input
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
            /></label>
            <label className="field-caption"><span>Date of birth</span><input
              type="date"
              value={form.date_of_birth}
              onChange={(e) => setForm((p) => ({ ...p, date_of_birth: e.target.value }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
            /></label>
            <label className="field-caption"><span>Qualification</span><input
              value={form.qualification}
              onChange={(e) => setForm((p) => ({ ...p, qualification: e.target.value }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
            /></label>
            <label className="field-caption"><span>Teaching Experience</span><input
              value={form.teaching_experience}
              onChange={(e) => setForm((p) => ({ ...p, teaching_experience: e.target.value }))}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 sm:col-span-2"
            /></label>
            <label className="field-caption"><span>Residential Address</span><textarea
              rows={2}
              value={form.residential_address}
              onChange={(e) => setForm((p) => ({ ...p, residential_address: e.target.value }))}
              className="rounded-xl border border-[#E5EAE7] p-3 sm:col-span-3"
            /></label>
          </div>

          <ActionFeedback {...feedback('profile')} />
          <button
            type="submit"
            disabled={busy}
            className="min-h-[44px] px-5 rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Profile
          </button>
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
