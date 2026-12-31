import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, ArrowLeft } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'

type LogRow = Database['public']['Tables']['activity_logs']['Row']

export function HodActivityLogsPage() {
  const [logs, setLogs] = useState<LogRow[]>([])
  const [roleFilter, setRoleFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const loadLogs = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    let q = supabase
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100)

    if (roleFilter !== 'all') {
      q = q.eq('actor_role', roleFilter as NonNullable<LogRow['actor_role']>)
    }

    const { data, error } = await q
    if (error) {
      setLoadError(error.message || 'Failed to load activity logs.')
      setLogs([])
      setLoading(false)
      return
    }
    setLogs(data ?? [])
    setLoading(false)
  }, [roleFilter])

  useEffect(() => {
    void loadLogs()
  }, [loadLogs])

  return (
    <div className="portal-page">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to="/hod"
              className="crumb inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-[#145A43]">Activity Logs (HOD Only)</h1>
          </div>
          <label className="field-caption"><span>Role</span><select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3 text-sm bg-white"
          >
            <option value="all">All Roles</option>
            <option value="hod">HOD</option>
            <option value="faculty">Faculty</option>
            <option value="student">Student</option>
          </select></label>
        </div>

        <div className="flow-block divide-y divide-[#E5EAE7]">
          {loading ? (
            <div className="p-6 text-sm text-[#52635D]">Loading logs...</div>
          ) : loadError ? (
            <div
              role="alert"
              className="p-4 bg-red-50 text-red-800 text-sm font-medium flex items-center justify-between gap-3"
            >
              <span>Could not load activity logs: {loadError}</span>
              <button
                type="button"
                onClick={() => void loadLogs()}
                className="shrink-0 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100 cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : logs.length === 0 ? (
            <div className="p-6 text-sm text-[#52635D]">No activity logs recorded yet.</div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <Activity className="h-4 w-4 text-[#145A43] shrink-0" />
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{log.action}</p>
                    <p className="text-xs text-[#52635D]">
                      Role: {log.actor_role || 'system'} · Entity: {log.entity_type || '—'}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-[#52635D] shrink-0">
                  {new Date(log.created_at).toLocaleString('en-IN')}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
