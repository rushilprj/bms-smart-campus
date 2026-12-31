import { ActionForm, ActionFeedback, useActionFeedback } from '@/components/ActionForm'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  FileText,
  Loader2,
  Plus,
  XCircle,
} from 'lucide-react'
import { getDashboardPath, useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { openPrivateAttachment } from '@/lib/storage'
import type { Database } from '@/types/database'

type LeaveRow = Database['public']['Tables']['leave_applications']['Row']
type LeaveType = Database['public']['Enums']['leave_type']

const LEAVE_TYPES: LeaveType[] = ['Full Day', 'Half Day', 'Multiple Days']

const STATUS_BADGE: Record<LeaveRow['status'], string> = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  rejected: 'bg-red-50 text-red-800 border-red-200',
  cancelled: 'bg-slate-100 text-slate-700 border-slate-300',
}

export function LeaveManagementPage() {
  const { profile, student, faculty, isSemesterTeacher, semesterTeacherSemesters, user } = useAuth()
  const isHod = profile?.role === 'hod'
  const isGraduated = student?.status === 'graduated'
  const canApply = (profile?.role === 'student' && !isGraduated) || profile?.role === 'faculty'

  const [myLeaves, setMyLeaves] = useState<LeaveRow[]>([])
  const [reviewLeaves, setReviewLeaves] = useState<
    (LeaveRow & {
      students?: { full_name: string | null; current_semester: number } | null
      faculty?: { full_name: string | null } | null
    })[]
  >([])
  const { clear, report, feedback } = useActionFeedback()
  const [busy, setBusy] = useState(false)

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null)
  const [leaveType, setLeaveType] = useState<LeaveType>('Full Day')
  const [fromDate, setFromDate] = useState(() =>
    new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
  )
  const [toDate, setToDate] = useState(() =>
    new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
  )
  const [reason, setReason] = useState('')
  const [docFile, setDocFile] = useState<File | null>(null)
  const docInputRef = useRef<HTMLInputElement>(null)

  const [rejectReasonMap, setRejectReasonMap] = useState<Record<string, string>>({})

  const loadLeaves = useCallback(async () => {
    if (!profile) return

    if (profile.role === 'student' && student) {
      const { data, error } = await supabase
        .from('leave_applications')
        .select('*')
        .eq('student_id', student.id)
        .order('created_at', { ascending: false })
      if (error) {
        report('list', error.message)
      } else {
        setMyLeaves(data ?? [])
      }
    } else if (profile.role === 'faculty' && faculty) {
      const { data, error } = await supabase
        .from('leave_applications')
        .select('*')
        .eq('faculty_id', faculty.id)
        .order('created_at', { ascending: false })
      if (error) {
        report('list', error.message)
      } else {
        setMyLeaves(data ?? [])
      }
    }

    if (isHod) {
      const { data, error } = await supabase
        .from('leave_applications')
        .select('*, students(full_name, current_semester), faculty(full_name)')
        .order('created_at', { ascending: false })
      if (error) {
        report('list', error.message)
      } else {
        setReviewLeaves((data as typeof reviewLeaves) ?? [])
      }
    } else if (isSemesterTeacher) {
      const { data, error } = await supabase
        .from('leave_applications')
        .select('*, students(full_name, current_semester)')
        .eq('applicant_role', 'student')
        .order('created_at', { ascending: false })
      if (error) {
        report('list', error.message)
      } else {
        const list = (data as typeof reviewLeaves) ?? []
        setReviewLeaves(
          list.filter((l) =>
            semesterTeacherSemesters.includes(l.students?.current_semester ?? -1)
          )
        )
      }
    }
  }, [profile, student, faculty, isHod, isSemesterTeacher, semesterTeacherSemesters])

  useEffect(() => {
    void loadLeaves()
  }, [loadLeaves])

  async function handleSubmitLeave(e: FormEvent) {
    e.preventDefault()
    if (!canApply || !reason.trim()) return

    const finalTo = leaveType === 'Multiple Days' ? toDate : fromDate
    if (finalTo < fromDate) {
      report('leave', 'To Date cannot be earlier than From Date.')
      return
    }

    setBusy(true)
    clear()

    let docUrl: string | undefined
    if (docFile) {
      const ext = docFile.name.split('.').pop() || 'pdf'
      const path = `${user?.id || 'user'}/${Date.now()}.${ext}`
      const { error: upErr } = await supabase.storage
        .from('leave-attachments')
        .upload(path, docFile)
      if (upErr) {
        setBusy(false)
        report('leave', upErr.message)
        return
      }
      docUrl = path
    }

    if (editingId) {
      const { error } = await supabase
        .from('leave_applications')
        .update({
          leave_type: leaveType,
          from_date: fromDate,
          to_date: finalTo,
          reason: reason.trim(),
          ...(docUrl ? { document_url: docUrl } : {}),
        })
        .eq('id', editingId)
      setBusy(false)
      if (error) {
        report('leave', error.message)
        return
      }
      setEditingId(null)
      report('leave', 'Leave application updated.', true)
    } else {
      const { error } = await supabase.from('leave_applications').insert({
        applicant_role: profile!.role as 'student' | 'faculty',
        student_id: profile!.role === 'student' ? student?.id : null,
        faculty_id: profile!.role === 'faculty' ? faculty?.id : null,
        leave_type: leaveType,
        from_date: fromDate,
        to_date: finalTo,
        reason: reason.trim(),
        document_url: docUrl || null,
      })
      setBusy(false)
      if (error) {
        report('leave', error.message)
        return
      }
      report('leave', 'Leave application submitted.', true)
    }

    setReason('')
    setDocFile(null)
    if (docInputRef.current) docInputRef.current.value = ''
    void loadLeaves()
  }

  async function handleCancelLeave(id: string) {
    setBusy(true)
    clear()
    const { error } = await supabase
      .from('leave_applications')
      .update({ status: 'cancelled' })
      .eq('id', id)
    setBusy(false)
    if (error) {
      report('history', error.message)
      return
    }
    report('history', 'Leave application cancelled.', true)
    void loadLeaves()
  }

  async function handleReview(id: string, nextStatus: 'approved' | 'rejected') {
    setBusy(true)
    const { error } = await supabase
      .from('leave_applications')
      .update({
        status: nextStatus,
        rejection_reason: nextStatus === 'rejected' ? rejectReasonMap[id]?.trim() || null : null,
        reviewed_by: user?.id ?? null,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', id)
    setBusy(false)
    if (error) {
      report('review', error.message)
      return
    }
    report('review', `Leave ${nextStatus}.`, true)
    void loadLeaves()
  }

  return (
    <div className="portal-page">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <Link
            to={profile ? getDashboardPath(profile.role) : '/'}
            className="crumb inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-[#145A43]">Leave Management</h1>
        </div>

        <ActionFeedback {...feedback('list')} />

        {/* Apply / Edit Leave Form */}
        {canApply && (
          <ActionForm onClear={clear}
            onSubmit={handleSubmitLeave}
            className="flow-block space-y-4"
          >
            <h2 className="font-bold text-lg text-[#145A43]">
              {editingId ? 'Edit Pending Leave' : 'Apply for Leave'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <label className="field-caption"><span>Leave type</span><select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as LeaveType)}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 bg-white"
              >
                {LEAVE_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select></label>
              <label className="field-caption"><span>From date *</span><input
                type="date"
                required
                aria-label="From date" value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
              /></label>
              {leaveType === 'Multiple Days' && (
                <label className="field-caption"><span>To date *</span><input
                  type="date"
                  required
                  aria-label="To date" value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3"
                /></label>
              )}
            </div>
            <label className="field-caption"><span>Reason for leave *</span><textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-[#E5EAE7] p-3 text-base"
            /></label>
            <label className="block text-xs space-y-1">
              <span>Supporting Document (Optional)</span>
              <input
                ref={docInputRef}
                type="file"
                onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm"
              />
            </label>
            <ActionFeedback {...feedback('leave')} />
            <div className="flex gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null)
                    setReason('')
                  }}
                  className="min-h-[44px] px-4 rounded-xl border border-[#E5EAE7] text-sm font-semibold"
                >
                  Cancel Edit
                </button>
              )}
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] px-5 rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                {editingId ? 'Save Changes' : 'Submit Leave'}
              </button>
            </div>
          </ActionForm>
        )}

        {/* My Leave History */}
        {canApply && (
          <section className="space-y-3">
            <ActionFeedback {...feedback('history')} />
            <h2 className="font-bold text-lg">My Leave History</h2>
            {myLeaves.length === 0 ? (
              <div className="flow-block quiet text-sm text-[#52635D]">
                No leave applications yet.
              </div>
            ) : (
              myLeaves.map((l) => (
                <div
                  key={l.id}
                  className="flow-block record-line flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{l.leave_type}</span>
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
                          STATUS_BADGE[l.status]
                        }`}
                      >
                        {l.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#52635D]">
                      {l.from_date}
                      {l.to_date !== l.from_date ? ` to ${l.to_date}` : ''} · {l.reason}
                    </p>
                    {l.rejection_reason && (
                      <p className="text-xs text-red-700">Reason: {l.rejection_reason}</p>
                    )}
                    {l.document_url && (
                      <button
                        type="button"
                        onClick={async () => {
                          const err = await openPrivateAttachment('leave-attachments', l.document_url!)
                          if (err) report('history', err)
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#145A43] hover:underline cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        View Attachment
                      </button>
                    )}
                  </div>
                  {l.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(l.id)
                          setLeaveType(l.leave_type)
                          setFromDate(l.from_date)
                          setToDate(l.to_date)
                          setReason(l.reason)
                        }}
                        className="min-h-[40px] px-3 rounded-xl border border-[#E5EAE7] text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCancelLeave(l.id)}
                        className="min-h-[40px] px-3 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </section>
        )}

        {/* Review Queue (Semester Teacher for Students; HOD for Faculty + View All) */}
        {(isHod || isSemesterTeacher) && (
          <section className="space-y-3">
            <ActionFeedback {...feedback('review')} />
            <h2 className="font-bold text-lg text-[#145A43]">
              {isHod ? 'All Leave Requests (Approve Faculty Leaves)' : 'Student Leave Approvals'}
            </h2>
            {reviewLeaves.length === 0 ? (
              <div className="flow-block quiet text-sm text-[#52635D]">
                No leave requests found.
              </div>
            ) : (
              reviewLeaves.map((l) => {
                const canApproveThis =
                  l.status === 'pending' &&
                  ((isHod && l.applicant_role === 'faculty') ||
                    (isSemesterTeacher && l.applicant_role === 'student'))
                return (
                  <div
                    key={l.id}
                    className="flow-block space-y-3 text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-bold">
                          {l.applicant_role === 'student'
                            ? `${l.students?.full_name || 'Student'} (Sem ${l.students?.current_semester ?? ''})`
                            : `${l.faculty?.full_name || 'Faculty'} (Faculty)`}
                        </p>
                        <p className="text-xs text-[#52635D]">
                          {l.leave_type} · {l.from_date}
                          {l.to_date !== l.from_date ? ` to ${l.to_date}` : ''}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
                          STATUS_BADGE[l.status]
                        }`}
                      >
                        {l.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#202B27]">{l.reason}</p>
                    {l.document_url && (
                      <button
                        type="button"
                        onClick={async () => {
                          const err = await openPrivateAttachment('leave-attachments', l.document_url!)
                          if (err) report('review', err)
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#145A43] hover:underline cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        View Attachment
                      </button>
                    )}

                    {canApproveThis && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <label className="field-caption"><span>Rejection reason (optional)</span><input
                          type="text"
                          value={rejectReasonMap[l.id] || ''}
                          onChange={(e) =>
                            setRejectReasonMap((p) => ({ ...p, [l.id]: e.target.value }))
                          }
                          className="flex-1 min-w-[180px] min-h-[40px] rounded-xl border border-[#E5EAE7] px-3 text-xs"
                        /></label>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleReview(l.id, 'approved')}
                          className="min-h-[40px] px-3.5 rounded-xl bg-[#145A43] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleReview(l.id, 'rejected')}
                          className="min-h-[40px] px-3.5 rounded-xl bg-red-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </section>
        )}
      </div>
    </div>
  )
}
