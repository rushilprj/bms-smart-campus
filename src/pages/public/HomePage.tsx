import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bell,
  BookOpen,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Images,
  Mail,
  MapPin,
  Phone,
  Users,
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'
import { PageMeta } from '@/components/seo/PageMeta'

type Banner = Database['public']['Tables']['cms_banners']['Row']
type Notice = Database['public']['Tables']['notices']['Row']
type PublicFaculty = Database['public']['Tables']['cms_public_faculty']['Row']
type GalleryAlbum = Database['public']['Tables']['cms_gallery_albums']['Row']
type ContactInfo = Database['public']['Tables']['cms_contact_info']['Row']

export function HomePage() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [activeSlide, setActiveSlide] = useState(0)
  const [notices, setNotices] = useState<Notice[]>([])
  const [faculty, setFaculty] = useState<PublicFaculty[]>([])
  const [albums, setAlbums] = useState<GalleryAlbum[]>([])
  const [contact, setContact] = useState<ContactInfo | null>(null)

  useEffect(() => {
    void Promise.all([
      supabase
        .from('cms_banners')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true }),
      supabase
        .from('notices')
        .select('*')
        .eq('audience', 'Public Website')
        .order('created_at', { ascending: false })
        .limit(4),
      supabase
        .from('cms_public_faculty')
        .select('*')
        .order('display_order', { ascending: true })
        .limit(4),
      supabase
        .from('cms_gallery_albums')
        .select('*')
        .order('event_date', { ascending: false })
        .limit(4),
      supabase.from('cms_contact_info').select('*').limit(1).maybeSingle(),
    ]).then(([bRes, nRes, fRes, gRes, cRes]) => {
      if (bRes.data) setBanners(bRes.data)
      if (nRes.data) setNotices(nRes.data)
      if (fRes.data) setFaculty(fRes.data)
      if (gRes.data) setAlbums(gRes.data)
      if (cRes.data) setContact(cRes.data)
    })
  }, [])

  useEffect(() => {
    if (banners.length <= 1) return
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % banners.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [banners.length])

  const currentBanner = banners[activeSlide]

  return (
    <div className="space-y-12 sm:space-y-16">
      <PageMeta
        title="BM SHAH ZILIYA — B.R.S. College & BMS Smart Campus"
        description="Official website and BMS Smart Campus portal of BM SHAH ZILIYA, offering the 4-year (8-semester) Bachelor of Rural Studies (B.R.S.) programme in Gujarat."
      />
      {/* 1. Responsive Hero Banner Slider */}
      <section className="relative bg-[#083D30] text-white overflow-hidden">
        {banners.length > 0 && currentBanner ? (
          <div className="relative w-full">
            {/* Mobile Portrait Image (1080x1350 aspect) */}
            <img
              src={currentBanner.mobile_image_url}
              alt={currentBanner.title || 'BM SHAH ZILIYA Banner'}
              className="md:hidden w-full aspect-[4/5] max-h-[540px] object-cover opacity-80"
            />
            {/* Desktop Wide Cinematic Image (1920x800 aspect) */}
            <img
              src={currentBanner.desktop_image_url}
              alt={currentBanner.title || 'BM SHAH ZILIYA Banner'}
              className="hidden md:block w-full aspect-[12/5] max-h-[520px] object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#083D30]/90 via-[#083D30]/40 to-transparent flex items-end">
              <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pb-10 sm:pb-14 space-y-3">
                {currentBanner.title ? (
                  <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold max-w-2xl leading-tight">
                    {currentBanner.title}
                  </h1>
                ) : (
                  <h1 className="sr-only">
                    BM SHAH ZILIYA — Bachelor of Rural Studies (B.R.S.)
                  </h1>
                )}
                {currentBanner.description && (
                  <p className="text-sm sm:text-base text-white/90 max-w-xl">
                    {currentBanner.description}
                  </p>
                )}
                {currentBanner.button_text &&
                  currentBanner.button_link &&
                  (currentBanner.button_link.startsWith('/') ? (
                    <Link
                      to={currentBanner.button_link}
                      className="inline-flex min-h-[44px] px-5 rounded-xl bg-[#C8A45D] hover:bg-[#b5924d] text-[#202B27] font-semibold text-sm items-center gap-2 transition-colors"
                    >
                      {currentBanner.button_text}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <a
                      href={currentBanner.button_link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] px-5 rounded-xl bg-[#C8A45D] hover:bg-[#b5924d] text-[#202B27] font-semibold text-sm items-center gap-2 transition-colors"
                    >
                      {currentBanner.button_text}
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  ))}
              </div>
            </div>

            {banners.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous banner"
                  onClick={() =>
                    setActiveSlide((prev) => (prev - 1 + banners.length) % banners.length)
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur flex items-center justify-center text-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next banner"
                  onClick={() => setActiveSlide((prev) => (prev + 1) % banners.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur flex items-center justify-center text-white"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 relative">
            <div className="max-w-2xl space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-[#C8A45D]/40 px-3.5 py-1 text-xs font-semibold text-[#C8A45D]">
                <GraduationCap className="h-4 w-4" />
                Bachelor of Rural Studies (B.R.S.)
              </span>
              <h1 className="text-3xl sm:text-5xl font-bold leading-tight">
                Empowering Rural Leadership & Academic Excellence
              </h1>
              <p className="text-white/85 text-sm sm:text-base leading-relaxed">
                4-Year (8 Semesters) Undergraduate Programme — uniting academic knowledge, agricultural science, and community development.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/register"
                  className="min-h-[44px] px-5 rounded-xl bg-[#C8A45D] hover:bg-[#b5924d] text-[#202B27] font-semibold text-sm inline-flex items-center gap-2"
                >
                  Student Registration
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/academics"
                  className="min-h-[44px] px-5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm inline-flex items-center"
                >
                  Explore B.R.S. Course
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 2. Latest Notice Board Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">
              Updates
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-[#145A43]">Latest Notices & Events</h2>
          </div>
          <Link
            to="/notices"
            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {notices.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E5EAE7] p-6 text-sm text-[#52635D]">
            No public notices published yet. Check back soon for campus updates.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {notices.map((notice) => (
              <div
                key={notice.id}
                className="bg-white rounded-2xl border border-[#E5EAE7] p-5 shadow-sm space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FAF9F5] border border-[#C8A45D]/40 text-[#083D30]">
                    <Bell className="h-3.5 w-3.5 text-[#C8A45D]" />
                    {notice.category}
                  </span>
                  <span className="text-xs text-[#52635D] inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(notice.event_date || notice.created_at).toLocaleDateString('en-IN')}
                  </span>
                </div>
                <h3 className="font-bold text-base text-[#202B27]">{notice.title}</h3>
                <p className="text-sm text-[#52635D] line-clamp-2">{notice.description}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. About College & Principal's Message Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#E5EAE7] p-6 sm:p-8 shadow-sm space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">
            About College
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#145A43]">
            Rooted in Gandhian Values & Rural Studies
          </h2>
          <p className="text-sm text-[#52635D] leading-relaxed">
            BM SHAH ZILIYA focuses on practical rural development, sustainable agriculture, and community leadership — preparing graduates who uplift rural communities across Gujarat.
          </p>
          <Link
            to="/about"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
          >
            Read College History & Vision
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="bg-[#FAF9F5] rounded-2xl border border-[#E5EAE7] p-6 sm:p-8 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">
            Principal&apos;s Message
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#083D30]">
            Building Character Through Education
          </h2>
          <p className="text-sm text-[#52635D] leading-relaxed">
            &ldquo;Our mission is to combine academic rigor with hands-on rural fieldwork so every student becomes a capable, compassionate contributor to society.&rdquo;
          </p>
          <Link
            to="/about#principal"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
          >
            Read Full Message
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 4. B.R.S. Course & Campus Facilities Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <h2 className="sr-only">Academics &amp; Campus Overview</h2>
        <div className="bg-white rounded-2xl border border-[#E5EAE7] p-6 shadow-sm space-y-4">
          <div className="h-11 w-11 rounded-xl bg-[#145A43]/10 text-[#145A43] flex items-center justify-center">
            <BookOpen className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-bold text-[#202B27]">
            B.R.S. — Bachelor of Rural Studies
          </h3>
          <p className="text-sm text-[#52635D]">
            4 Years · 8 Semesters covering Agriculture, Rural Economics, Animal Husbandry, and Rural Development.
          </p>
          <Link
            to="/academics"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
          >
            Course & Departments
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5EAE7] p-6 shadow-sm space-y-4">
          <div className="h-11 w-11 rounded-xl bg-[#C8A45D]/15 text-[#083D30] flex items-center justify-center">
            <Building2 className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-bold text-[#202B27]">Campus & Facilities</h3>
          <p className="text-sm text-[#52635D]">
            Library, agricultural demonstration plots, computer lab, hostel, sports ground, and NSS activities.
          </p>
          <Link
            to="/campus"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
          >
            Explore Campus
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 5. Faculty Profiles Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">
              Academic Team
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-[#145A43]">Our Faculty</h2>
          </div>
          <Link
            to="/faculty-profiles"
            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {faculty.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E5EAE7] p-6 text-sm text-[#52635D] flex items-center gap-3">
            <Users className="h-5 w-5 text-[#145A43]" />
            Faculty profiles managed by HOD will appear here.
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {faculty.map((member) => (
              <div
                key={member.id}
                className="bg-white rounded-2xl border border-[#E5EAE7] p-4 text-center space-y-3 shadow-sm"
              >
                <div className="w-20 h-20 mx-auto rounded-full overflow-hidden bg-[#FAF9F5] border border-[#E5EAE7] flex items-center justify-center">
                  {member.photo_url ? (
                    <img
                      src={member.photo_url}
                      alt={member.full_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Users className="h-8 w-8 text-[#145A43]/60" />
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#202B27]">{member.full_name}</h3>
                  <p className="text-xs text-[#52635D]">{member.designation}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 6. Photo Gallery Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">
              Memories
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-[#145A43]">Photo Gallery</h2>
          </div>
          <Link
            to="/gallery"
            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
          >
            View Albums
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {albums.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E5EAE7] p-6 text-sm text-[#52635D] flex items-center gap-3">
            <Images className="h-5 w-5 text-[#145A43]" />
            Campus photo albums will appear here once uploaded by HOD.
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {albums.map((album) => (
              <Link
                key={album.id}
                to={`/gallery?album=${album.id}`}
                className="group bg-white rounded-2xl border border-[#E5EAE7] overflow-hidden shadow-sm"
              >
                <div className="aspect-[4/3] bg-[#FAF9F5] overflow-hidden">
                  {album.cover_image_url ? (
                    <img
                      src={album.cover_image_url}
                      alt={album.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#145A43]/40">
                      <Images className="h-8 w-8" />
                    </div>
                  )}
                </div>
                <div className="p-3.5">
                  <h3 className="font-semibold text-sm text-[#202B27] truncate">{album.title}</h3>
                  {album.event_date && (
                    <p className="text-xs text-[#52635D] mt-0.5">
                      {new Date(album.event_date).toLocaleDateString('en-IN')}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 7. Contact Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-2xl border border-[#E5EAE7] p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">
              Reach Us
            </p>
            <h2 className="text-xl font-bold text-[#145A43]">Contact BM SHAH ZILIYA</h2>
            <div className="flex flex-wrap gap-4 text-sm text-[#52635D] pt-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#145A43]" />
                {contact?.address || 'BM SHAH ZILIYA, Ziliya, Gujarat, India'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-4 w-4 text-[#145A43]" />
                {contact?.phone || '+91 00000 00000'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-4 w-4 text-[#145A43]" />
                {contact?.email || 'info@bmscollege.edu.in'}
              </span>
            </div>
          </div>
          <Link
            to="/contact"
            className="min-h-[44px] px-5 rounded-xl bg-[#145A43] hover:bg-[#083D30] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shrink-0"
          >
            View Location & Map
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
