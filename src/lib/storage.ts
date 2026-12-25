import { supabase } from '@/lib/supabase'

export async function uploadPublicFile(
  bucket: 'cms-media' | 'student-photos' | 'faculty-photos' | 'notice-attachments',
  folder: string,
  file: File
): Promise<{ url: string | null; error: string | null }> {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const safeName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const { error: uploadErr } = await supabase.storage.from(bucket).upload(safeName, file, {
    cacheControl: '3600',
    upsert: false,
  })

  if (uploadErr) {
    return { url: null, error: uploadErr.message }
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(safeName)
  return { url: data.publicUrl, error: null }
}
