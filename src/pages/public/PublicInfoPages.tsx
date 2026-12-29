import { useEffect, useState } from 'react'
import { Mail, MapPin, Phone } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'
import { PageMeta } from '@/components/seo/PageMeta'

type ContactInfo = Database['public']['Tables']['cms_contact_info']['Row']

export function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <PageMeta
        title="About Us — History, Vision & Principal's Message | B. M. Shah Mahavidyalaya, Ziliya"
        description="Learn about B. M. Shah Mahavidyalaya, Ziliya's college history, Gandhian values, vision and mission, Principal's message, and management guiding the B.R.S. programme."
      />
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">About Us</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#145A43]">B. M. Shah Mahavidyalaya, Ziliya</h1>
      </div>

      <section id="history" className="bg-white rounded-2xl border border-[#E5EAE7] p-6 sm:p-8 space-y-3">
        <h2 className="text-lg font-bold text-[#202B27]">College History</h2>
        <p className="text-sm text-[#52635D] leading-relaxed">
          Established with a vision to strengthen rural higher education, B. M. Shah Mahavidyalaya, Ziliya offers the Bachelor of Rural Studies (B.R.S.) programme combining classroom learning with field-based rural development.
        </p>
      </section>

      <section id="vision" className="bg-white rounded-2xl border border-[#E5EAE7] p-6 sm:p-8 space-y-3">
        <h2 className="text-lg font-bold text-[#202B27]">Vision & Mission</h2>
        <p className="text-sm text-[#52635D] leading-relaxed">
          To nurture socially responsible graduates equipped with knowledge of agriculture, rural economy, and sustainable community leadership.
        </p>
      </section>

      <section id="principal" className="bg-[#FAF9F5] rounded-2xl border border-[#E5EAE7] p-6 sm:p-8 space-y-3">
        <h2 className="text-lg font-bold text-[#083D30]">Principal&apos;s Message</h2>
        <p className="text-sm text-[#52635D] leading-relaxed">
          Education is most meaningful when it serves the community. We welcome students to a disciplined, supportive, and value-driven campus environment.
        </p>
      </section>

      <section id="management" className="bg-white rounded-2xl border border-[#E5EAE7] p-6 sm:p-8 space-y-3">
        <h2 className="text-lg font-bold text-[#202B27]">Management</h2>
        <p className="text-sm text-[#52635D] leading-relaxed">
          Guided by dedicated trustees, academic leaders, and department faculty committed to transparent governance and student welfare.
        </p>
      </section>
    </div>
  )
}

export function AcademicsPage() {
  const years = [
    { year: 'First Year', sems: 'Semester 1 & Semester 2' },
    { year: 'Second Year', sems: 'Semester 3 & Semester 4' },
    { year: 'Third Year', sems: 'Semester 5 & Semester 6' },
    { year: 'Fourth Year', sems: 'Semester 7 & Semester 8' },
  ]

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <PageMeta
        title="Academics & B.R.S. Course (4 Years / 8 Semesters) | B. M. Shah Mahavidyalaya, Ziliya"
        description="Explore the 4-year, 8-semester Bachelor of Rural Studies (B.R.S.) curriculum at B. M. Shah Mahavidyalaya, Ziliya covering Agriculture, Animal Husbandry, Rural Economics, and Rural Development."
      />
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">Academics</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#145A43]">
          B.R.S. — Bachelor of Rural Studies
        </h1>
        <p className="text-sm text-[#52635D]">4 Years · 8 Semesters Undergraduate Programme</p>
      </div>

      <section id="brs" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {years.map((item) => (
          <div key={item.year} className="bg-white rounded-2xl border border-[#E5EAE7] p-5 space-y-1.5">
            <p className="text-xs font-semibold text-[#C8A45D] uppercase">{item.year}</p>
            <h2 className="font-bold text-base text-[#202B27]">{item.sems}</h2>
          </div>
        ))}
      </section>

      <section id="departments" className="bg-white rounded-2xl border border-[#E5EAE7] p-6 sm:p-8 space-y-4">
        <h2 className="text-lg font-bold text-[#202B27]">Academic Focus Areas</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#52635D]">
          <div className="p-3.5 rounded-xl bg-[#F7F9F8] border border-[#E5EAE7]">Agriculture & Crop Science</div>
          <div className="p-3.5 rounded-xl bg-[#F7F9F8] border border-[#E5EAE7]">Animal Husbandry & Dairy</div>
          <div className="p-3.5 rounded-xl bg-[#F7F9F8] border border-[#E5EAE7]">Rural Economics & Cooperation</div>
          <div className="p-3.5 rounded-xl bg-[#F7F9F8] border border-[#E5EAE7]">Rural Development & Extension</div>
        </div>
      </section>
    </div>
  )
}

