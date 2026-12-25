import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { ProtectedRoute, PublicOnlyRoute } from '@/components/auth/ProtectedRoute'
import { LoginPage } from '@/pages/auth/LoginPage'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage'
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage'
import {
  FacultyDashboardShell,
  HodDashboardShell,
  StudentDashboardShell,
} from '@/pages/dashboards/DashboardShells'

function HomePlaceholder() {
  return (
    <main className="min-h-screen bg-[#F7F9F8] text-[#202B27] flex items-center justify-center p-6">
      <div className="max-w-lg w-full rounded-2xl bg-white border border-[#E5EAE7] p-8 shadow-sm text-center space-y-5">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#FAF9F5] border border-[#C8A45D]/40 px-3 py-1 text-xs font-semibold text-[#083D30]">
          BMS Smart Campus · B.R.S.
        </div>
        <h1 className="text-2xl font-bold text-[#145A43]">BMS Smart Campus</h1>
        <p className="text-sm text-[#52635D]">
          Authentication & Role-Based Routing active. Choose a login portal below:
        </p>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            to="/login/student"
            className="flex-1 min-h-[44px] rounded-xl bg-[#145A43] hover:bg-[#083D30] text-white font-semibold text-sm flex items-center justify-center transition-colors"
          >
            Student Login
          </Link>
          <Link
            to="/login/faculty"
            className="flex-1 min-h-[44px] rounded-xl border border-[#145A43] text-[#145A43] hover:bg-[#145A43]/5 font-semibold text-sm flex items-center justify-center transition-colors"
          >
            Faculty / HOD Login
          </Link>
        </div>
      </div>
    </main>
  )
}

function StepFourPlaceholder({ title }: { title: string }) {
  return (
    <main className="min-h-screen bg-[#F7F9F8] text-[#202B27] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl bg-white border border-[#E5EAE7] p-8 shadow-sm text-center space-y-4">
        <h1 className="text-xl font-bold text-[#145A43]">{title}</h1>
        <p className="text-sm text-[#52635D]">
          This module will be implemented in Step 4 (Student Registration & Status Tracking).
        </p>
        <Link
          to="/login/student"
          className="inline-flex min-h-[44px] px-5 rounded-xl bg-[#145A43] text-white font-semibold text-sm items-center justify-center"
        >
          Back to Student Login
        </Link>
      </div>
    </main>
  )
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePlaceholder />} />

          <Route
            path="/login/faculty"
            element={
              <PublicOnlyRoute>
                <LoginPage mode="faculty" />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/login/student"
            element={
              <PublicOnlyRoute>
                <LoginPage mode="student" />
              </PublicOnlyRoute>
            }
          />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          <Route
            path="/register"
            element={<StepFourPlaceholder title="Student Registration (6-Step Form)" />}
          />
          <Route
            path="/registration-status"
            element={<StepFourPlaceholder title="Check Application Status" />}
          />

          <Route
            path="/hod"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodDashboardShell />
              </ProtectedRoute>
            }
          />
          <Route
            path="/faculty"
            element={
              <ProtectedRoute allowedRoles={['faculty']}>
                <FacultyDashboardShell />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboardShell />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
