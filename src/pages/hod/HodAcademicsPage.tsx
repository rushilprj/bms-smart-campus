import { ActionForm, ActionFeedback, useActionFeedback } from '@/components/ActionForm'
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
  const [loadError, setLoadError] = useState<string | null>(null)
  const { clear, report, feedback } = useActionFeedback()

  const [newYear, setNewYear] = useState('')
  const [newCourseCode, setNewCourseCode] = useState('')
  const [newCourseName, setNewCourseName] = useState('')
  const [subCourseId, setSubCourseId] = useState('')
  const [subSem, setSubSem] = useState('1')
  const [subName, setSubName] = useState('')
  const [subCode, setSubCode] = useState('')

  const loadAll = useCallback(async () => {
    setLoadError(null)
    const [yRes, cRes, sRes] = await Promise.all([
      supabase.from('academic_years').select('*').order('name', { ascending: false }),
      supabase.from('courses').select('*').order('code'),
      supabase.from('subjects').select('*').order('semester_number').order('name'),
    ])
    const err = yRes.error || cRes.error || sRes.error
    if (err) {
      setLoadError(err.message || 'Failed to load academic configuration.')
      return
    }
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
    if (error) report('year', error.message)
    else {
      setNewYear('')
      report('year', 'Academic year added.', true)
      void loadAll()
    }
  }

  async function handleSetCurrentYear(id: string) {
    const { error: resetErr } = await supabase
      .from('academic_years')
      .update({ is_current: false })
      .neq('id', id)
    if (resetErr) {
      report('year', resetErr.message)
      return
    }
    const { error } = await supabase
      .from('academic_years')
      .update({ is_current: true })
      .eq('id', id)
    if (error) {
      report('year', error.message)
      return
    }
    report('year', 'Current academic year updated.', true)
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
      report('course', error?.message || 'Failed to add course.')
      return
    }
    const semRows = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
      course_id: created.id,
      semester_number: n,
      academic_year_label:
        n <= 2 ? 'First Year' : n <= 4 ? 'Second Year' : n <= 6 ? 'Third Year' : 'Fourth Year',
    }))
    const { error: semestersError } = await supabase.from('semesters').insert(semRows)
    if (semestersError) {
      report('course', 'Course saved, but the semesters could not be added. ' + semestersError.message)
      void loadAll()
      return
    }
    setNewCourseCode('')
    setNewCourseName('')
    report('course', 'Course and 8 semesters added.', true)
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
    if (error) report('subject', error.message)
    else {
      setSubName('')
      setSubCode('')
      report('subject', 'Subject added.', true)
      void loadAll()
    }
  }

  async function handleDeleteSubject(id: string) {
    const { error } = await supabase.from('subjects').delete().eq('id', id)
    if (error) {
      report('subject', error.message)
      return
    }
    report('subject', 'Subject deleted.', true)
    void loadAll()
  }

  return (
    <div className="portal-page">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <Link
            to="/hod"
            className="crumb inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-[#145A43]">Academic &amp; System Configuration</h1>
        </div>

        {loadError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 flex items-center justify-between gap-3"
          >
            <span>Could not load academic data: {loadError}</span>
            <button
              type="button"
              onClick={() => void loadAll()}
              className="shrink-0 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Academic Years */}
        <section className="flow-block space-y-4">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <Calendar className="h-5 w-5 text-[#145A43]" />
            Academic Years
          </h2>
          <ActionForm onClear={clear} onSubmit={handleAddYear} className="flex flex-wrap items-end gap-2">
            <label className="field-caption"><span>Academic year *</span><input
              type="text"
              required aria-label="Academic year" value={newYear}
              onChange={(e) => setNewYear(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
            /></label>
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Year
            </button>
          <ActionFeedback {...feedback('year')} />
          </ActionForm>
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
        <section className="flow-block space-y-4">
          <h2 className="font-bold text-lg">Courses</h2>
          <ActionForm onClear={clear} onSubmit={handleAddCourse} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="field-caption"><span>Course Code</span><input
              required value={newCourseCode}
              onChange={(e) => setNewCourseCode(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
            /></label>
            <label className="field-caption"><span>Course Full Name</span><input
              required value={newCourseName}
              onChange={(e) => setNewCourseName(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
            /></label>
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Course
            </button>
          <ActionFeedback {...feedback('course')} />
          </ActionForm>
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
        <section className="flow-block space-y-4">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#145A43]" />
            Subjects (Semester 1–8)
          </h2>
          <ActionForm onClear={clear} onSubmit={handleAddSubject} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <label className="field-caption"><span>Course *</span><select
              required aria-label="Course" value={subCourseId}
              onChange={(e) => setSubCourseId(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.code}</option>
              ))}
            </select></label>
            <label className="field-caption"><span>Semester</span><select
              value={subSem}
              onChange={(e) => setSubSem(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={String(s)}>Semester {s}</option>
              ))}
            </select></label>
            <label className="field-caption"><span>Subject Name</span><input
              required
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
            /></label>
            <label className="field-caption"><span>Subject Code (Optional)</span><input
              value={subCode}
              onChange={(e) => setSubCode(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
            /></label>
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Subject
            </button>
          <ActionFeedback {...feedback('subject')} />
          </ActionForm>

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
