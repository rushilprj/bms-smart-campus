import { ActionForm, ActionFeedback } from '@/components/ActionForm'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  SearchCheck,
  XCircle,
} from 'lucide-react'
import { extractEdgeFunctionError, supabase } from '@/lib/supabase'
import { PageMeta } from '@/components/seo/PageMeta'

interface ApplicationRecord {
  id: string
  application_id: string
  student_id: string | null
  full_name: string | null
  surname: string
  student_name: string
  father_name: string
  email: string
  mobile_number: string
  address: string
  village_city: string
  taluka: string
  district: string
  state: string
  pin_code: string
  guardian_name: string
  guardian_mobile: string
  enrollment_number: string | null
  roll_number: string | null
  status: 'pending' | 'approved' | 'rejected' | 'correction_required' | 'active' | 'graduated'
  rejection_reason: string | null
  correction_fields: string[] | null
  correction_note: string | null
  created_at: string
  courses?: { code: string; name: string } | null
  current_semester: number
}

const FIELD_LABELS: Record<string, string> = {
  surname: 'Surname',
  student_name: 'Student Name',
  father_name: "Father's Name",
  email: 'Email ID',
  mobile_number: 'Mobile Number',
  address: 'Address',
  village_city: 'Village / City',
  taluka: 'Taluka',
  district: 'District',
  state: 'State',
  pin_code: 'PIN Code',
  guardian_name: 'Guardian Name',
  guardian_mobile: 'Guardian Mobile Number',
  enrollment_number: 'Enrollment Number',
  roll_number: 'Roll Number',
}

