import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ChevronDown,
  GraduationCap,
  LogIn,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Phone,
  UserCheck,
  X,
} from 'lucide-react'
import { getDashboardPath, useAuth, type UserRole } from '@/contexts/AuthContext'
import { useDesk, type Person } from '@/lib/library'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'
import { LogoLoader } from '@/components/public/LogoLoader'

type ContactInfo = Database['public']['Tables']['cms_contact_info']['Row']

interface NavDropdownItem {
  label: string
  to: string
}

interface NavItem {
  label: string
  to?: string
  children?: NavDropdownItem[]
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/' },
  {
    label: 'About Us',
    to: '/about',
    children: [
      { label: 'College History', to: '/about#history' },
      { label: 'Vision & Mission', to: '/about#vision' },
      { label: "Principal's Message", to: '/about#principal' },
      { label: 'Management', to: '/about#management' },
    ],
  },
  {
    label: 'Academics',
    to: '/academics',
    children: [
      { label: 'B.R.S. Course', to: '/academics#brs' },
      { label: 'Departments', to: '/academics#departments' },
      { label: 'Faculty Profiles', to: '/faculty-profiles' },
    ],
  },
  {
    label: 'Campus',
    to: '/campus',
    children: [
      { label: 'Infrastructure', to: '/campus#infrastructure' },
      { label: 'Facilities', to: '/campus#facilities' },
      { label: 'Activities', to: '/campus#activities' },
    ],
  },
  {
    label: 'Notices',
    to: '/notices',
    children: [
      { label: 'General Notices', to: '/notices?category=General+Notice' },
      { label: 'Events', to: '/notices?category=Event' },
      { label: 'Recruitment', to: '/notices?category=Recruitment' },
    ],
  },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact Us', to: '/contact' },
]

const roleNames: Record<UserRole, string> = {
  hod: 'HOD', faculty: 'Faculty', student: 'Student', librarian: 'Librarian',
}

const profileRoutes: Partial<Record<UserRole, string>> = {
  student: '/student/profile', faculty: '/faculty/profile', librarian: '/library/profile',
}

function AccountPhoto({ name, url }: { name: string, url?: string | null }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const initials = name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
  return (
    <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#145A43] text-sm font-semibold text-white">
      {url && url !== failedUrl
        ? <img alt="" src={url} width={36} height={36} onError={() => setFailedUrl(url)} className="w-full h-full object-cover" />
        : initials}
    </span>
  )
}

// Only a signed-in librarian needs this private lookup.
function LibrarianPhoto({ name, fallback }: { name: string, fallback?: string }) {
  const { data } = useDesk<Person>('profile')
  return <AccountPhoto name={name} url={data?.photo_url || fallback} />
}

