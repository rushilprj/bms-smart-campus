import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { ProtectedRoute, PublicOnlyRoute } from '@/components/auth/ProtectedRoute'
import { PublicLayout } from '@/components/public/PublicLayout'
import { HomePage } from '@/pages/public/HomePage'
import {
  AboutPage,
  AcademicsPage,
  CampusPage,
  ContactPage,
} from '@/pages/public/PublicInfoPages'
import { PublicNoticesPage } from '@/pages/public/PublicNoticesPage'
import { PublicFacultyPage } from '@/pages/public/PublicFacultyPage'
import { PublicGalleryPage } from '@/pages/public/PublicGalleryPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage'
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage'
import {
  FacultyDashboardShell,
  HodDashboardShell,
  StudentDashboardShell,
} from '@/pages/dashboards/DashboardShells'
import { HodCmsPage } from '@/pages/hod/HodCmsPage'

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
          {/* Public Website Routes */}
          <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
          <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
          <Route path="/academics" element={<PublicLayout><AcademicsPage /></PublicLayout>} />
          <Route path="/faculty-profiles" element={<PublicLayout><PublicFacultyPage /></PublicLayout>} />
          <Route path="/campus" element={<PublicLayout><CampusPage /></PublicLayout>} />
          <Route path="/notices" element={<PublicLayout><PublicNoticesPage /></PublicLayout>} />
          <Route path="/gallery" element={<PublicLayout><PublicGalleryPage /></PublicLayout>} />
          <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />

          {/* Auth Routes */}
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

          {/* Role Dashboards */}
          <Route
            path="/hod"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodDashboardShell />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hod/cms"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodCmsPage />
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
