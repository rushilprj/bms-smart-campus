import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, GraduationCap } from 'lucide-react'

interface AuthLayoutProps {
  title: string
  subtitle: string
  badgeText: string
  children: ReactNode
}

export function AuthLayout({ title, subtitle, badgeText, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#F7F9F8] text-[#202B27] lg:grid lg:grid-cols-2">
      {/* Desktop Left Campus Branding Panel */}
      <div className="b-login hidden lg:flex flex-col justify-between bg-[#083D30] text-white p-12 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #C8A45D 0%, transparent 45%), radial-gradient(circle at 80% 80%, #145A43 0%, transparent 50%)',
          }}
        />
        <div className="relative z-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Website
          </Link>
        </div>

        <div className="relative z-10 space-y-6 max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-[#C8A45D]/40 px-3.5 py-1.5 text-xs font-semibold text-[#C8A45D]">
            <GraduationCap className="h-4 w-4" />
            B. M. Shah Mahavidyalaya, Ziliya · BMS Smart Campus
          </div>
          <p className="text-3xl font-bold leading-tight">
            Bachelor of Rural Studies (B.R.S.)
          </p>
          <p className="text-white/80 text-base leading-relaxed">
            Unified academic portal for students, faculty, and department administration — attendance, timetable, leave management, and campus notices in one place.
          </p>
        </div>

        <div className="relative z-10 text-xs text-white/60">
          © {new Date().getFullYear()} B. M. Shah Mahavidyalaya, Ziliya. All rights reserved.
        </div>
      </div>

      {/* Right Form Panel (Full-width on Mobile) */}
      <main className="flex flex-col justify-center min-h-screen lg:min-h-0 px-4 py-8 sm:px-8 lg:px-14 bg-[#F7F9F8] lg:bg-white">
        <div className="w-full max-w-md mx-auto space-y-6">
          <div className="flex items-center justify-between lg:hidden">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#145A43] min-h-[44px]"
            >
              <ArrowLeft className="h-4 w-4" />
              Website
            </Link>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FAF9F5] border border-[#C8A45D]/50 text-[#083D30]">
              {badgeText}
            </span>
          </div>

          <div className="b-panel bg-white lg:bg-transparent rounded-2xl border border-[#E5EAE7] lg:border-0 p-6 sm:p-8 lg:p-0 shadow-sm lg:shadow-none space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-xl bg-[#145A43] text-white flex items-center justify-center shrink-0">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">
                    {badgeText}
                  </p>
                  <h1 className="text-xl sm:text-2xl font-bold text-[#202B27]">{title}</h1>
                </div>
              </div>
              <p className="text-sm text-[#52635D]">{subtitle}</p>
            </div>

            {children}
          </div>
        </div>
      </main>
    </div>
  )
}
