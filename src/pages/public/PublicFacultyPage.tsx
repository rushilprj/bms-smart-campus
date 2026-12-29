import { useEffect, useState } from 'react'
import { Users } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'
import { PageMeta } from '@/components/seo/PageMeta'

type PublicFaculty = Database['public']['Tables']['cms_public_faculty']['Row']

export function PublicFacultyPage() {
  const [faculty, setFaculty] = useState<PublicFaculty[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('cms_public_faculty')
      .select('*')
      .order('display_order', { ascending: true })
      .then(({ data }) => {
        setFaculty(data ?? [])
        setLoading(false)
      })
  }, [])

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <PageMeta
        title="Teaching Faculty Profiles | BM SHAH ZILIYA"
        description="Meet the teaching faculty and academic mentors of the Bachelor of Rural Studies (B.R.S.) department at BM SHAH ZILIYA."
      />
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">Faculty</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#145A43]">Our Teaching Faculty</h1>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-[#E5EAE7] p-6 text-sm text-[#52635D]">
          Loading faculty profiles...
        </div>
      ) : faculty.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E5EAE7] p-6 text-sm text-[#52635D]">
          For faculty information, please <a href="/contact" className="underline">contact the college office</a>.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {faculty.map((member) => (
            <div
              key={member.id}
              className="bg-white rounded-2xl border border-[#E5EAE7] p-5 text-center space-y-3 shadow-sm"
            >
              <div className="w-24 h-24 mx-auto rounded-full overflow-hidden bg-[#FAF9F5] border border-[#E5EAE7] flex items-center justify-center">
                {member.photo_url ? (
                  <img
                    src={member.photo_url}
                    alt={member.full_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Users className="h-9 w-9 text-[#145A43]/60" />
                )}
              </div>
              <div>
                <h2 className="font-bold text-sm sm:text-base text-[#202B27]">{member.full_name}</h2>
                <p className="text-xs sm:text-sm text-[#52635D]">{member.designation}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
