import { ActionFeedback } from '@/components/ActionForm'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Clock } from 'lucide-react'
import { getDashboardPath, useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'

interface JoinedEntry {
  id: string
  day_of_week: number
  semester_number: number
  start_time: string
  end_time: string
  lecture_type: 'Theory' | 'Practical'
  subjects: { name: string } | null
  faculty: { full_name: string | null } | null
}

const DAYS = [
  { num: 1, label: 'Monday' },
  { num: 2, label: 'Tuesday' },
  { num: 3, label: 'Wednesday' },
  { num: 4, label: 'Thursday' },
  { num: 5, label: 'Friday' },
  { num: 6, label: 'Saturday' },
  { num: 0, label: 'Sunday' },
]

export function TimetableViewPage() {
  const { profile, student, faculty } = useAuth()
  const [entries, setEntries] = useState<JoinedEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!profile) return
    setLoading(true)
    setErrorMsg(null)

    let q = supabase
      .from('timetable_entries')
      .select('id, day_of_week, semester_number, start_time, end_time, lecture_type, subjects(name), faculty(full_name)')
      .eq('is_draft', false)
      .order('start_time')

    if (profile.role === 'student' && student) {
      q = q.eq('course_id', student.course_id).eq('semester_number', student.current_semester)
    } else if (profile.role === 'faculty' && faculty) {
      q = q.eq('faculty_id', faculty.id)
    }

    q.then(({ data, error }) => {
      if (error) {
        setErrorMsg(error.message)
        setEntries([])
        setLoading(false)
        return
      }
      setEntries((data as unknown as JoinedEntry[]) ?? [])
      setLoading(false)
    })
  }, [profile, student, faculty])

  return (
    <div className="portal-page">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <Link
              to={profile ? getDashboardPath(profile.role) : '/'}
              className="crumb inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-[#145A43] flex items-center gap-2 mt-1">
              <CalendarDays className="h-6 w-6" />
              {profile?.role === 'faculty' ? 'My Assigned Lectures' : 'Weekly Timetable'}
            </h1>
          </div>
        </div>

        {loading ? (
          <div className="flow-block quiet text-sm text-[#52635D]">
            Loading timetable...
          </div>
        ) : errorMsg ? (
          <ActionFeedback message={errorMsg} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DAYS.map((day) => {
              const items = entries.filter((e) => e.day_of_week === day.num)
              return (
                <div
                  key={day.num}
                  className="flow-block space-y-3"
                >
                  <h2 className="font-bold text-base text-[#145A43] border-b border-[#E5EAE7] pb-2">
                    {day.label}
                  </h2>
                  {items.length === 0 ? (
                    <p className="text-sm text-[#52635D]">No Lectures</p>
                  ) : (
                    <div className="space-y-2">
                      {items.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-xl bg-[#F7F9F8] border border-[#E5EAE7] p-3 text-sm space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#202B27]">
                              {item.subjects?.name || 'Subject'}
                            </span>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#FAF9F5] border border-[#C8A45D]/50 text-[#083D30]">
                              {item.lecture_type}
                            </span>
                          </div>
                          <p className="text-xs text-[#52635D] flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5" />
                            {item.start_time.slice(0, 5)} – {item.end_time.slice(0, 5)}
                            {profile?.role === 'faculty'
                              ? ` · Sem ${item.semester_number}`
                              : ` · ${item.faculty?.full_name || ''}`}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
