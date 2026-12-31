import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './reading.css'
import './library.css'

const root = createRoot(document.getElementById('root')!)
import('./App.tsx')
  .then(({ default: App }) => root.render(<StrictMode><App /></StrictMode>))
  .catch(() => {
    root.render(
      <main className="mx-auto mt-16 max-w-lg rounded-xl bg-white p-6 text-[#103f32]">
        <h1 className="text-xl font-semibold">B. M. Shah Mahavidyalaya</h1>
        <p role="alert" className="mt-3">The portal could not start. Reload the page. If this continues, ask the college team to check the Supabase configuration and website build.</p>
        <button className="mt-4 rounded-xl bg-[#145A43] px-4 py-3 text-white" onClick={() => location.reload()}>Reload portal</button>
      </main>
    )
  })