export function CampusPage() {
  const facilities = [
    { id: 'infrastructure', title: 'Academic Infrastructure', desc: 'Spacious classrooms, seminar hall, and computer laboratory.' },
    { id: 'facilities', title: 'Library & Hostel', desc: 'Well-stocked academic library and residential hostel facilities.' },
    { id: 'activities', title: 'NSS & Campus Activities', desc: 'Community camps, sports day, cultural events, and agricultural fieldwork.' },
  ]

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <PageMeta
        title="Campus, Infrastructure & Student Facilities | B. M. Shah Mahavidyalaya, Ziliya"
        description="Discover academic infrastructure, library, hostel facilities, NSS camps, sports, and agricultural fieldwork at B. M. Shah Mahavidyalaya, Ziliya."
      />
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">Campus Life</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#145A43]">Infrastructure & Facilities</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {facilities.map((f) => (
          <section key={f.id} id={f.id} className="bg-white rounded-2xl border border-[#E5EAE7] p-6 space-y-2">
            <h2 className="font-bold text-base text-[#202B27]">{f.title}</h2>
            <p className="text-sm text-[#52635D] leading-relaxed">{f.desc}</p>
          </section>
        ))}
      </div>
    </div>
  )
}

export function ContactPage() {
  const [contact, setContact] = useState<ContactInfo | null>(null)

  useEffect(() => {
    supabase
      .from('cms_contact_info')
      .select('*')
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setContact(data)
      })
  }, [])

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <PageMeta
        title="Contact Us & Campus Location | B. M. Shah Mahavidyalaya, Ziliya"
        description="Find the campus address, phone number, email, and Google Maps location for B. M. Shah Mahavidyalaya, Ziliya in Ziliya, Gujarat."
      />
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">Contact Us</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#145A43]">College Contact & Location</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E5EAE7] p-5 space-y-2">
          <MapPin className="h-5 w-5 text-[#145A43]" />
          <h2 className="font-bold text-sm">Address</h2>
          <p className="text-sm text-[#52635D]">{contact?.address || 'B. M. Shah Mahavidyalaya, Ziliya, Ziliya, Gujarat, India'}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5EAE7] p-5 space-y-2">
          <Phone className="h-5 w-5 text-[#145A43]" />
          <h2 className="font-bold text-sm">Phone</h2>
          <p className="text-sm text-[#52635D]">{contact?.phone || '02734 288347'}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5EAE7] p-5 space-y-2">
          <Mail className="h-5 w-5 text-[#145A43]" />
          <h2 className="font-bold text-sm">Email</h2>
          <p className="text-sm text-[#52635D]">{contact?.email || 'bmmvzilia@yahoo.com'}</p>
        </div>
      </div>

      <a className="underline" target="_blank" rel="noopener noreferrer" href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(contact?.address || "B M Shah Mahavidyalaya Ziliya Chanasma Patan Gujarat")}>Open Google Maps</a>
      {contact?.google_maps_embed_url && (
        <div className="bg-white rounded-2xl border border-[#E5EAE7] overflow-hidden shadow-sm">
          <iframe
            title="B. M. Shah Mahavidyalaya, Ziliya Google Map"
            src={contact.google_maps_embed_url}
            className="w-full h-80 border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      )}
    </div>
  )
}
