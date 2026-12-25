import { Link } from 'react-router-dom'
import { Activity, BookOpen, Globe, LogOut, ShieldCheck, UserCheck, Users, GraduationCap } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

function DashboardPlaceholder({
  roleTitle,
  displayName,
  subtitle,
  icon,
}: {
  roleTitle: string
  displayName: string
  subtitle: string
  icon: React.ReactNode
}) {
  const { signOut } = useAuth()
  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="min-h-screen bg-[#F7F9F8] text-[#202B27] p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="bg-white rounded-2xl border border-[#E5EAE7] p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 rounded-xl bg-[#145A43] text-white flex items-center justify-center shrink-0">
              {icon}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">
                {roleTitle} · {todayFormatted}
              </p>
              <h1 className="text-xl font-bold text-[#202B27]">
                {getGreeting()}, {displayName}
              </h1>
              <p className="text-sm text-[#52635D]">{subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void signOut()}
            className="min-h-[44px] px-4 rounded-xl border border-[#E5EAE7] hover:border-red-300 hover:bg-red-50 text-sm font-semibold text-[#202B27] hover:text-red-700 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </header>

        <div className="bg-white rounded-2xl border border-[#E5EAE7] p-6 text-sm text-[#52635D]">
          Authentication & Role Routing is active. Dashboard modules will be built in the upcoming steps.
        </div>
      </div>
    </div>
  )
}

export function HodDashboardShell() {
  const { profile } = useAuth()
  return (
    <div className="space-y-4">
      <DashboardPlaceholder
        roleTitle="HOD Dashboard"
        displayName={profile?.full_name || 'HOD'}
        subtitle="Head of Department — Full Administrative Control"
        icon={<ShieldCheck className="h-6 w-6" />}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-8 -mt-2 pb-8 flex flex-wrap gap-3">
        <Link
          to="/hod/students"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-[#145A43] text-white text-sm font-semibold items-center gap-2"
        >
          <GraduationCap className="h-4 w-4" />
          Student Approvals
        </Link>
        <Link
          to="/hod/faculty"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center gap-2"
        >
          <Users className="h-4 w-4 text-[#145A43]" />
          Faculty &amp; Allocations
        </Link>
        <Link
          to="/hod/academics"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center gap-2"
        >
          <BookOpen className="h-4 w-4 text-[#145A43]" />
          Academics Config
        </Link>
        <Link
          to="/hod/logs"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center gap-2"
        >
          <Activity className="h-4 w-4 text-[#145A43]" />
          Activity Logs
        </Link>
        <Link
          to="/hod/cms"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center gap-2"
        >
          <Globe className="h-4 w-4 text-[#145A43]" />
          Website CMS
        </Link>
        <Link
          to="/timetable/manage"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center gap-2"
        >
          Timetable
        </Link>
        <Link
          to="/attendance/mark"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center gap-2"
        >
          Attendance
        </Link>
        <Link
          to="/leave"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center gap-2"
        >
          Leave Approvals
        </Link>
        <Link
          to="/portal/notices"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center gap-2"
        >
          Notices
        </Link>
        <Link
          to="/portal/calendar"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center gap-2"
        >
          Calendar
        </Link>
        <Link
          to="/portal/complaints"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center gap-2"
        >
          Complaints
        </Link>
      </div>
    </div>
  )
}

export function FacultyDashboardShell() {
  const { faculty, isSemesterTeacher, semesterTeacherSemesters } = useAuth()
  const semText = isSemesterTeacher
    ? `Semester Teacher (Sem ${semesterTeacherSemesters.join(', ')})`
    : 'Faculty Member'

  return (
    <div className="space-y-4">
      <DashboardPlaceholder
        roleTitle="Faculty Dashboard"
        displayName={faculty?.full_name || 'Faculty'}
        subtitle={semText}
        icon={<UserCheck className="h-6 w-6" />}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-8 -mt-2 pb-8 flex flex-wrap gap-3">
        <Link
          to="/faculty/profile"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-[#145A43] text-white text-sm font-semibold items-center gap-2"
        >
          <UserCheck className="h-4 w-4" />
          My Profile &amp; Password
        </Link>
        <Link
          to="/timetable"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center"
        >
          My Timetable
        </Link>
        <Link
          to="/leave"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center"
        >
          Leave Management
        </Link>
        <Link
          to="/portal/notices"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center"
        >
          Notices
        </Link>
        <Link
          to="/portal/calendar"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center"
        >
          Calendar
        </Link>
        <Link
          to="/portal/complaints"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center"
        >
          Complaints
        </Link>
        {isSemesterTeacher && (
          <>
            <Link
              to="/attendance/mark"
              className="inline-flex min-h-[44px] px-4 rounded-xl bg-[#C8A45D] text-[#202B27] text-sm font-semibold items-center"
            >
              Mark Attendance
            </Link>
            <Link
              to="/timetable/manage"
              className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center"
            >
              Manage Timetable
            </Link>
          </>
        )}
      </div>
    </div>
  )
}

export function StudentDashboardShell() {
  const { student } = useAuth()
  return (
    <div className="space-y-4">
      <DashboardPlaceholder
        roleTitle="Student Dashboard"
        displayName={student?.full_name || 'Student'}
        subtitle={
          student
            ? `${student.student_id ?? student.application_id} · Semester ${student.current_semester}`
            : 'B.R.S. Student'
        }
        icon={<GraduationCap className="h-6 w-6" />}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-8 -mt-2 pb-8 flex flex-wrap gap-3">
        <Link
          to="/student/profile"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-[#145A43] text-white text-sm font-semibold items-center gap-2"
        >
          <GraduationCap className="h-4 w-4" />
          My Profile &amp; Password
        </Link>
        <Link
          to="/attendance/my"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center"
        >
          My Attendance
        </Link>
        <Link
          to="/timetable"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center"
        >
          My Timetable
        </Link>
        <Link
          to="/leave"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center"
        >
          Leave Application
        </Link>
        <Link
          to="/portal/notices"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center"
        >
          Notices
        </Link>
        <Link
          to="/portal/calendar"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center"
        >
          Calendar
        </Link>
        <Link
          to="/portal/complaints"
          className="inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-[#202B27] text-sm font-semibold items-center"
        >
          Complaints
        </Link>
      </div>
    </div>
  )
}
