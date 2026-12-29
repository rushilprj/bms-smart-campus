import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, BookOpen, Calendar, Plus, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'

type AcademicYear = Database['public']['Tables']['academic_years']['Row']
type Course = Database['public']['Tables']['courses']['Row']
type Subject = Database['public']['Tables']['subjects']['Row']

export function HodAcademicsPage() {
  const [years, setYears] = useState<AcademicYear[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [msg, setMsg] = useState<string | null>(null)

  const [newYear, setNewYear] = useState('')
  const [newCourseCode, setNewCourseCode] = useState('')
  const [newCourseName, setNewCourseName] = useState('')
  const [subCourseId, setSubCourseId] = useState('')
  const [subSem, setSubSem] = useState('1')
  const [subName, setSubName] = useState('')
  const [subCode, setSubCode] = useState('')

  const loadAll = useCallback(async () => {
    const [yRes, cRes, sRes] = await Promise.all([
      supabase.from('academic_years').select('*').order('name', { ascending: false }),
      supabase.from('courses').select('*').order('code'),
      supabase.from('subjects').select('*').order('semester_number').order('name'),
    ])
    setYears(yRes.data ?? [])
    const cList = cRes.data ?? []
    setCourses(cList)
    if (cList.length > 0 && !subCourseId) {
      setSubCourseId(cList[0].id)
    }
    setSubjects(sRes.data ?? [])
  }, [subCourseId])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  async function handleAddYear(e: FormEvent) {
    e.preventDefault()
    if (!newYear.trim()) return
    const { error } = await supabase.from('academic_years').insert({ name: newYear.trim() })
    if (error) setMsg(error.message)
    else {
      setNewYear('')
      setMsg('Academic year added.')
      void loadAll()
    }
  }

  async function handleSetCurrentYear(id: string) {
    const { error: resetErr } = await supabase
      .from('academic_years')
      .update({ is_current: false })
      .neq('id', id)
    if (resetErr) {
      setMsg(resetErr.message)
      return
    }
    const { error } = await supabase
      .from('academic_years')
      .update({ is_current: true })
      .eq('id', id)
    if (error) {
      setMsg(error.message)
      return
    }
    setMsg('Current academic year updated.')
    void loadAll()
  }

  async function handleAddCourse(e: FormEvent) {
    e.preventDefault()
    if (!newCourseCode.trim() || !newCourseName.trim()) return
    const { data: created, error } = await supabase
      .from('courses')
      .insert({
        code: newCourseCode.trim(),
        name: newCourseName.trim(),
        duration_years: 4,
        total_semesters: 8,
      })
      .select()
      .single()
    if (error || !created) {
      setMsg(error?.message || 'Failed to add course.')
      return
    }
    const semRows = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
      course_id: created.id,
      semester_number: n,
      academic_year_label:
        n <= 2 ? 'First Year' : n <= 4 ? 'Second Year' : n <= 6 ? 'Third Year' : 'Fourth Year',
    }))
    await supabase.from('semesters').insert(semRows)
    setNewCourseCode('')
    setNewCourseName('')
    setMsg('Course and 8 semesters added.')
    void loadAll()
  }

  async function handleAddSubject(e: FormEvent) {
    e.preventDefault()
    if (!subCourseId || !subName.trim()) return
    const { error } = await supabase.from('subjects').insert({
      course_id: subCourseId,
      semester_number: Number(subSem),
      name: subName.trim(),
      code: subCode.trim() || null,
    })
    if (error) setMsg(error.message)
    else {
      setSubName('')
      setSubCode('')
      setMsg('Subject added.')
      void loadAll()
    }
  }

  async function handleDeleteSubject(id: string) {
    const { error } = await supabase.from('subjects').delete().eq('id', id)
    if (error) {
      setMsg(error.message)
      return
    }
    setMsg('Subject deleted.')
    void loadAll()
  }

  return (
    <div className="min-h-screen bg-[#F7F9F8] text-[#202B27] p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <Link
            to="/hod"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to HOD Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-[#145A43]">Academic &amp; System Configuration</h1>
        </div>

        {msg && (
          <div className="rounded-xl bg-[#FAF9F5] border border-[#C8A45D] px-4 py-3 text-sm text-[#083D30]">
            {msg}
          </div>
        )}

        {/* Academic Years */}
        <section className="bg-white rounded-2xl border border-[#E5EAE7] p-6 space-y-4">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <Calendar className="h-5 w-5 text-[#145A43]" />
            Academic Years
          </h2>
          <form onSubmit={handleAddYear} className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="e.g. 2027-28"
              value={newYear}
              onChange={(e) => setNewYear(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Year
            </button>
          </form>
          <div className="flex flex-wrap gap-2">
            {years.map((y) => (
              <button
                key={y.id}
                type="button"
                onClick={() => void handleSetCurrentYear(y.id)}
                className={`min-h-[40px] px-3.5 rounded-xl text-sm font-semibold border cursor-pointer ${
                  y.is_current
                    ? 'bg-[#145A43] text-white border-[#145A43]'
                    : 'bg-[#F7F9F8] text-[#202B27] border-[#E5EAE7]'
                }`}
              >
                {y.name} {y.is_current ? '· Current' : ''}
              </button>
            ))}
          </div>
        </section>

        {/* Courses */}
        <section className="bg-white rounded-2xl border border-[#E5EAE7] p-6 space-y-4">
          <h2 className="font-bold text-lg">Courses</h2>
          <form onSubmit={handleAddCourse} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              placeholder="Course Code (e.g. B.R.S.)"
              value={newCourseCode}
              onChange={(e) => setNewCourseCode(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
            />
            <input
              placeholder="Course Full Name"
              value={newCourseName}
              onChange={(e) => setNewCourseName(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Course
            </button>
          </form>
          <div className="space-y-2">
            {courses.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-[#E5EAE7] px-4 py-3 flex items-center justify-between text-sm"
              >
                <span className="font-semibold">
                  {c.code} — {c.name} ({c.duration_years} Years · {c.total_semesters} Semesters)
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Subjects */}
        <section className="bg-white rounded-2xl border border-[#E5EAE7] p-6 space-y-4">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#145A43]" />
            Subjects (Semester 1–8)
          </h2>
          <form onSubmit={handleAddSubject} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <select
              value={subCourseId}
              onChange={(e) => setSubCourseId(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.code}</option>
              ))}
            </select>
            <select
              value={subSem}
              onChange={(e) => setSubSem(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={String(s)}>Semester {s}</option>
              ))}
            </select>
            <input
              required
              placeholder="Subject Name (e.g. Agriculture)"
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
            />
            <input
              placeholder="Subject Code (Optional)"
              value={subCode}
              onChange={(e) => setSubCode(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Subject
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {subjects.map((sub) => (
              <div
                key={sub.id}
                className="rounded-xl border border-[#E5EAE7] px-4 py-2.5 flex items-center justify-between text-sm"
              >
                <span>
                  <span className="font-semibold text-[#145A43]">Sem {sub.semester_number}</span> · {sub.name}
                </span>
                <button
                  type="button"
                  onClick={() => void handleDeleteSubject(sub.id)}
                  className="text-red-600 p-1.5 rounded-lg hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
