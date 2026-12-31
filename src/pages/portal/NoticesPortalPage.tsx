import { ActionForm, ActionFeedback, useActionFeedback } from '@/components/ActionForm'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Bell,
  Calendar,
  ExternalLink,
  FileText,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react'
import { getDashboardPath, useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { uploadPublicFile } from '@/lib/storage'
import type { Database } from '@/types/database'

type NoticeRow = Database['public']['Tables']['notices']['Row']
type NoticeCategory = Database['public']['Enums']['notice_category']
type NoticeAudience = Database['public']['Enums']['notice_audience']

const CATEGORIES: NoticeCategory[] = [
  'General Notice',
  'Event',
  'Announcement',
  'Recruitment',
  'Other',
]

const AUDIENCES: NoticeAudience[] = [
  'Public Website',
  'All Students',
  'Selected Semesters',
  'All Faculty',
  'All Students + Faculty',
]

export function NoticesPortalPage() {
  const { profile, user } = useAuth()
  const isHod = profile?.role === 'hod'
  const canPublish = profile?.role === 'hod' || profile?.role === 'faculty'

  const [notices, setNotices] = useState<NoticeRow[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const { clear, report, feedback } = useActionFeedback()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<NoticeCategory>('General Notice')
  const [audience, setAudience] = useState<NoticeAudience>('All Students + Faculty')
  const [targetSems, setTargetSems] = useState<number[]>([1])
  const [eventDate, setEventDate] = useState('')
  const [externalLink, setExternalLink] = useState('')
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [imgFile, setImgFile] = useState<File | null>(null)
  const pdfInputRef = useRef<HTMLInputElement>(null)
  const imgInputRef = useRef<HTMLInputElement>(null)

  const loadNotices = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('notices')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) {
      report('list', error.message)
      setLoading(false)
      return
    }
    setNotices(data ?? [])
    setLoading(false)
  }, [report])

  useEffect(() => {
    void loadNotices()
  }, [loadNotices])

  async function handlePublish(e: FormEvent) {
    e.preventDefault()
    if (!canPublish || !title.trim() || !description.trim()) return
    if (category === 'Event' && !eventDate) {
      report('notice', 'Event Date is required for Event notices (auto-syncs to Academic Calendar).')
      return
    }
    if (audience === 'Selected Semesters' && targetSems.length === 0) {
      report('notice', 'Please select at least one semester for Selected Semesters audience.')
      return
    }

    setBusy(true)
    clear()

    let pdfUrl: string | null = null
    let imgUrl: string | null = null

    if (pdfFile) {
      const up = await uploadPublicFile('notice-attachments', 'pdfs', pdfFile)
      if (up.error) {
        setBusy(false)
        report('notice', up.error)
        return
      }
      pdfUrl = up.url
    }

    if (imgFile) {
      const up = await uploadPublicFile('notice-attachments', 'images', imgFile)
      if (up.error) {
        setBusy(false)
        report('notice', up.error)
        return
      }
      imgUrl = up.url
    }

    const { error } = await supabase.from('notices').insert({
      title: title.trim(),
      description: description.trim(),
      category,
      audience,
      target_semesters: audience === 'Selected Semesters' ? targetSems : null,
      event_date: category === 'Event' ? eventDate : null,
      pdf_url: pdfUrl,
      image_url: imgUrl,
      external_link: externalLink.trim() || null,
      created_by: user?.id ?? null,
    })

    setBusy(false)
    if (error) {
      report('notice', error.message)
      return
    }

    setTitle('')
    setDescription('')
    setEventDate('')
    setExternalLink('')
    setPdfFile(null)
    setImgFile(null)
    if (pdfInputRef.current) pdfInputRef.current.value = ''
    if (imgInputRef.current) imgInputRef.current.value = ''
    report('notice', 'Notice published immediately!', true)
    void loadNotices()
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from('notices').delete().eq('id', id)
    if (error) {
      report('list', error.message)
      return
    }
    report('list', 'Notice deleted.', true)
    void loadNotices()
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
          <h1 className="text-2xl font-bold text-[#145A43]">Notices &amp; Announcements</h1>
        </div>

        {canPublish && (
          <ActionForm onClear={clear}
            onSubmit={handlePublish}
            className="flow-block space-y-4"
          >
            <h2 className="font-bold text-lg text-[#145A43]">Publish New Notice</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <label className="field-caption"><span>Notice Title (English / Gujarati) *</span><input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 sm:col-span-2 text-base"
              /></label>
              <label className="field-caption"><span>Category</span><select
                value={category}
                onChange={(e) => setCategory(e.target.value as NoticeCategory)}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select></label>
              <label className="field-caption"><span>Audience</span><select
                value={audience}
                onChange={(e) => setAudience(e.target.value as NoticeAudience)}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 bg-white"
              >
                {AUDIENCES.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select></label>

              {category === 'Event' && (
                <label className="text-xs space-y-1 sm:col-span-2">
                  <span className="font-semibold">Event Date * (Auto-syncs to Academic Calendar)</span>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-base"
                  />
                </label>
              )}

              {audience === 'Selected Semesters' && (
                <div className="sm:col-span-2 flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <label
                      key={s}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EAE7] text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={targetSems.includes(s)}
                        onChange={(e) =>
                          setTargetSems((prev) =>
                            e.target.checked ? [...prev, s] : prev.filter((x) => x !== s)
                          )
                        }
                      />
                      Sem {s}
                    </label>
                  ))}
                </div>
              )}

              <label className="field-caption"><span>Description (English / Gujarati) *</span><textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-xl border border-[#E5EAE7] p-3 sm:col-span-2 text-base"
              /></label>
              <label className="field-caption"><span>External Link (Optional)</span><input
                type="url"
                value={externalLink}
                onChange={(e) => setExternalLink(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 sm:col-span-2 text-base"
              /></label>
              <label className="text-xs space-y-1">
                <span>PDF Attachment (Optional)</span>
                <input
                  ref={pdfInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-sm"
                />
              </label>
              <label className="text-xs space-y-1">
                <span>Image Attachment (Optional)</span>
                <input
                  ref={imgInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImgFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-sm"
                />
              </label>
            </div>
            <ActionFeedback {...feedback('notice')} />
            <button
              type="submit"
              disabled={busy}
              className="min-h-[44px] px-5 rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Publish Immediately
            </button>
          </ActionForm>
        )}
<ActionFeedback {...feedback('list')} />

        <div className="space-y-3">
          {loading ? (
            <div className="flow-block quiet text-sm text-[#52635D]">
              Loading notices...
            </div>
          ) : notices.length === 0 ? (
            <div className="flow-block quiet text-sm text-[#52635D]">
              No notices available.
            </div>
          ) : (
            notices.map((n) => {
              const canDelete = isHod || n.created_by === user?.id
              return (
                <article
                  key={n.id}
                  className="flow-block space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#FAF9F5] border border-[#C8A45D]/40 text-[#083D30]">
                        <Bell className="h-3 w-3 text-[#C8A45D]" />
                        {n.category}
                      </span>
                      <span className="text-xs text-[#52635D]">{n.audience}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#52635D] inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(n.event_date || n.created_at).toLocaleDateString('en-IN')}
                      </span>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(n.id)}
                          className="text-red-600 p-1.5 rounded-lg hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  <h3 className="font-bold text-base">{n.title}</h3>
                  <p className="text-sm text-[#52635D] whitespace-pre-line">{n.description}</p>
                  {n.image_url && (
                    <img
                      src={n.image_url}
                      alt={n.title}
                      className="w-full max-h-80 object-cover rounded-xl border border-[#E5EAE7]"
                    />
                  )}
                  <div className="flex flex-wrap gap-3 text-xs font-semibold text-[#145A43]">
                    {n.pdf_url && (
                      <a href={n.pdf_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                        <FileText className="h-3.5 w-3.5" /> PDF
                      </a>
                    )}
                    {n.external_link && (
                      <a href={n.external_link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                        <ExternalLink className="h-3.5 w-3.5" /> Link
                      </a>
                    )}
                  </div>
                </article>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
