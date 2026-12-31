import { supabase } from '@/lib/supabase'

const MIME_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
}

export async function uploadPublicFile(
  bucket: 'cms-media' | 'student-photos' | 'faculty-photos' | 'notice-attachments',
  folder: string,
  file: File
): Promise<{ url: string | null; error: string | null }> {
  const rawExt = file.name.includes('.') ? file.name.split('.').pop()?.toLowerCase() : ''
  const ext =
    rawExt && /^(jpe?g|png|webp|pdf)$/.test(rawExt)
      ? rawExt
      : MIME_EXT[file.type] ?? (rawExt || 'jpg')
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

export async function openPrivateAttachment(
  bucket: 'leave-attachments' | 'complaint-attachments',
  path: string
): Promise<string | null> {
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 300)
  if (error || !data?.signedUrl) {
    return error?.message ?? 'Unable to open attachment.'
  }
  window.open(data.signedUrl, '_blank', 'noopener,noreferrer')
  return null
}
