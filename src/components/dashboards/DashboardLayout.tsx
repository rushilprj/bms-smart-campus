import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Activity,
  Bell,
  BookOpen,
  Calendar,
  CalendarCheck,
  CalendarDays,
  FileText,
  Globe,
  GraduationCap,
  Home,
  LogOut,
  MessageSquareWarning,
  MoreHorizontal,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { useAuth, type UserRole } from '@/contexts/AuthContext'
import { PageMeta } from '@/components/seo/PageMeta'

interface NavLinkItem {
  label: string
  to: string
  icon: ReactNode
}

function getGreeting(): string {
  const hour = Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',hourCycle:'h23'}).format(new Date()))
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { profile, faculty, student, isSemesterTeacher, semesterTeacherSemesters, signOut } =
    useAuth()
  const location = useLocation()
  const [moreOpen, setMoreOpen] = useState(false)

  const role: UserRole = profile?.role ?? 'student'

  const portalTitle =
    role === 'librarian' ? 'Library | BMS Smart Campus' :
    role === 'hod'
      ? 'HOD Portal — BMS Smart Campus | BM SHAH ZILIYA'
      : role === 'faculty'
        ? 'Faculty Portal — BMS Smart Campus | BM SHAH ZILIYA'
        : 'Student Portal — BMS Smart Campus | BM SHAH ZILIYA'

  const displayName =
    role === 'librarian' ? profile?.full_name || 'Librarian' :
    role === 'hod'
      ? profile?.full_name || 'HOD'
      : role === 'faculty'
        ? faculty?.full_name || 'Faculty'
        : student?.full_name || 'Student'

  const photoUrl =
    role === 'faculty'
      ? faculty?.profile_photo_url
      : role === 'student'
        ? student?.profile_photo_url
        : null

  const roleSubtitle =
    role === 'librarian' ? 'Librarian' :
    role === 'hod'
      ? 'Head of Department'
      : role === 'faculty'
        ? isSemesterTeacher
          ? `Semester Teacher (Sem ${semesterTeacherSemesters.join(', ')})`
          : 'Faculty Member'
        : student
          ? `${student.student_id ?? student.application_id} · Sem ${student.current_semester}`
          : 'B.R.S. Student'

  const initials = displayName
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    timeZone:'Asia/Kolkata', weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  const hodAllLinks: NavLinkItem[] = [
    { label: 'Home', to: '/hod', icon: <Home className="h-4 w-4" /> },
    { label: 'Students', to: '/hod/students', icon: <GraduationCap className="h-4 w-4" /> },
    { label: 'Faculty', to: '/hod/faculty', icon: <Users className="h-4 w-4" /> },
    { label: 'Attendance', to: '/attendance/mark', icon: <CalendarCheck className="h-4 w-4" /> },
    { label: 'Timetable', to: '/timetable/manage', icon: <CalendarDays className="h-4 w-4" /> },
    { label: 'Leaves', to: '/leave', icon: <FileText className="h-4 w-4" /> },
    { label: 'Notices', to: '/portal/notices', icon: <Bell className="h-4 w-4" /> },
    { label: 'Calendar', to: '/portal/calendar', icon: <Calendar className="h-4 w-4" /> },
    { label: 'Complaints', to: '/portal/complaints', icon: <MessageSquareWarning className="h-4 w-4" /> },
    { label: 'Academics', to: '/hod/academics', icon: <BookOpen className="h-4 w-4" /> },
    { label: 'Library', to: '/library', icon: <BookOpen className="h-4 w-4" /> },
    { label: 'Librarians', to: '/hod/librarians', icon: <Users className="h-4 w-4" /> },
    { label: 'Website CMS', to: '/hod/cms', icon: <Globe className="h-4 w-4" /> },
    { label: 'Activity Logs', to: '/hod/logs', icon: <Activity className="h-4 w-4" /> },
  ]

  const facultyAllLinks: NavLinkItem[] = [
    { label: 'Home', to: '/faculty', icon: <Home className="h-4 w-4" /> },
    ...(isSemesterTeacher
      ? [
          {
            label: 'Mark Attendance',
            to: '/attendance/mark',
            icon: <CalendarCheck className="h-4 w-4" />,
          },
          {
            label: 'Manage Timetable',
            to: '/timetable/manage',
            icon: <CalendarDays className="h-4 w-4" />,
          },
        ]
      : []),
    { label: 'Timetable', to: '/timetable', icon: <CalendarDays className="h-4 w-4" /> },
    { label: 'Leave', to: '/leave', icon: <FileText className="h-4 w-4" /> },
    { label: 'Notices', to: '/portal/notices', icon: <Bell className="h-4 w-4" /> },
    { label: 'Calendar', to: '/portal/calendar', icon: <Calendar className="h-4 w-4" /> },
    { label: 'Complaints', to: '/portal/complaints', icon: <MessageSquareWarning className="h-4 w-4" /> },
    { label: 'My Profile', to: '/faculty/profile', icon: <UserCheck className="h-4 w-4" /> },
  ]

  const studentAllLinks: NavLinkItem[] = [
    { label: 'Home', to: '/student', icon: <Home className="h-4 w-4" /> },
    { label: 'Attendance', to: '/attendance/my', icon: <CalendarCheck className="h-4 w-4" /> },
    { label: 'Timetable', to: '/timetable', icon: <CalendarDays className="h-4 w-4" /> },
    { label: 'Leave', to: '/leave', icon: <FileText className="h-4 w-4" /> },
    { label: 'Notices', to: '/portal/notices', icon: <Bell className="h-4 w-4" /> },
    { label: 'Calendar', to: '/portal/calendar', icon: <Calendar className="h-4 w-4" /> },
    { label: 'Complaints', to: '/portal/complaints', icon: <MessageSquareWarning className="h-4 w-4" /> },
    { label: 'My Profile', to: '/student/profile', icon: <GraduationCap className="h-4 w-4" /> },
  ]

  const libraryLinks: NavLinkItem[] = [
    { label: 'Library', to: '/library', icon: <Home size={17}/> },
    { label: 'Issue books', to: '/library/issue', icon: <BookOpen size={17}/> },
    { label: 'Returns', to: '/library/return', icon: <CalendarCheck size={17}/> },
    { label: 'Book sale', to: '/library/sales', icon: <FileText size={17}/> },
    { label: 'History', to: '/library/history', icon: <Activity size={17}/> },
    { label: 'My Profile', to: '/library/profile', icon: <UserCheck size={17}/> },
  ]

  const sidebarLinks =
    role === 'librarian' ? libraryLinks :
    role === 'hod' ? hodAllLinks : role === 'faculty' ? facultyAllLinks : studentAllLinks

  const bottomNavPrimary: NavLinkItem[] =
    role === 'librarian' ? libraryLinks.slice(0, 4) :
    role === 'hod'
      ? [
          { label: 'Home', to: '/hod', icon: <Home className="h-5 w-5" /> },
          { label: 'Students', to: '/hod/students', icon: <GraduationCap className="h-5 w-5" /> },
          { label: 'Approvals', to: '/hod/students?status=pending', icon: <FileText className="h-5 w-5" /> },
          { label: 'Faculty', to: '/hod/faculty', icon: <Users className="h-5 w-5" /> },
        ]
      : role === 'faculty'
        ? [
            { label: 'Home', to: '/faculty', icon: <Home className="h-5 w-5" /> },
            { label: 'Timetable', to: '/timetable', icon: <CalendarDays className="h-5 w-5" /> },
            { label: 'Leave', to: '/leave', icon: <FileText className="h-5 w-5" /> },
            { label: 'Notices', to: '/portal/notices', icon: <Bell className="h-5 w-5" /> },
          ]
        : [
            { label: 'Home', to: '/student', icon: <Home className="h-5 w-5" /> },
            { label: 'Attendance', to: '/attendance/my', icon: <CalendarCheck className="h-5 w-5" /> },
            { label: 'Timetable', to: '/timetable', icon: <CalendarDays className="h-5 w-5" /> },
            { label: 'Leave', to: '/leave', icon: <FileText className="h-5 w-5" /> },
          ]

  const onHome = location.pathname === (role === 'librarian' ? '/library' : '/' + role)
  const sheet = useRef<HTMLDialogElement>(null)
  const isActive = (to: string) => to.includes('?')
    ? location.pathname + location.search === to
    : location.pathname === to
  const primaryMatch = bottomNavPrimary.find(item => item.to.includes('?') && isActive(item.to))
    ?? bottomNavPrimary.find(item => isActive(item.to))
  useLayoutEffect(() => {
    setMoreOpen(false)
    window.scrollTo(0, 0)
  }, [location.pathname, location.search])
  useLayoutEffect(() => {
    const dialog = sheet.current
    if (!moreOpen || !dialog) return
    dialog.showModal()
    const desktop = window.matchMedia('(min-width: 1024px)')
    function dismiss() { if (desktop.matches) setMoreOpen(false) }
    desktop.addEventListener('change', dismiss)
    return () => {
      desktop.removeEventListener('change', dismiss)
      dialog.close()
    }
  }, [moreOpen])

  return (
    <div className="b-dash" data-view={onHome ? "overview" : "feature"}>
      <PageMeta
        title={portalTitle}
        description="Private academic portal for BM SHAH ZILIYA students, faculty, and department administration."
        noindex={true}
      />
      {/* Desktop Floating Light Sidebar */}
      <aside className="portal-rail">
        <div className="rail-inner">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5 px-2 py-1">
              <img src="/seal.webp" width="41" height="41" alt="" />


              <div className="min-w-0">
                <p className="text-sm font-bold text-[#145A43]">BM SHAH ZILIYA</p>
                <p className="text-[11px] text-[#52635D] uppercase">
                  {role} Portal
                </p>
              </div>
            </Link>

            <nav aria-label="Main modules" className="space-y-1">
              {sidebarLinks.map((item) => {
                const active = isActive(item.to)
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#145A43] text-white'
                        : 'text-[#202B27] hover:bg-[#F7F9F8] hover:text-[#145A43]'
                    }`}
                  >
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </Link>
                )
              })}
            </nav>
          </div>

          <button
            type="button"
            onClick={() => void signOut()}
            className="mt-4 w-full min-h-[42px] px-3 rounded-xl border border-[#E5EAE7] hover:border-red-300 hover:bg-red-50 text-sm font-semibold text-[#202B27] hover:text-red-700 flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <main className="portal-main">
        {/* Personalized Welcome Header */}
        {onHome && (
        <header className="bg-white rounded-2xl border border-[#E5EAE7] p-4 sm:p-5 shadow-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={displayName}
                className="h-12 w-12 rounded-xl object-cover border border-[#E5EAE7] shrink-0"
              />
            ) : (
              <div className="h-12 w-12 rounded-xl bg-[#145A43] text-white font-bold text-sm flex items-center justify-center shrink-0">
                {initials || 'BM'}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">
                {todayFormatted}
              </p>
              <h1 className="text-base sm:text-xl font-bold text-[#202B27]">
                {getGreeting()}, {displayName}
              </h1>
              <p className="text-xs text-[#52635D]">{roleSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void signOut()}
            aria-label="Logout"
            className="lg:hidden min-h-[44px] min-w-[44px] rounded-xl border border-[#E5EAE7] flex items-center justify-center text-[#52635D] hover:text-red-600"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </header>
        )}

        {children}
      </main>

      {/* Mobile Sticky Bottom Navigation */}
      <nav aria-label="Portal navigation" className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E5EAE7] px-2 py-1.5 grid grid-cols-5 gap-1">
        {bottomNavPrimary.map((item) => {
          const active = primaryMatch === item
          return (
            <Link
              key={item.to}
              aria-current={active ? 'page' : undefined}
              to={item.to}
              className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                active ? 'text-[#145A43] font-bold' : 'text-[#52635D]'
              }`}
            >
              {item.icon}
              <span className="truncate max-w-full">{item.label}</span>
            </Link>
          )
        })}
        <button
          type="button"
          aria-haspopup="dialog" aria-expanded={moreOpen}
          data-current={!primaryMatch || undefined}
          onClick={() => setMoreOpen(true)}
          className="min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[#52635D]"
        >
          <MoreHorizontal className="h-5 w-5" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile "More" Slide-Up Bottom Sheet */}
      {moreOpen && (
        <dialog ref={sheet} className="portal-sheet" aria-label="All modules" onCancel={() => setMoreOpen(false)}
          onClick={() => setMoreOpen(false)}

        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-3xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <p className="font-bold text-base text-[#145A43]">All Modules</p>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMoreOpen(false)}
                className="h-9 w-9 rounded-full bg-[#F7F9F8] flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {sidebarLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={isActive(item.to) ? 'page' : undefined}
                  onClick={() => setMoreOpen(false)}
                  className="min-h-[48px] px-3.5 rounded-xl bg-[#F7F9F8] border border-[#E5EAE7] flex items-center gap-2.5 text-sm font-medium text-[#202B27]"
                >
                  <span className="text-[#145A43]">{item.icon}</span>
                  <span className="min-w-0">{item.label}</span>
                </Link>
              ))}
            </div>
            <button
              type="button"
              onClick={() => void signOut()}
              className="w-full min-h-[46px] rounded-xl bg-red-50 border border-red-200 text-red-700 font-semibold text-sm flex items-center justify-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </dialog>
      )}
    </div>
  )
}
