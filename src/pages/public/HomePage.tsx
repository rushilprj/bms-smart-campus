import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Play, Pause,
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
  const [state,setState]=useState('loading')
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
      setState([bRes,nRes,fRes,gRes,cRes].some(r=>r.error)?'error':'ready')
      if (bRes.data) setBanners(bRes.data)
      if (nRes.data) setNotices(nRes.data)
      if (fRes.data) setFaculty(fRes.data)
      if (gRes.data) setAlbums(gRes.data)
      if (cRes.data) setContact(cRes.data)
    }).catch(()=>setState('error'))
  }, [])



  return (
    <div className="b-home">
      <PageMeta
        title="BM SHAH ZILIYA — B.R.S. College & BMS Smart Campus"
        description="Official website and BMS Smart Campus portal of BM SHAH ZILIYA, offering the 4-year (8-semester) Bachelor of Rural Studies (B.R.S.) programme in Gujarat."
      />
<Hero key={banners.map(b=>b.id).join()} banners={banners}/>
      {state==="error"&&<p className="load-error" role="alert">Some updates could not load. <button onClick={()=>window.location.reload()}>Try again</button></p>}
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
{state==="loading"?"Checking for updates…":state==="error"?"Notice board unavailable.":"No new public notices."} <Link to="/registration-status" className="underline">Check application status</Link>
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
            Learning through service
          </h2>
          <p className="text-sm text-[#52635D] leading-relaxed">
            At Ziliya, the classroom extends to the farm and the village. Our students connect agricultural practice with rural economics and community service.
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
Read the Principal’s welcome to students and families joining our community in Ziliya.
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

{faculty.length>0&&(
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
</section>)}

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
<div className="archive">{slides.map(s=><Link to="/gallery" key={s.image}><img loading="lazy" src={s.image} alt={s.title}/></Link>)}</div>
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
            <h2 className="text-xl font-bold text-[#145A43]">Visit B. M. Shah Mahavidyalaya</h2>
            <div className="flex flex-wrap gap-4 text-sm text-[#52635D] pt-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#145A43]" />
                {contact?.address || 'Ziliya, Chanasma, Patan, Gujarat, India'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-4 w-4 text-[#145A43]" />
                {contact?.phone || '02734 288347'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-4 w-4 text-[#145A43]" />
                {contact?.email || 'bmmvzilia@yahoo.com'}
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

const slides=[
  {image:'/campus.jpg',title:'Rural studies',accent:'in the field.',body:'Study agriculture, animal husbandry and community development at B. M. Shah Mahavidyalaya, Ziliya.',link:'/academics',button:'Explore B.R.S.'},
  {image:'/field.jpg',title:'Beyond the',accent:'classroom.',body:'Explore practical rural education through fieldwork, campus activities and community life.',link:'/campus',button:'Visit campus'},
  {image:'/gate.jpg',title:'Our roots',accent:'in Ziliya.',body:'Explore the Gandhian values behind our approach to education, service and self-reliance.',link:'/about',button:'Our story'}
]
function Hero({banners}:{banners:Banner[]}){
  const [index,setIndex]=useState(0)
  const [paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  const touch=useRef<number|null>(null)
  const total=banners.length||slides.length
  const active=index%total
  const custom=banners[active]
  const slide=slides[active%slides.length]
  function move(d:number){setIndex(i=>(i+total+d)%total)}
  useEffect(()=>{
    if(paused||total<2)return
    const timer=setInterval(()=>setIndex(i=>(i+1)%total),8000)
    return ()=>clearInterval(timer)
  },[total,paused])
  const url=custom?.button_link||slide.link
  return <>
    <section className="hero" aria-label="College highlights">
      <div className="hero-in">
        <div className="intro">
          <div className="kicker">Ziliya · Patan · Gujarat</div>
          <h1 className={custom?'custom':''}>{custom?.title||<>{slide.title} <em>{slide.accent}</em></>}</h1>
          <p>{custom?.description||slide.body}</p>
          <div className="hero-links">
            {/^(https?:\/\/|\/(?!\/))/i.test(url)&&<a href={url}>{custom?.button_text||(custom?.button_link?'Learn more':slide.button)} <ArrowRight size={16}/></a>}
            <Link to="/register">Student registration</Link>
          </div>
        </div>
        <div className="hero-art" onTouchStart={e=>touch.current=e.touches[0].clientX} onTouchEnd={e=>{
          if(touch.current===null)return
          const d=e.changedTouches[0].clientX-touch.current
          if(Math.abs(d)>54)move(d>0?-1:1)
          touch.current=null
        }}>
          <picture key={custom?.id||slide.image}>
            {custom?.mobile_image_url&&<source media="(max-width:700px)" srcSet={custom.mobile_image_url}/>}
            <img src={custom?.desktop_image_url||slide.image} alt={custom?.title||slide.title+' '+slide.accent} fetchPriority="high" onError={e=>{
              const im=e.currentTarget
              if(im.getAttribute('src')==='/gate.jpg')return
              im.parentElement?.querySelector('source')?.removeAttribute('srcset')
              im.src='/gate.jpg'
            }}/>
          </picture>
          {total>1&&<div className="controls">
            <button aria-label="Previous slide" onClick={()=>move(-1)}><ChevronLeft size={17}/></button>
            <span>{String(active+1).padStart(2,'0')} / {String(total).padStart(2,'0')}</span>
            <button aria-label="Next slide" onClick={()=>move(1)}><ChevronRight size={17}/></button>
            <button aria-label={paused?'Play slideshow':'Pause slideshow'} onClick={()=>setPaused(!paused)}>{paused?<Play size={15}/>:<Pause size={15}/>}</button>
          </div>}
        </div>
      </div>
    </section>
    <nav className="quick" aria-label="Quick links">
      <Link to="/academics"><BookOpen/>4 years · 8 semesters</Link>
      <Link to="/notices"><Calendar/>Notice board</Link>
      <Link to="/login/student"><GraduationCap/>Student portal</Link>
      <Link to="/contact"><MapPin/>Visit campus</Link>
    </nav>
  </>
}
