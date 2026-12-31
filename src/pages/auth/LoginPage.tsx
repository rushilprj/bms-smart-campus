import { ActionForm, ActionFeedback } from '@/components/ActionForm'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Loader2, LogIn, UserPlus, SearchCheck } from 'lucide-react'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { PageMeta } from '@/components/seo/PageMeta'
import { getDashboardPath, useAuth } from '@/contexts/AuthContext'

interface LoginPageProps {
  mode: 'faculty' | 'student'
}

export function LoginPage({ mode }: LoginPageProps) {
  const navigate = useNavigate()
  const { signInWithIdentifier } = useAuth()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [libraryMode, setLibraryMode] = useState(false)
  const librarian = mode === 'faculty' && libraryMode
  const isStudent = mode === 'student'

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const result = await signInWithIdentifier(identifier, password, librarian ? 'librarian' : mode)
      if (result.error) setError(result.error)
      else if (result.role) navigate(getDashboardPath(result.role), { replace: true })
      else setError('Your portal could not be opened. Contact the HOD.')
    } catch {
      setError('Could not reach the sign-in service. Check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      badgeText={isStudent ? 'Student Portal' : 'Staff Portal'}
      title={isStudent ? 'Student Login' : librarian ? 'Librarian Login' : 'Faculty Login'}
      subtitle={
        isStudent
          ? 'Sign in using your Student ID, Email ID, or Mobile Number.'
          : librarian ? 'Use the email and password set by the HOD.'
          : 'Sign in using your Username, Email ID, or Mobile Number.'
      }
    >
      <PageMeta
        title={
          isStudent
            ? 'Student Login — BMS Smart Campus | BM SHAH ZILIYA'
            : 'Faculty & HOD Login — BMS Smart Campus | BM SHAH ZILIYA'
        }
        description={
          isStudent
            ? 'Sign in to the BM SHAH ZILIYA Student Portal using your Student ID, email, or mobile number to access attendance, timetable, leaves, and notices.'
            : 'Sign in to the BM SHAH ZILIYA Faculty and HOD Portal using your username, email, or mobile number.'
        }
      />
      {!isStudent && <div className="book-buttons staff-switch">
        <button type="button" aria-pressed={!librarian} onClick={()=>{setLibraryMode(false);setIdentifier('');setPassword('');setError(null)}}>Faculty / HOD</button>
        <button type="button" aria-pressed={librarian} onClick={()=>{setLibraryMode(true);setIdentifier('');setPassword('');setError(null)}}>Librarian</button>
      </div>}
      <ActionForm key={librarian?'library':mode} onClear={() => setError(null)} onSubmit={handleSubmit} className="space-y-4">

        <div className="space-y-1.5">
          <label htmlFor="login-identifier" className="block text-sm font-medium text-[#202B27]">
            {isStudent ? 'Student ID / Email / Mobile Number' : librarian ? 'Email ID' : 'Username / Email / Mobile Number'}
          </label>
          <input
            id="login-identifier"
            type={librarian ? 'email' : 'text'}
            autoComplete="username"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] bg-white px-3.5 py-2.5 text-base text-[#202B27] placeholder:text-[#52635D]/60 focus:outline-none focus:ring-2 focus:ring-[#145A43]/25 focus:border-[#145A43]"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="block text-sm font-medium text-[#202B27]">
              Password
            </label>
            <Link
              to={`/forgot-password?type=${mode}`}
              className="text-xs font-semibold text-[#145A43] hover:underline py-1"
            >
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] bg-white pl-3.5 pr-12 py-2.5 text-base text-[#202B27] placeholder:text-[#52635D]/60 focus:outline-none focus:ring-2 focus:ring-[#145A43]/25 focus:border-[#145A43]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-[#52635D] hover:text-[#202B27] rounded-lg"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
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
              Signing in...
            </>
          ) : (
            <>
              <LogIn className="h-5 w-5" />
              Login
            </>
          )}
        </button>
      </ActionForm>

      {isStudent && (
        <div className="pt-4 border-t border-[#E5EAE7] space-y-2.5">
          <Link
            to="/register"
            className="w-full min-h-[44px] rounded-xl border border-[#145A43] text-[#145A43] hover:bg-[#145A43]/5 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <UserPlus className="h-4 w-4" />
            New Student Registration
          </Link>
          <Link
            to="/registration-status"
            className="w-full min-h-[44px] rounded-xl bg-[#FAF9F5] border border-[#E5EAE7] text-[#202B27] hover:border-[#C8A45D] font-medium text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <SearchCheck className="h-4 w-4 text-[#C8A45D]" />
            Check Application Status
          </Link>
        </div>
      )}

      <div className="pt-2 text-center text-sm text-[#52635D]">
        {isStudent ? (
          <>
            Faculty, Librarian or HOD?{' '}
            <Link to="/login/faculty" className="font-semibold text-[#145A43] hover:underline">
              Faculty Login
            </Link>
          </>
        ) : (
          <>
            Are you a Student?{' '}
            <Link to="/login/student" className="font-semibold text-[#145A43] hover:underline">
              Student Login
            </Link>
          </>
        )}
      </div>
    </AuthLayout>
  )
}
