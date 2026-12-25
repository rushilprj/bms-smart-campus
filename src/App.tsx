import { BrowserRouter, Route, Routes } from 'react-router-dom'

function HomePage() {
  return (
    <main className="min-h-screen bg-[#F7F9F8] text-[#202B27] flex items-center justify-center p-6">
      <div className="max-w-lg w-full rounded-2xl bg-white border border-[#E5EAE7] p-8 shadow-sm text-center space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#FAF9F5] border border-[#C8A45D]/40 px-3 py-1 text-xs font-semibold text-[#083D30]">
          React + Vite + TypeScript + Supabase
        </div>
        <h1 className="text-2xl font-bold text-[#145A43]">
          BMS Smart Campus
        </h1>
        <p className="text-sm text-[#52635D]">
          Base project setup is ready. Light-theme, mobile-first architecture configured with Tailwind CSS, shadcn/ui, and Supabase.
        </p>
      </div>
    </main>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
