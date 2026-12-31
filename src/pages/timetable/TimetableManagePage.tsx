import { ActionForm, ActionFeedback, useActionFeedback } from '@/components/ActionForm'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Eye, Loader2, Plus, Send, Trash2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'

type CourseRow = Database['public']['Tables']['courses']['Row']
type SubjectRow = Database['public']['Tables']['subjects']['Row']
type FacultyRow = Database['public']['Tables']['faculty']['Row']
type EntryRow = Database['public']['Tables']['timetable_entries']['Row']

const DAYS = [
  { num: 1, label: 'Monday' },
  { num: 2, label: 'Tuesday' },
  { num: 3, label: 'Wednesday' },
  { num: 4, label: 'Thursday' },
  { num: 5, label: 'Friday' },
  { num: 6, label: 'Saturday' },
  { num: 0, label: 'Sunday' },
]

export function TimetableManagePage() {
  const { profile, semesterTeacherSemesters, user } = useAuth()
  const isHod = profile?.role === 'hod'
  const allowedSemesters = isHod ? [1, 2, 3, 4, 5, 6, 7, 8] : semesterTeacherSemesters

  const [courses, setCourses] = useState<CourseRow[]>([])
  const [courseId, setCourseId] = useState('')
  const [semester, setSemester] = useState<number>(() => allowedSemesters[0] ?? 1)
  const [subjects, setSubjects] = useState<SubjectRow[]>([])
  const [facultyList, setFacultyList] = useState<FacultyRow[]>([])
  const [draftEntries, setDraftEntries] = useState<EntryRow[]>([])
  const [previewMode, setPreviewMode] = useState(false)
  const [busy, setBusy] = useState(false)
  const { report, feedback, clear } = useActionFeedback()

  const [breakStart, setBreakStart] = useState('11:00')
  const [breakEnd, setBreakEnd] = useState('11:30')

  const [newEntry, setNewEntry] = useState({
    day_of_week: '1',
    slot_order: '1',
    start_time: '09:00',
    end_time: '10:00',
    subject_id: '',
    faculty_id: '',
    lecture_type: 'Theory' as 'Theory' | 'Practical',
  })

  useEffect(() => {
    Promise.all([
      supabase.from('courses').select('*').eq('is_active', true).order('code'),
      supabase.from('faculty').select('*').eq('status', 'active').order('full_name'),
    ]).then(([cRes, fRes]) => {
      if (cRes.error || fRes.error) {
        report(
          'publish',
          cRes.error?.message || fRes.error?.message || 'Failed to load courses or faculty.'
        )
        return
      }
      const cList = cRes.data ?? []
      setCourses(cList)
      if (cList.length > 0 && !courseId) setCourseId(cList[0].id)
      setFacultyList(fRes.data ?? [])
    })
  }, [courseId, report])

  const loadSemesterData = useCallback(async () => {
    if (!courseId) return
    const [subRes, entRes, setRes] = await Promise.all([
      supabase
        .from('subjects')
        .select('*')
        .eq('course_id', courseId)
        .eq('semester_number', semester)
        .eq('is_active', true)
        .order('name'),
      supabase
        .from('timetable_entries')
        .select('*')
        .eq('course_id', courseId)
        .eq('semester_number', semester)
        .eq('is_draft', true)
        .order('day_of_week')
        .order('start_time'),
      supabase
        .from('timetable_settings')
        .select('*')
        .eq('course_id', courseId)
        .eq('semester_number', semester)
        .maybeSingle(),
    ])
    if (subRes.error || entRes.error || setRes.error) {
      report(
        'publish',
        subRes.error?.message ||
          entRes.error?.message ||
          setRes.error?.message ||
          'Failed to load semester timetable data.'
      )
      return
    }
    setSubjects(subRes.data ?? [])
    setDraftEntries(entRes.data ?? [])
    if (setRes.data) {
      if (setRes.data.break_start) setBreakStart(setRes.data.break_start.slice(0, 5))
      if (setRes.data.break_end) setBreakEnd(setRes.data.break_end.slice(0, 5))
    }
  }, [courseId, semester])

  useEffect(() => {
    void loadSemesterData()
  }, [loadSemesterData])

  async function handleAddDraftEntry(e: FormEvent) {
    e.preventDefault()
    if (!courseId || !newEntry.subject_id || !newEntry.faculty_id) {
      report('draft', 'Please select Subject and Faculty.')
      return
    }
    if (newEntry.end_time <= newEntry.start_time) {
      report('draft', 'End Time must be after Start Time.')
      return
    }
    if (newEntry.start_time < breakEnd && newEntry.end_time > breakStart) {
      report('draft', 'Lecture cannot overlap with the Semester Break Time.')
      return
    }
    setBusy(true)
    clear()
    const { error } = await supabase.from('timetable_entries').insert({
      course_id: courseId,
      semester_number: semester,
      day_of_week: Number(newEntry.day_of_week),
      slot_order: Number(newEntry.slot_order),
      start_time: newEntry.start_time,
      end_time: newEntry.end_time,
      subject_id: newEntry.subject_id,
      faculty_id: newEntry.faculty_id,
      lecture_type: newEntry.lecture_type,
      is_draft: true,
    })
    setBusy(false)
    if (error) {
      report('draft', error.message)
      return
    }
    report('draft', 'Lecture added to draft.', true)
    void loadSemesterData()
  }

  async function handleDeleteDraft(id: string) {
    clear()
    const { error } = await supabase.from('timetable_entries').delete().eq('id', id)
    if (error) {
      report('delete', error.message)
      return
    }
    void loadSemesterData()
  }

  async function handleSaveBreak() {
    if (!courseId) return report('break', 'Select a course before saving the break.')
    if (!breakStart || !breakEnd) return report('break', 'Enter both break times.')
    if (breakEnd <= breakStart) {
      report('break', 'Break End Time must be after Break Start Time.')
      return
    }
    setBusy(true)
    clear()
    const { error } = await supabase.from('timetable_settings').upsert(
      {
        course_id: courseId,
        semester_number: semester,
        break_start: breakStart,
        break_end: breakEnd,
        updated_by: user?.id ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'course_id,semester_number' }
    )
    setBusy(false)
    if (error) {
      report('break', error.message)
      return
    }
    report('break', 'Break time saved.', true)
  }

  async function handlePublish() {
    if (!courseId) return report('publish', 'Select a course to publish the timetable.')
    setBusy(true)
    clear()

    const { error } = await supabase.rpc('publish_timetable', {
      p_course_id: courseId,
      p_semester: semester,
      p_break_start: breakStart,
      p_break_end: breakEnd,
    })

    if (error) {
      setBusy(false)
      report('publish', error.message)
      return
    }

    await supabase.from('activity_logs').insert({
      actor_id: user?.id ?? null,
      actor_role: profile?.role ?? null,
      action: 'timetable_published',
      entity_type: 'timetable',
      entity_id: `${courseId}-sem-${semester}`,
    })

    setBusy(false)
    setPreviewMode(false)
    report('publish', `Semester ${semester} timetable published successfully!`, true)
  }

  if (allowedSemesters.length === 0) {
    return (
      <div className="portal-empty p-6 flex items-center justify-center">
        <div className="bg-white rounded-2xl border border-[#E5EAE7] p-6 max-w-md text-center space-y-3">
          <p className="font-bold text-[#145A43]">Access Restricted</p>
          <p className="text-sm text-[#52635D]">
            Only HOD or assigned Semester Teachers can manage timetables.
          </p>
          <Link to="/faculty" className="text-sm font-semibold text-[#145A43] hover:underline">
            Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="portal-page">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to={isHod ? '/hod' : '/faculty'}
              className="crumb inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-[#145A43]">
              Timetable Management (Draft → Preview → Publish)
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPreviewMode((p) => !p)}
              className="min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Eye className="h-4 w-4 text-[#145A43]" />
              {previewMode ? 'Edit Draft' : 'Preview'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handlePublish()}
              className="min-h-[44px] px-5 rounded-xl bg-[#145A43] hover:bg-[#083D30] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Publish Timetable
            </button>
          </div>
        </div>

        <ActionFeedback {...feedback('publish')} />

        {/* Course & Semester Selector + Break Time */}
        <div className="flow-block field-grid grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 items-end">
          <label className="text-xs space-y-1">
            <span className="font-semibold">Course</span>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.code}</option>
              ))}
            </select>
          </label>
          <label className="text-xs space-y-1">
            <span className="font-semibold">Semester</span>
            <select
              value={String(semester)}
              onChange={(e) => setSemester(Number(e.target.value))}
              className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white"
            >
              {allowedSemesters.map((s) => (
                <option key={s} value={String(s)}>Semester {s}</option>
              ))}
            </select>
          </label>
          <label className="text-xs space-y-1">
            <span className="font-semibold">Break Time</span>
            <div className="flex items-center gap-1.5">
              <input
                type="time"
                value={breakStart}
                onChange={(e) => setBreakStart(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-2 text-sm flex-1"
              />
              <span>–</span>
              <input
                type="time"
                value={breakEnd}
                onChange={(e) => setBreakEnd(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-2 text-sm flex-1"
              />
            </div>
          </label>
          <button
            type="button"
            onClick={() => void handleSaveBreak()}
            className="min-h-[44px] px-4 rounded-xl border border-[#145A43] text-[#145A43] text-sm font-semibold cursor-pointer"
          >
            Save Break Time
          </button>
        </div>
<ActionFeedback {...feedback('break')} />
        {/* Add Lecture Form (hidden in Preview mode) */}
        {!previewMode && (
          <ActionForm onClear={clear}
            onSubmit={handleAddDraftEntry}
            className="flow-block space-y-4"
          >
            <h2 className="font-bold text-base text-[#145A43]">Add Lecture to Draft</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm items-end">
              <label className="text-xs space-y-1">
                <span className="font-semibold text-[#52635D]">Day</span>
                <select
                  value={newEntry.day_of_week}
                  onChange={(e) => setNewEntry((p) => ({ ...p, day_of_week: e.target.value }))}
                  className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white"
                >
                  {DAYS.map((d) => (
                    <option key={d.num} value={String(d.num)}>{d.label}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs space-y-1">
                <span className="font-semibold text-[#52635D]">Start Time</span>
                <input
                  required type="time"
                  value={newEntry.start_time}
                  onChange={(e) => setNewEntry((p) => ({ ...p, start_time: e.target.value }))}
                  className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm"
                />
              </label>
              <label className="text-xs space-y-1">
                <span className="font-semibold text-[#52635D]">End Time</span>
                <input
                  required type="time"
                  value={newEntry.end_time}
                  onChange={(e) => setNewEntry((p) => ({ ...p, end_time: e.target.value }))}
                  className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm"
                />
              </label>
              <label className="field-caption"><span>Subject *</span><select
                required
                aria-label="Subject" value={newEntry.subject_id}
                onChange={(e) => setNewEntry((p) => ({ ...p, subject_id: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 bg-white"
              >
                <option value="">Select Subject</option>
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>{sub.name}</option>
                ))}
              </select></label>
              <label className="field-caption"><span>Faculty *</span><select
                required
                aria-label="Faculty" value={newEntry.faculty_id}
                onChange={(e) => setNewEntry((p) => ({ ...p, faculty_id: e.target.value }))}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 bg-white"
              >
                <option value="">Select Faculty</option>
                {facultyList.map((f) => (
                  <option key={f.id} value={f.id}>{f.full_name}</option>
                ))}
              </select></label>
              <label className="field-caption"><span>Lecture type</span><select
                value={newEntry.lecture_type}
                onChange={(e) =>
                  setNewEntry((p) => ({
                    ...p,
                    lecture_type: e.target.value as 'Theory' | 'Practical',
                  }))
                }
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 bg-white"
              >
                <option value="Theory">Theory</option>
                <option value="Practical">Practical</option>
              </select></label>
            </div>
            <ActionFeedback {...feedback('draft')} />
            <button
              type="submit"
              disabled={busy}
              className="min-h-[44px] px-5 rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Lecture
            </button>
          </ActionForm>
        )}

        <ActionFeedback {...feedback('delete')} />
        {/* Day-wise Weekly Grid/Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DAYS.map((day) => {
            const items = draftEntries.filter((d) => d.day_of_week === day.num)
            return (
              <div key={day.num} className="flow-block space-y-3">
                <div className="flex items-center justify-between border-b border-[#E5EAE7] pb-2">
                  <h3 className="font-bold text-base text-[#145A43]">{day.label}</h3>
                  <span className="text-xs text-[#52635D]">
                    Break: {breakStart}–{breakEnd}
                  </span>
                </div>
                {items.length === 0 ? (
                  <p className="text-sm text-[#52635D]">No Lectures</p>
                ) : (
                  <div className="space-y-2">
                    {items.map((item) => {
                      const sub = subjects.find((s) => s.id === item.subject_id)
                      const fac = facultyList.find((f) => f.id === item.faculty_id)
                      return (
                        <div
                          key={item.id}
                          className="rounded-xl bg-[#F7F9F8] border border-[#E5EAE7] p-3 flex items-center justify-between gap-3 text-sm"
                        >
                          <div>
                            <p className="font-bold text-[#202B27]">
                              {sub?.name || 'Subject'} ({item.lecture_type})
                            </p>
                            <p className="text-xs text-[#52635D]">
                              {item.start_time.slice(0, 5)} – {item.end_time.slice(0, 5)} · {fac?.full_name}
                            </p>
                          </div>
                          {!previewMode && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteDraft(item.id)}
                              className="text-red-600 p-1.5 rounded-lg hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
