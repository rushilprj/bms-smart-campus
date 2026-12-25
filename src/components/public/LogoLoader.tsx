import { useEffect, useState } from 'react'
import { GraduationCap } from 'lucide-react'

const LOADER_SESSION_KEY = 'bms_initial_loader_shown'

export function LogoLoader() {
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem(LOADER_SESSION_KEY)
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (!visible) return
    try {
      sessionStorage.setItem(LOADER_SESSION_KEY, '1')
    } catch {
      // ignore storage errors
    }
    const timer = setTimeout(() => setVisible(false), 1100)
    return () => clearTimeout(timer)
  }, [visible])

  if (!visible) return null

  return (
    <div
      aria-label="Loading BM SHAH ZILIYA"
      className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center gap-4 animate-in fade-in duration-300"
    >
      <div className="h-20 w-20 rounded-2xl bg-[#145A43] text-white flex items-center justify-center shadow-md scale-100 animate-pulse">
        <GraduationCap className="h-11 w-11 text-[#C8A45D]" />
      </div>
      <div className="text-center space-y-1">
        <p className="text-lg font-bold text-[#145A43] tracking-tight">BM SHAH ZILIYA</p>
        <p className="text-xs font-medium text-[#52635D]">BMS Smart Campus · Bachelor of Rural Studies</p>
      </div>
      <div className="w-36 h-1 bg-[#E5EAE7] rounded-full overflow-hidden">
        <div className="h-full bg-[#145A43] rounded-full animate-[loading_1s_ease-in-out_infinite]" />
      </div>
    </div>
  )
}
