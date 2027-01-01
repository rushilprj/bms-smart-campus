import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useRef,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'

export type UserRole = Database['public']['Enums']['user_role']
export type ProfileRow = Database['public']['Tables']['profiles']['Row']
export type FacultyRow = Database['public']['Tables']['faculty']['Row']
export type StudentRow = Database['public']['Tables']['students']['Row']

interface ResolveLoginResult {
  ok: boolean
  auth_email?: string
  role?: UserRole
  status?: string
  error?: string
}

interface AuthContextValue {
  session: Session | null
  user: User | null
  profile: ProfileRow | null
  faculty: FacultyRow | null
  student: StudentRow | null
  semesterTeacherSemesters: number[]
  isSemesterTeacher: boolean
  loading: boolean
  signInWithIdentifier: (
    identifier: string,
    password: string,
    loginType: 'faculty' | 'student' | 'librarian'
  ) => Promise<{ error: string | null; role?: UserRole }>
  signOut: () => Promise<boolean>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function getDashboardPath(role: UserRole): string {
  switch (role) {
    case 'librarian':
      return '/library'
    case 'hod':
      return '/hod'
    case 'faculty':
      return '/faculty'
    case 'student':
      return '/student'
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<ProfileRow | null>(null)
  const [faculty, setFaculty] = useState<FacultyRow | null>(null)
  const [student, setStudent] = useState<StudentRow | null>(null)
  const [semesterTeacherSemesters, setSemesterTeacherSemesters] = useState<number[]>([])
  const [loading, setLoading] = useState(true)
  const manualLogin = useRef(false)
  const requestNumber = useRef(0)

  const clearRoleState = useCallback(() => {
    requestNumber.current++
    setProfile(null)
    setFaculty(null)
    setStudent(null)
    setSemesterTeacherSemesters([])
  }, [])

  const loadRoleData = useCallback(
    async (authUser: User | null, loginType?: 'student' | 'faculty' | 'librarian'): Promise<ProfileRow | null> => {
      const request = ++requestNumber.current
      if (!authUser) {
        clearRoleState()
        return null
      }

      const { data: profileData, error: profileErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle()

      if (request !== requestNumber.current) return null
      if (profileErr || !profileData) {
        clearRoleState()
        return null
      }

      // Let the login form report a mismatch before exposing any account UI.
      if (loginType && (!profileData.is_active ||
          (profileData.role !== loginType && !(loginType === 'faculty' && profileData.role === 'hod')))) {
        return profileData
      }

      if (profileData.role === 'faculty') {
        const { data: facultyData } = await supabase
          .from('faculty')
          .select('*')
          .eq('user_id', authUser.id)
          .maybeSingle()

        if (request !== requestNumber.current) return null
        setFaculty(facultyData ?? null)
        setStudent(null)

        if (facultyData) {
          const { data: semRows } = await supabase
            .from('semester_teachers')
            .select('semester_number')
            .eq('faculty_id', facultyData.id)

          if (request !== requestNumber.current) return null
          setSemesterTeacherSemesters(
            (semRows ?? []).map((r) => r.semester_number).sort((a, b) => a - b)
          )
        } else {
          setSemesterTeacherSemesters([])
        }
      } else if (profileData.role === 'student') {
        const { data: studentData } = await supabase
          .from('students')
          .select('*')
          .eq('user_id', authUser.id)
          .maybeSingle()

        if (request !== requestNumber.current) return null
        setStudent(studentData ?? null)
        setFaculty(null)
        setSemesterTeacherSemesters([])
      } else {
        setFaculty(null)
        setStudent(null)
        setSemesterTeacherSemesters([])
      }

      setProfile(profileData)
      return profileData
    },
    [clearRoleState]
  )

  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(async ({ data: { session: currentSession } }) => {
      if (!mounted) return
      setSession(currentSession)
      setUser(currentSession?.user ?? null)
      await loadRoleData(currentSession?.user ?? null)
      if (mounted) setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return
      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      // The sign-in handler loads the same profile and validates the chosen portal.
      if (manualLogin.current && nextSession?.user) return
      void loadRoleData(nextSession?.user ?? null).finally(() => {
        if (mounted) setLoading(false)
      })
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [loadRoleData])

  const refreshProfile = useCallback(async () => {
    await loadRoleData(user)
  }, [loadRoleData, user])

  const signInWithIdentifier = useCallback(
    async (
      identifier: string,
      password: string,
      loginType: 'faculty' | 'student' | 'librarian'
    ): Promise<{ error: string | null; role?: UserRole }> => {
      const trimmed = identifier.trim()
      if (!trimmed || !password) {
        return { error: 'Please enter both your login ID and password.' }
      }

      let email = trimmed
      if (loginType !== 'librarian') {
        const { data: rpcRaw, error: rpcErr } = await supabase.rpc('resolve_login_email', {
          p_identifier: trimmed,
          p_login_type: loginType,
        })

        if (rpcErr) {
          return { error: 'Unable to verify account. Please try again.' }
        }

        const resolved = rpcRaw as unknown as ResolveLoginResult | null
        if (!resolved?.ok || !resolved.auth_email) {
          return { error: resolved?.error ?? 'Invalid login credentials.' }
        }
        email = resolved.auth_email
      }

      manualLogin.current = true
      try {
        const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (authErr || !authData.user) {
          return { error: authErr?.status === 400
            ? 'Please check your login details and try again.'
            : 'Sign-in is unavailable right now. Please try again later.' }
        }

        const loadedProfile = await loadRoleData(authData.user, loginType)
        const matchingRole = loadedProfile?.role === loginType || (loginType === 'faculty' && loadedProfile?.role === 'hod')
        if (!matchingRole || !loadedProfile?.is_active) {
          await supabase.auth.signOut()
          if (loginType === 'librarian' && loadedProfile?.is_active && !matchingRole) {
            return {
              error:
                loadedProfile.role === 'student'
                  ? 'This account is not a Librarian account. Please use Student Login.'
                  : 'This account is not a Librarian account. Please use Faculty / HOD Login.',
            }
          }
          return { error: 'Your account is not active. Please contact the HOD.' }
        }

        void supabase.from('activity_logs').insert({
          actor_id: authData.user.id,
          actor_role: loadedProfile.role,
          action: 'user_login',
          entity_type: 'auth',
          entity_id: authData.user.id,
          details: { login_type: loginType },
        })

        return { error: null, role: loadedProfile.role }
      } finally {
        manualLogin.current = false
      }
    },
    [loadRoleData]
  )

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut()
    if (error) return false
    clearRoleState()
    return true
  }, [clearRoleState])

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        faculty,
        student,
        semesterTeacherSemesters,
        isSemesterTeacher: semesterTeacherSemesters.length > 0,
        loading,
        signInWithIdentifier,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
