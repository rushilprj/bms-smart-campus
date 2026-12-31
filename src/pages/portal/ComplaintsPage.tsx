import { ActionForm, ActionFeedback, useActionFeedback } from '@/components/ActionForm'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, FileText, Loader2, MessageSquareWarning, Send } from 'lucide-react'
import { getDashboardPath, useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { openPrivateAttachment } from '@/lib/storage'
import type { Database } from '@/types/database'

type ComplaintRow = Database['public']['Tables']['complaints']['Row'] & {
  students?: { full_name: string | null; student_id: string | null } | null
  faculty?: { full_name: string | null } | null
}

export function ComplaintsPage() {
  const { profile, student, faculty, user } = useAuth()
  const isHod = profile?.role === 'hod'
  const canSend =
    (profile?.role === 'student' && student?.status === 'active') || profile?.role === 'faculty'

  const [complaints, setComplaints] = useState<ComplaintRow[]>([])
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const { clear, report, feedback } = useActionFeedback()

  const loadComplaints = useCallback(async () => {
    const { data, error } = await supabase
      .from('complaints')
      .select('*, students(full_name, student_id), faculty(full_name)')
      .order('created_at', { ascending: false })
    if (error) {
      report('list', error.message)
      return
    }
    setComplaints((data as unknown as ComplaintRow[]) ?? [])
  }, [])

  useEffect(() => {
    void loadComplaints()
  }, [loadComplaints])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canSend || !subject.trim() || !description.trim()) return
    setBusy(true)
    clear()

    let attachmentUrl: string | null = null
    if (file) {
      const ext = file.name.split('.').pop() || 'pdf'
      const path = `${user?.id || 'user'}/${Date.now()}.${ext}`
      const { error: upErr } = await supabase.storage
        .from('complaint-attachments')
        .upload(path, file)
      if (upErr) {
        setBusy(false)
        report('complaint', upErr.message)
        return
      }
      attachmentUrl = path
    }

    const { error } = await supabase.from('complaints').insert({
      sender_role: profile!.role as 'student' | 'faculty',
      student_id: profile!.role === 'student' ? student?.id : null,
      faculty_id: profile!.role === 'faculty' ? faculty?.id : null,
      subject: subject.trim(),
      description: description.trim(),
      attachment_url: attachmentUrl,
    })

    setBusy(false)
    if (error) {
      report('complaint', error.message)
      return
    }
    setSubject('')
    setDescription('')
    setFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    report('complaint', 'Complaint submitted privately to HOD.', true)
    void loadComplaints()
  }

  return (
    <div className="portal-page">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <Link
            to={profile ? getDashboardPath(profile.role) : '/'}
            className="crumb inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-[#145A43] flex items-center gap-2 mt-1">
            <MessageSquareWarning className="h-6 w-6" />
            Complaints
          </h1>
          <p className="text-xs text-[#52635D]">
            Complaints are private and delivered directly to the HOD with sender identity.
          </p>
        </div>

        {canSend && (
          <ActionForm onClear={clear}
            onSubmit={handleSubmit}
            className="flow-block space-y-3"
          >
            <h2 className="font-bold text-base text-[#145A43]">Send Complaint</h2>
            <label className="field-caption"><span>Subject *</span><input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
            /></label>
            <label className="field-caption"><span>Complaint *</span><textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[#E5EAE7] p-3 text-base"
            /></label>
            <label className="block text-xs space-y-1">
              <span>Image / PDF Attachment (Optional)</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm"
              />
            </label>
            <ActionFeedback {...feedback('complaint')} />
            <button
              type="submit"
              disabled={busy}
              className="min-h-[44px] px-5 rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Send Complaint
            </button>
          </ActionForm>
        )}

        <ActionFeedback {...feedback('list')} />
        <section className="space-y-3">
          <h2 className="font-bold text-lg">
            {isHod ? 'All Received Complaints' : 'My Submitted Complaints'}
          </h2>
          {complaints.length === 0 ? (
            <div className="flow-block quiet text-sm text-[#52635D]">
              No complaints found.
            </div>
          ) : (
            complaints.map((c) => (
              <div
                key={c.id}
                className="flow-block record-line space-y-1.5 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold">{c.subject}</h3>
                  <span className="text-xs text-[#52635D]">
                    {new Date(c.created_at).toLocaleString('en-IN')}
                  </span>
                </div>
                {isHod && (
                  <p className="text-xs font-semibold text-[#145A43]">
                    From:{' '}
                    {c.sender_role === 'student'
                      ? `${c.students?.full_name || 'Student'} (${c.students?.student_id || 'Student'})`
                      : `${c.faculty?.full_name || 'Faculty'} (Faculty)`}
                  </p>
                )}
                <p className="text-sm text-[#52635D] whitespace-pre-line">{c.description}</p>
                {c.attachment_url && (
                  <button
                    type="button"
                    onClick={async () => {
                      const err = await openPrivateAttachment('complaint-attachments', c.attachment_url!)
                      if (err) report('list', err)
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#145A43] hover:underline cursor-pointer pt-1"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    View Attachment
                  </button>
                )}
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  )
}