export function RegistrationStatusPage() {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [app, setApp] = useState<ApplicationRecord | null>(null)
  const [correctionValues, setCorrectionValues] = useState<Record<string, string>>({})
  const [resubmitting, setResubmitting] = useState(false)
  const [resubmitDone, setResubmitDone] = useState(false)

  async function handleCheck(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setResubmitDone(false)
    setLoading(true)

    const { data, error: fnErr } = await supabase.functions.invoke('check-application-status', {
      body: { identifier: identifier.trim(), password, action: 'check' },
    })

    setLoading(false)
    if (fnErr || !data?.ok) {
      setError(await extractEdgeFunctionError(data, fnErr, 'Unable to check status.'))
      setApp(null)
      return
    }

    const record = data.student as ApplicationRecord
    setApp(record)

    if (record.status === 'correction_required' && Array.isArray(record.correction_fields)) {
      const initial: Record<string, string> = {}
      const recObj = record as unknown as Record<string, unknown>
      for (const f of record.correction_fields) {
        initial[f] = String(recObj[f] ?? '')
      }
      setCorrectionValues(initial)
    }
  }

  async function handleResubmit(e: FormEvent) {
    e.preventDefault()
    if (!app) return
    setResubmitting(true)
    setError(null)

    const { data, error: fnErr } = await supabase.functions.invoke('check-application-status', {
      body: {
        identifier: identifier.trim(),
        password,
        action: 'resubmit_correction',
        updates: correctionValues,
      },
    })

    setResubmitting(false)
    if (fnErr || !data?.ok) {
      setError(await extractEdgeFunctionError(data, fnErr, 'Unable to resubmit corrections.'))
      return
    }

    setApp(data.student as ApplicationRecord)
    setResubmitDone(true)
  }

  return (
    <main className="min-h-screen bg-white text-[#202B27] py-8 px-4">
      <PageMeta
        title="Check Student Application Status | BM SHAH ZILIYA"
        description="Track your B.R.S. admission registration status, view HOD review updates, or resubmit requested corrections at BM SHAH ZILIYA."
      />
      <div className="max-w-lg mx-auto space-y-5">
        <Link
          to="/login/student"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] min-h-[44px]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Student Login
        </Link>

        <div className="flow-block space-y-5">
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-[#145A43]">Check Application Status</h1>
            <p className="text-sm text-[#52635D]">
              Enter your registered Email ID or Mobile Number and Registration Password.
            </p>
          </div>

          {resubmitDone && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-[#145A43]">
              Corrections submitted! Your application is now back in Pending Approval.
            </div>
          )}

          <ActionForm onClear={() => setError(null)} onSubmit={handleCheck} className="space-y-3.5">
            <label className="field-caption"><span>Email ID or 10-digit Mobile Number</span><input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3.5 text-base"
            /></label>
            <label className="field-caption"><span>Registration Password</span><input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3.5 text-base"
            /></label>
            <ActionFeedback message={!app ? error : null} />
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[46px] rounded-xl bg-[#145A43] hover:bg-[#083D30] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <SearchCheck className="h-4 w-4" />}
              Check Status
            </button>
          </ActionForm>

          {app && (
            <div className="pt-4 border-t border-[#E5EAE7] space-y-4">
              <div className="bg-[#FAF9F5] rounded-xl border border-[#E5EAE7] p-4 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#52635D]">Application ID</span>
                  <span className="font-bold">{app.application_id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52635D]">Applicant</span>
                  <span className="font-semibold">{app.full_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52635D]">Course &amp; Sem</span>
                  <span>
                    {app.courses?.code || 'B.R.S.'} · Sem {app.current_semester}
                  </span>
                </div>
              </div>

              {app.status === 'pending' && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-sm">
                  <Clock className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-amber-900">🟡 Pending HOD Approval</p>
                    <p className="text-amber-800 mt-0.5">
                      Your registration is under review by the HOD. Please check back later.
                    </p>
                  </div>
                </div>
              )}

              {(app.status === 'active' || app.status === 'graduated') && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[#145A43] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-[#083D30]">🟢 Registration Approved</p>
                      <p className="text-[#145A43] mt-0.5">
                        Your permanent Student ID is{' '}
                        <span className="font-bold">{app.student_id}</span>.
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/login/student"
                    className="w-full min-h-[44px] rounded-xl bg-[#145A43] text-white font-semibold flex items-center justify-center"
                  >
                    Go to Student Login
                  </Link>
                </div>
              )}

              {app.status === 'rejected' && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-4 space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <XCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-red-900">🔴 Application Rejected</p>
                      <p className="text-red-800 mt-1">
                        Reason: {app.rejection_reason || 'No reason provided.'}
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/register"
                    className="w-full min-h-[44px] rounded-xl bg-red-600 text-white font-semibold flex items-center justify-center"
                  >
                    Submit New Registration
                  </Link>
                </div>
              )}

              {app.status === 'correction_required' && (
                <ActionForm onClear={() => setError(null)}
                  onSubmit={handleResubmit}
                  className="rounded-xl bg-orange-50 border border-orange-200 p-4 space-y-3 text-sm"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-orange-900">🟠 Correction Required</p>
                      {app.correction_note && (
                        <p className="text-orange-800 mt-0.5">{app.correction_note}</p>
                      )}
                    </div>
                  </div>

                  {Object.keys(correctionValues).map((field) => (
                    <label key={field} className="block space-y-1">
                      <span className="font-semibold text-xs uppercase text-orange-900">
                        {FIELD_LABELS[field] || field}
                      </span>
                      <input
                        type="text"
                        required
                        value={correctionValues[field]}
                        onChange={(e) =>
                          setCorrectionValues((prev) => ({ ...prev, [field]: e.target.value }))
                        }
                        className="w-full min-h-[44px] rounded-xl border border-orange-300 bg-white px-3 text-base"
                      />
                    </label>
                  ))}

                  <ActionFeedback message={error} />
                  <button
                    type="submit"
                    disabled={resubmitting}
                    className="w-full min-h-[44px] rounded-xl bg-[#145A43] text-white font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {resubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    Resubmit Corrected Details
                  </button>
                </ActionForm>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
