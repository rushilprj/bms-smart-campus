import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Bell, Calendar, ExternalLink, FileText } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'
import { PageMeta } from '@/components/seo/PageMeta'

type Notice = Database['public']['Tables']['notices']['Row']

const CATEGORIES = ['All', 'General Notice', 'Event', 'Announcement', 'Recruitment', 'Other']

export function PublicNoticesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeCat = searchParams.get('category') || 'All'
  const [notices, setNotices] = useState<Notice[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setErrorMsg(null)
    let query = supabase
      .from('notices')
      .select('*')
      .eq('audience', 'Public Website')
      .order('created_at', { ascending: false })

    if (activeCat !== 'All') {
      query = query.eq('category', activeCat as Notice['category'])
    }

    query.then(({ data, error }) => {
      if (error) {
        setErrorMsg(error.message || 'Unable to load notices.')
        setNotices([])
        setLoading(false)
        return
      }
      setNotices(data ?? [])
      setLoading(false)
    })
  }, [activeCat])

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <PageMeta
        title={
          activeCat !== 'All'
            ? `${activeCat} — Notices & Events | BM SHAH ZILIYA`
            : 'Notices, Events & Announcements | BM SHAH ZILIYA'
        }
        description="View official college notices, upcoming events, announcements, and recruitment updates published by BM SHAH ZILIYA."
        canonicalPath="/notices"
      />
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">Notice Board</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#145A43]">Notices & Events</h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSearchParams(cat === 'All' ? {} : { category: cat })}
            className={`min-h-[40px] px-3.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              activeCat === cat
                ? 'bg-[#145A43] text-white'
                : 'bg-white border border-[#E5EAE7] text-[#202B27] hover:border-[#145A43]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flow-block quiet text-sm text-[#52635D]">
          Loading notices...
        </div>
      ) : errorMsg ? (
        <div className="flow-block quiet text-sm text-red-700" role="alert">
          {errorMsg}
        </div>
      ) : notices.length === 0 ? (
        <div className="flow-block quiet text-sm text-[#52635D]">
          No notices found in this category.
        </div>
      ) : (
        <div className="space-y-4">
          {notices.map((notice) => (
            <article
              key={notice.id}
              className="flow-block space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FAF9F5] border border-[#C8A45D]/40 text-[#083D30]">
                  <Bell className="h-3.5 w-3.5 text-[#C8A45D]" />
                  {notice.category}
                </span>
                <span className="text-xs text-[#52635D] inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {new Date(notice.event_date || notice.created_at).toLocaleDateString('en-IN')}
                </span>
              </div>
              <h2 className="text-lg font-bold text-[#202B27]">{notice.title}</h2>
              <p className="text-sm text-[#52635D] whitespace-pre-line">{notice.description}</p>
              {notice.image_url && (
                <img
                  src={notice.image_url}
                  alt={notice.title}
                  className="rounded-xl max-h-80 object-contain border border-[#E5EAE7]"
                />
              )}
              <div className="flex flex-wrap gap-3 pt-1">
                {notice.pdf_url && (
                  <a
                    href={notice.pdf_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
                  >
                    <FileText className="h-4 w-4" />
                    View PDF Attachment
                  </a>
                )}
                {notice.external_link && (
                  <a
                    href={notice.external_link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open Link
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
