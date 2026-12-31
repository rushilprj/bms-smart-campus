import { ActionForm, ActionFeedback } from '@/components/ActionForm'
import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Loader2, Mail } from 'lucide-react'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { PageMeta } from '@/components/seo/PageMeta'
import { supabase } from '@/lib/supabase'

export function ForgotPasswordPage() {
  const [searchParams] = useSearchParams()
  const type = searchParams.get('type') === 'faculty' ? 'faculty' : 'student'

  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    })

    setSubmitting(false)
    if (resetErr) {
      setError(resetErr.message)
      return
    }
    setSent(true)
  }

  return (
    <AuthLayout
      badgeText="Account Recovery"
      title="Forgot Password"
      subtitle="Enter your registered Email ID to receive a password reset link."
    >
      <PageMeta
        title="Forgot Password — Account Recovery | BM SHAH ZILIYA"
        description="Request a password reset link for your registered BM SHAH ZILIYA Student or Faculty Smart Campus account."
        canonicalPath="/forgot-password"
      />
      {sent ? (
        <div className="space-y-4">
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-[#145A43] shrink-0 mt-0.5" />
            <div className="text-sm text-[#202B27] space-y-1">
              <p className="font-semibold">Reset link sent</p>
              <p className="text-[#52635D]">
                If an account exists for <span className="font-medium text-[#202B27]">{email}</span>, a password reset link has been sent to your inbox.
              </p>
            </div>
          </div>
          <Link
            to={`/login/${type}`}
            className="w-full min-h-[44px] rounded-xl bg-[#145A43] text-white font-semibold text-sm flex items-center justify-center"
          >
            Back to Login
          </Link>
        </div>
      ) : (
        <ActionForm onClear={() => setError(null)} onSubmit={handleSubmit} className="space-y-4">

          <div className="space-y-1.5">
            <label htmlFor="reset-email" className="block text-sm font-medium text-[#202B27]">
              Registered Email ID
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] bg-white px-3.5 py-2.5 text-base text-[#202B27] focus:outline-none focus:ring-2 focus:ring-[#145A43]/25 focus:border-[#145A43]"
            />
          </div>

          <div className="rounded-xl bg-[#FAF9F5] border border-[#E5EAE7] px-3.5 py-2.5 text-xs text-[#52635D]">
            {type === 'faculty'
              ? 'If you do not have a registered Email ID on your faculty account, please contact the HOD to set a new password directly.'
              : 'If you cannot access your registered Email ID, please contact the HOD to set a new password directly.'}
          </div>

          <ActionFeedback message={error} />
          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] rounded-xl bg-[#145A43] hover:bg-[#083D30] disabled:opacity-60 text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Sending link...
              </>
            ) : (
              <>
                <Mail className="h-5 w-5" />
                Send Reset Link
              </>
            )}
          </button>

          <div className="text-center">
            <Link
              to={`/login/${type}`}
              className="text-sm font-semibold text-[#145A43] hover:underline"
            >
              Back to Login
            </Link>
          </div>
        </ActionForm>
      )}
    </AuthLayout>
  )
}
