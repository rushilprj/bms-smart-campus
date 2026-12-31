import { DashboardLayout } from '@/components/dashboards/DashboardLayout'
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { getDashboardPath, useAuth, type UserRole } from '@/contexts/AuthContext'

function AuthLoadingScreen() {
  return (
    <div className="min-h-screen bg-[#F7F9F8] flex flex-col items-center justify-center gap-3 p-6">
      <div className="h-10 w-10 rounded-full border-4 border-[#E5EAE7] border-t-[#145A43] animate-spin" />
      <p className="text-sm font-medium text-[#52635D]">Loading BMS Smart Campus...</p>
    </div>
  )
}

export function ProtectedRoute({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[]
  children: ReactNode
}) {
  const { user, profile, student, loading } = useAuth()

  if (loading) {
    return <AuthLoadingScreen />
  }

  if (!user || !profile || !profile.is_active) {
    const fallbackLogin = allowedRoles.includes('student')
      ? '/login/student'
      : '/login/faculty'
    return <Navigate to={fallbackLogin} replace />
  }

  if (!allowedRoles.includes(profile.role)) {
    return <Navigate to={getDashboardPath(profile.role)} replace />
  }

  if (
    profile.role === 'student' &&
    (!student || (student.status !== 'active' && student.status !== 'graduated'))
  ) {
    return <Navigate to="/registration-status" replace />
  }

  return <DashboardLayout>{children}</DashboardLayout>
}

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return <AuthLoadingScreen />
  }

  if (user && profile && profile.is_active) {
    return <Navigate to={getDashboardPath(profile.role)} replace />
  }

  return <>{children}</>
}
