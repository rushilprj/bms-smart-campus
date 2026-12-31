import { useEffect, useState } from 'react'
import { Users } from 'lucide-react'
import { PageMeta } from '@/components/seo/PageMeta'

import { publicStaff, type PublicPerson as PublicFaculty } from '@/lib/library'

export function PublicFacultyPage() {
  const [faculty, setFaculty] = useState<PublicFaculty[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    publicStaff()
      .then(({ data, error }) => {
        if (error) {
          setErrorMsg(error.message || 'Unable to load faculty profiles right now.')
          setLoading(false)
          return
        }
        setFaculty(data ?? [])
        setLoading(false)
      })
  }, [])

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <PageMeta
        title="Faculty & Staff Profiles | BM SHAH ZILIYA"
        description="Meet the faculty, librarians and academic mentors of the Bachelor of Rural Studies (B.R.S.) department at BM SHAH ZILIYA."
      />
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">College team</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#145A43]">Our Faculty & Staff</h1>
      </div>

      {loading ? (
        <div className="flow-block quiet text-sm text-[#52635D]">
          Loading staff profiles…
        </div>
      ) : errorMsg ? (
        <div className="flow-block quiet text-sm text-red-700" role="alert">
          {errorMsg}
        </div>
      ) : faculty.length === 0 ? (
        <div className="flow-block quiet text-sm text-[#52635D]">
          For staff information, please <a href="/contact" className="underline">contact the college office</a>.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {faculty.map((member, i) => (
            <div
              key={i}
              className="flow-block directory-entry text-center space-y-3"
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
                  {member.department && <p className="text-sm">{member.department}</p>}
                  {member.qualification && <p className="text-xs">{member.qualification}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