export function PublicLayout({ children }: { children: ReactNode }) {
  const location = useLocation()
  const { user, profile, student, faculty, loading, signOut } = useAuth()
  const account = user && profile?.is_active && profile.id === user.id ? profile : null
  const role = account?.role
  const member = role === 'student' ? student : role === 'faculty' ? faculty : null
  const details = member && member.user_id === user?.id ? member : null
  const displayName = details?.full_name?.trim() || account?.full_name?.trim() || (role ? roleNames[role] : '')
  const storedAvatar = user?.user_metadata?.avatar_url
  const avatar = typeof storedAvatar === 'string' && storedAvatar.startsWith('https://') ? storedAvatar : undefined
  const profilePath = role && profileRoutes[role]
  const [leaving, setLeaving] = useState(false)
  const [logoutError, setLogoutError] = useState(false)
  const accountItem = 'flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#204237] hover:bg-[#F1F7F4] focus-visible:bg-[#F1F7F4]'

  async function logout() {
    if (leaving) return
    setLeaving(true)
    setLogoutError(false)
    try {
      if (await signOut() === false) {
        setLogoutError(true)
        return
      }
      setLoginMenuOpen(false)
    } catch {
      setLogoutError(true)
    } finally {
      setLeaving(false)
    }
  }
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [loginMenuOpen, setLoginMenuOpen] = useState(false)
  const [openDesktopDropdown, setOpenDesktopDropdown] = useState<string | null>(null)
  const [contact, setContact] = useState<ContactInfo | null>(null)
  const loginDropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if(location.hash) requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView())
    else window.scrollTo(0,0)
    setMobileMenuOpen(false)
    setLoginMenuOpen(false)
    setOpenDesktopDropdown(null)
  }, [location.pathname, location.search, location.hash])

  useEffect(() => {
    setLoginMenuOpen(false)
    setLogoutError(false)
  }, [account?.id])

  useEffect(() => {
    function handleOutsideClick(e: Event) {
      if (loginDropdownRef.current && !loginDropdownRef.current.contains(e.target as Node)) {
        setLoginMenuOpen(false)
      }
    }
    document.addEventListener('pointerdown', handleOutsideClick)
    document.addEventListener('focusin', handleOutsideClick)
    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick)
      document.removeEventListener('focusin', handleOutsideClick)
    }
  }, [])

  useEffect(() => {
    supabase
      .from('cms_contact_info')
      .select('*')
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setContact(data)
      })
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F8] text-[#202B27]">
      <LogoLoader />

      {/* Top Information Bar (Desktop) */}
      <div className="hidden md:block bg-[#083D30] text-white/90 text-xs">
        <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-[#C8A45D]" />
              {contact?.phone || '02734 288347'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-[#C8A45D]" />
              {contact?.email || 'bmmvzilia@yahoo.com'}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/notices" className="hover:text-[#C8A45D] transition-colors">
              Latest Notices
            </Link>
            <Link to="/registration-status" className="hover:text-[#C8A45D] transition-colors">
              Application Status
            </Link>
          </div>
        </div>
      </div>

      {/* Sticky Main Navigation Header */}
      <header className="b-top sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E5EAE7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Logo & College Name */}
<Link to="/" className="brand"><img src="/seal.webp" alt=""/><span><b>B. M. Shah Mahavidyalaya</b><small>Ziliya · Gujarat</small></span></Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1">
            {NAV_ITEMS.map((item) =>
              item.children ? (
                <div
                  key={item.label}
                  className="relative"
                  onFocus={()=>setOpenDesktopDropdown(item.label)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpenDesktopDropdown(null)}} onMouseEnter={() => setOpenDesktopDropdown(item.label)}
                  onMouseLeave={() => setOpenDesktopDropdown(null)}
                >
                  <Link
                    to={item.to || '/'}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-[#202B27] hover:text-[#145A43] hover:bg-[#F7F9F8] transition-colors"
                  >
                    {item.label}
                    <ChevronDown className="h-3.5 w-3.5 text-[#52635D]" />
                  </Link>
                  {openDesktopDropdown === item.label && (
                    <div className="absolute left-0 top-full pt-1 w-48 z-50">
                      <div className="bg-white rounded-xl border border-[#E5EAE7] shadow-lg py-1.5">
                        {item.children.map((sub) => (
                          <Link
                            key={sub.label}
                            to={sub.to}
                            className="block px-4 py-2 text-sm text-[#202B27] hover:bg-[#F7F9F8] hover:text-[#145A43]"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={item.label}
                  to={item.to || '/'}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-[#202B27] hover:text-[#145A43] hover:bg-[#F7F9F8] transition-colors"
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          {/* Right Actions: Login Dropdown + Mobile Hamburger */}
          <div className="flex items-center gap-2">
            <div className="relative" ref={loginDropdownRef}
              onKeyDown={event => {
                if (event.key === 'Escape' && loginMenuOpen) {
                  setLoginMenuOpen(false)
                  loginDropdownRef.current?.querySelector('button')?.focus()
                }
              }}>
              {loading ? (
                <div className="h-11 w-11" aria-label="Checking account" />
              ) : account && role ? (
                <>
                  <button type="button" aria-label={'Account for ' + displayName}
                    aria-expanded={loginMenuOpen} aria-controls={loginMenuOpen ? 'account-panel' : undefined}
                    className="profile-trigger inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#D5E3DC] bg-white p-1 pr-2 text-[#145A43] hover:border-[#145A43] focus-visible:outline-2"
                    onClick={() => {
                      setMobileMenuOpen(false)
                      setOpenDesktopDropdown(null)
                      setLoginMenuOpen(open => !open)
                    }}>
                    {role === 'librarian'
                      ? <LibrarianPhoto key={account.id} name={displayName} fallback={avatar} />
                      : <AccountPhoto name={displayName} url={details?.profile_photo_url || avatar} />}
                    <ChevronDown size={16} aria-hidden="true" />
                  </button>
                  {loginMenuOpen && (
                    <div id="account-panel" className="account-panel absolute right-0 top-full z-50 mt-2 w-60 max-w-[72vw] rounded-xl border border-[#DFEAE4] bg-white p-1.5 text-left shadow-lg">
                      <div className="mb-1 border-b border-[#E5EAE7] px-3 py-2.5">
                        <p className="text-sm font-bold text-[#183F31] [overflow-wrap:anywhere]">{displayName}</p>
                        <p className="text-xs text-[#53695D]">{roleNames[role]}</p>
                      </div>
                      <Link className={accountItem} to={getDashboardPath(role)}>
                        <LayoutDashboard size={17} /> Dashboard
                      </Link>
                      {profilePath && (
                        <Link className={accountItem} to={profilePath}><UserCheck size={17} /> My Profile</Link>
                      )}
                      <button type="button" className={accountItem} onClick={() => void logout()} disabled={leaving}>
                        <span><LogOut size={17} /></span> {leaving ? 'Signing out…' : 'Logout'}
                      </button>
                      {logoutError && <p role="alert" className="px-3 py-2 text-sm text-red-800">Unable to sign out. Please try again.</p>}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    aria-expanded={loginMenuOpen} onClick={() => {setMobileMenuOpen(false);setLoginMenuOpen(!loginMenuOpen)}}
                    className="min-h-[44px] px-3.5 sm:px-4 rounded-xl bg-[#145A43] hover:bg-[#083D30] text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>Login</span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>

                  {loginMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl border border-[#E5EAE7] shadow-lg py-1.5 z-50">
                      <Link
                        to="/login/faculty"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[#202B27] hover:bg-[#F7F9F8] hover:text-[#145A43]"
                      >
                        <UserCheck className="h-4 w-4 text-[#145A43]" />
                        Faculty Login
                      </Link>
                      <Link
                        to="/login/student"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[#202B27] hover:bg-[#F7F9F8] hover:text-[#145A43]"
                      >
                        <GraduationCap className="h-4 w-4 text-[#C8A45D]" />
                        Student Login
                      </Link>
                    </div>
                  )}
                </>
              )}
            </div>

            <button
              type="button"
              aria-expanded={mobileMenuOpen} onClick={() => {setLoginMenuOpen(false);setMobileMenuOpen(!mobileMenuOpen)}}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="xl:hidden min-h-[44px] min-w-[44px] rounded-xl border border-[#E5EAE7] flex items-center justify-center text-[#202B27] hover:bg-[#F7F9F8]"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Expandable Menu */}
        {mobileMenuOpen && (
          <div className="xl:hidden border-t border-[#E5EAE7] bg-white px-4 py-3 space-y-1 max-h-[75vh] overflow-y-auto">
            <div className="px-3 pb-2 mb-1 border-b border-[#E5EAE7]">
              <p className="text-xs font-bold text-[#145A43]">B. M. Shah Mahavidyalaya, Ziliya</p>
              <p className="text-[11px] text-[#52635D]">BMS Smart Campus · Bachelor of Rural Studies</p>
            </div>
            {NAV_ITEMS.map((item) => (
              <div key={item.label} className="space-y-1">
                <Link
                  to={item.to || '/'}
                  className="flex items-center justify-between min-h-[44px] px-3 rounded-xl text-sm font-semibold text-[#202B27] hover:bg-[#F7F9F8] hover:text-[#145A43]"
                >
                  {item.label}
                </Link>
                {item.children && (
                  <div className="pl-4 space-y-0.5 border-l-2 border-[#E5EAE7] ml-3">
                    {item.children.map((sub) => (
                      <Link
                        key={sub.label}
                        to={sub.to}
                        className="flex items-center min-h-[44px] px-3 rounded-lg text-sm text-[#52635D] hover:text-[#145A43]"
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="public-reading flex-1">{children}</main>

      {/* Website Footer */}
      <footer className="bg-[#083D30] text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
                <img src="/seal.webp" alt="" className="rounded-lg bg-white p-1"/>
              </div>
              <div>
                <p className="font-bold text-base">B. M. Shah Mahavidyalaya, Ziliya</p>
                <p className="text-xs text-white/70">BMS Smart Campus · B.R.S. College Portal</p>
              </div>
            </div>
            <p className="text-sm text-white/75 leading-relaxed">
              Dedicated to rural education, community development, and holistic academic growth through the 4-year Bachelor of Rural Studies (B.R.S.) programme.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#C8A45D]">
              Quick Links
            </h2>
            <ul className="space-y-2 text-sm text-white/80">
              <li><Link to="/about" className="hover:text-white">About College</Link></li>
              <li><Link to="/academics" className="hover:text-white">B.R.S. Course & Departments</Link></li>
              <li><Link to="/faculty-profiles" className="hover:text-white">Faculty Profiles</Link></li>
              <li><Link to="/notices" className="hover:text-white">Notices & Events</Link></li>
              <li><Link to="/gallery" className="hover:text-white">Photo Gallery</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#C8A45D]">
              Student & Faculty
            </h2>
            <ul className="space-y-2 text-sm text-white/80">
              <li><Link to="/login/student" className="hover:text-white">Student Login</Link></li>
              <li><Link to="/register" className="hover:text-white">New Student Registration</Link></li>
              <li><Link to="/registration-status" className="hover:text-white">Check Application Status</Link></li>
              <li><Link to="/login/faculty" className="hover:text-white">Faculty Login</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#C8A45D]">
              Contact Us
            </h2>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#C8A45D] shrink-0 mt-0.5" />
                <span>{contact?.address || 'B. M. Shah Mahavidyalaya, Ziliya, Ziliya, Gujarat, India'}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#C8A45D] shrink-0" />
                <span>{contact?.phone || '02734 288347'}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#C8A45D] shrink-0" />
                <span>{contact?.email || 'bmmvzilia@yahoo.com'}</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/65">
            <p>© {new Date().getFullYear()} B. M. Shah Mahavidyalaya, Ziliya. All rights reserved.</p>
            <p>B. M. Shah Mahavidyalaya · Ziliya</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
