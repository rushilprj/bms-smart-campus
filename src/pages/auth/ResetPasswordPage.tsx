import { ActionForm, ActionFeedback } from '@/components/ActionForm'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { PageMeta } from '@/components/seo/PageMeta'
import { supabase } from '@/lib/supabase'

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [updated, setUpdated] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    const { error: updateErr } = await supabase.auth.updateUser({ password })
    setSubmitting(false)

    if (updateErr) {
      setError(updateErr.message)
      return
    }

    setUpdated(true)
    setTimeout(() => {
      navigate('/login/student', { replace: true })
    }, 2000)
  }

  return (
    <AuthLayout
      badgeText="Account Recovery"
      title="Set New Password"
      subtitle="Create a strong password with at least 8 characters."
    >
      <PageMeta
        title="Set New Password — Account Recovery | BM SHAH ZILIYA"
        description="Create a new password for your BM SHAH ZILIYA Smart Campus account."
        noindex={true}
      />
      {updated ? (
        <div className="space-y-4">
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-[#145A43] shrink-0 mt-0.5" />
            <div className="text-sm text-[#202B27]">
              <p className="font-semibold">Password updated successfully!</p>
              <p className="text-[#52635D]">Redirecting you to login...</p>
            </div>
          </div>
          <Link
            to="/login/student"
            className="w-full min-h-[44px] rounded-xl bg-[#145A43] text-white font-semibold text-sm flex items-center justify-center"
          >
            Go to Login
          </Link>
        </div>
      ) : (
        <ActionForm onClear={() => setError(null)} onSubmit={handleSubmit} className="space-y-4">

          <div className="space-y-1.5">
            <label htmlFor="new-password" className="block text-sm font-medium text-[#202B27]">
              New Password
            </label>
            <div className="relative">
              <input
                id="new-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] bg-white pl-3.5 pr-12 py-2.5 text-base text-[#202B27] focus:outline-none focus:ring-2 focus:ring-[#145A43]/25 focus:border-[#145A43]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-[#52635D]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="confirm-password" className="block text-sm font-medium text-[#202B27]">
              Confirm New Password
            </label>
            <input
              id="confirm-password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] bg-white px-3.5 py-2.5 text-base text-[#202B27] focus:outline-none focus:ring-2 focus:ring-[#145A43]/25 focus:border-[#145A43]"
            />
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
                Updating...
              </>
            ) : (
              <>
                <KeyRound className="h-5 w-5" />
                Update Password
              </>
            )}
          </button>
        </ActionForm>
      )}
    </AuthLayout>
  )
}
