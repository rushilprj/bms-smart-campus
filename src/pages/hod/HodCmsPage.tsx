import { ActionForm, ActionFeedback, useActionFeedback } from '@/components/ActionForm'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ImagePlus, Loader2, Plus, Save, Trash2, Users, Images, MapPin } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { uploadPublicFile } from '@/lib/storage'
import type { Database } from '@/types/database'

type Banner = Database['public']['Tables']['cms_banners']['Row']
type PublicFaculty = Database['public']['Tables']['cms_public_faculty']['Row']
type Album = Database['public']['Tables']['cms_gallery_albums']['Row']
type Photo = Database['public']['Tables']['cms_gallery_photos']['Row']
type ContactInfo = Database['public']['Tables']['cms_contact_info']['Row']

type TabKey = 'banners' | 'faculty' | 'gallery' | 'contact'

export function HodCmsPage() {
  const [tab, setTab] = useState<TabKey>('banners')
  const [banners, setBanners] = useState<Banner[]>([])
  const [faculty, setFaculty] = useState<PublicFaculty[]>([])
  const [albums, setAlbums] = useState<Album[]>([])
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null)
  const [albumPhotos, setAlbumPhotos] = useState<Photo[]>([])
  const [contact, setContact] = useState<ContactInfo | null>(null)
  const [busy, setBusy] = useState(false)
  const { clear, report, feedback } = useActionFeedback()

  // Banner form state
  const [bTitle, setBTitle] = useState('')
  const [bDesc, setBDesc] = useState('')
  const [bBtnText, setBBtnText] = useState('')
  const [bBtnLink, setBBtnLink] = useState('')
  const [bDesktopFile, setBDesktopFile] = useState<File | null>(null)
  const [bMobileFile, setBMobileFile] = useState<File | null>(null)

  // Public Faculty form state
  const [fName, setFName] = useState('')
  const [fDesig, setFDesig] = useState('')
  const [fPhotoFile, setFPhotoFile] = useState<File | null>(null)

  // Gallery Album form state
  const [aTitle, setATitle] = useState('')
  const [aDate, setADate] = useState('')
  const [aCoverFile, setACoverFile] = useState<File | null>(null)

  // Contact form state
  const [cAddress, setCAddress] = useState('')
  const [cPhone, setCPhone] = useState('')
  const [cEmail, setCEmail] = useState('')
  const [cMapUrl, setCMapUrl] = useState('')

  const loadAll = useCallback(async () => {
    const [bRes, fRes, aRes, cRes] = await Promise.all([
      supabase.from('cms_banners').select('*').order('display_order', { ascending: true }),
      supabase.from('cms_public_faculty').select('*').order('display_order', { ascending: true }),
      supabase.from('cms_gallery_albums').select('*').order('event_date', { ascending: false }),
      supabase.from('cms_contact_info').select('*').limit(1).maybeSingle(),
    ])
    setBanners(bRes.data ?? [])
    setFaculty(fRes.data ?? [])
    setAlbums(aRes.data ?? [])
    if (cRes.data) {
      setContact(cRes.data)
      setCAddress(cRes.data.address ?? '')
      setCPhone(cRes.data.phone ?? '')
      setCEmail(cRes.data.email ?? '')
      setCMapUrl(cRes.data.google_maps_embed_url ?? '')
    }
  }, [])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  useEffect(() => {
    if (!selectedAlbumId) {
      setAlbumPhotos([])
      return
    }
    supabase
      .from('cms_gallery_photos')
      .select('*')
      .eq('album_id', selectedAlbumId)
      .order('created_at', { ascending: true })
      .then(({ data }) => setAlbumPhotos(data ?? []))
  }, [selectedAlbumId])

  async function handleAddBanner(e: FormEvent) {
    e.preventDefault()
    if (!bDesktopFile || !bMobileFile) {
      report('banner', 'Please upload both Desktop (1920×800) and Mobile (1080×1350) banner images.')
      return
    }
    setBusy(true)
    clear()
    const [dUp, mUp] = await Promise.all([
      uploadPublicFile('cms-media', 'banners/desktop', bDesktopFile),
      uploadPublicFile('cms-media', 'banners/mobile', bMobileFile),
    ])
    if (!dUp.url || !mUp.url) {
      report('banner', dUp.error || mUp.error || 'Failed to upload banner images.')
      setBusy(false)
      return
    }
    const { error } = await supabase.from('cms_banners').insert({
      title: bTitle || null,
      description: bDesc || null,
      button_text: bBtnText || null,
      button_link: bBtnLink || null,
      desktop_image_url: dUp.url,
      mobile_image_url: mUp.url,
      display_order: banners.length + 1,
      is_active: true,
    })
    setBusy(false)
    if (error) {
      report('banner', error.message)
      return
    }
    setBTitle('')
    setBDesc('')
    setBBtnText('')
    setBBtnLink('')
    setBDesktopFile(null)
    setBMobileFile(null)
    report('banner', 'Banner added successfully.', true)
    void loadAll()
  }

  async function handleDeleteBanner(id: string) {
    const { error } = await supabase.from('cms_banners').delete().eq('id', id)
    if (error) {
      report('banner', error.message)
      return
    }
    report('banner', 'Banner deleted.', true)
    void loadAll()
  }

  async function handleAddFaculty(e: FormEvent) {
    e.preventDefault()
    if (!fName.trim() || !fDesig.trim()) return
    setBusy(true)
    clear()
    let photoUrl: string | null = null
    if (fPhotoFile) {
      const up = await uploadPublicFile('cms-media', 'public-faculty', fPhotoFile)
      if (up.error) {
        report('staff', up.error)
        setBusy(false)
        return
      }
      photoUrl = up.url
    }
    const { error } = await supabase.from('cms_public_faculty').insert({
      full_name: fName.trim(),
      designation: fDesig.trim(),
      photo_url: photoUrl,
      display_order: faculty.length + 1,
    })
    setBusy(false)
    if (error) {
      report('staff', error.message)
      return
    }
    setFName('')
    setFDesig('')
    setFPhotoFile(null)
    report('staff', 'Public faculty profile added.', true)
    void loadAll()
  }

  async function handleDeleteFaculty(id: string) {
    const { error } = await supabase.from('cms_public_faculty').delete().eq('id', id)
    if (error) {
      report('staff', error.message)
      return
    }
    report('staff', 'Public faculty profile deleted.', true)
    void loadAll()
  }

  async function handleCreateAlbum(e: FormEvent) {
    e.preventDefault()
    if (!aTitle.trim()) return
    setBusy(true)
    clear()
    let coverUrl: string | null = null
    if (aCoverFile) {
      const up = await uploadPublicFile('cms-media', 'gallery/covers', aCoverFile)
      if (up.error) {
        report('album', up.error)
        setBusy(false)
        return
      }
      coverUrl = up.url
    }
    const { data, error } = await supabase
      .from('cms_gallery_albums')
      .insert({
        title: aTitle.trim(),
        event_date: aDate || null,
        cover_image_url: coverUrl,
      })
      .select()
      .single()
    setBusy(false)
    if (error) {
      report('album', error.message)
      return
    }
    setATitle('')
    setADate('')
    setACoverFile(null)
    setSelectedAlbumId(data.id)
    report('album', 'Gallery album created.', true)
    void loadAll()
  }

  async function handleUploadAlbumPhotos(files: FileList | null) {
    if (!files || !selectedAlbumId) return
    setBusy(true)
    clear()
    for (const file of Array.from(files)) {
      const up = await uploadPublicFile('cms-media', `gallery/${selectedAlbumId}`, file)
      if (up.error) {
        report('photos', up.error)
        setBusy(false)
        return
      }
      if (up.url) {
        const { error: insErr } = await supabase.from('cms_gallery_photos').insert({
          album_id: selectedAlbumId,
          photo_url: up.url,
        })
        if (insErr) {
          report('photos', insErr.message)
          setBusy(false)
          return
        }
      }
    }
    const { data, error } = await supabase
      .from('cms_gallery_photos')
      .select('*')
      .eq('album_id', selectedAlbumId)
      .order('created_at', { ascending: true })
    if (error) {
      report('photos', error.message)
    } else {
      setAlbumPhotos(data ?? [])
      report('photos', 'Photos uploaded to album.', true)
    }
    setBusy(false)
  }

  async function handleDeleteAlbum(id: string) {
    const { error } = await supabase.from('cms_gallery_albums').delete().eq('id', id)
    if (error) {
      report('album', error.message)
      return
    }
    if (selectedAlbumId === id) setSelectedAlbumId(null)
    report('album', 'Gallery album deleted.', true)
    void loadAll()
  }

  async function handleDeletePhoto(id: string) {
    const { error } = await supabase.from('cms_gallery_photos').delete().eq('id', id)
    if (error) {
      report('photos', error.message)
      return
    }
    setAlbumPhotos((prev) => prev.filter((p) => p.id !== id))
    report('photos', 'Photo deleted.', true)
  }

  async function handleSaveContact(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    clear()
    if (!contact) {
      const { data, error } = await supabase
        .from('cms_contact_info')
        .insert({
          address: cAddress,
          phone: cPhone,
          email: cEmail,
          google_maps_embed_url: cMapUrl || null,
        })
        .select()
        .single()
      setBusy(false)
      if (error) {
        report('contact', error.message)
        return
      }
      setContact(data)
      report('contact', 'Contact information saved.', true)
      return
    }
    const { error } = await supabase
      .from('cms_contact_info')
      .update({
        address: cAddress,
        phone: cPhone,
        email: cEmail,
        google_maps_embed_url: cMapUrl || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', contact.id)
    setBusy(false)
    report('contact', error ? error.message : 'Contact information updated.', !error)
  }

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'banners', label: 'Banners', icon: <ImagePlus className="h-4 w-4" /> },
    { key: 'faculty', label: 'Public Faculty', icon: <Users className="h-4 w-4" /> },
    { key: 'gallery', label: 'Gallery', icon: <Images className="h-4 w-4" /> },
    { key: 'contact', label: 'Contact Info', icon: <MapPin className="h-4 w-4" /> },
  ]

  return (
    <div className="portal-page">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <Link
              to="/hod"
              className="crumb inline-flex items-center gap-1.5 text-sm font-semibold text-[#145A43] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-[#145A43]">Website CMS (HOD Only)</h1>
          </div>
          <Link
            to="/"
            className="min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-sm font-semibold text-[#202B27] inline-flex items-center"
          >
            View Public Website
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => { clear(); setTab(t.key) }}
              className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer ${
                tab === t.key
                  ? 'bg-[#145A43] text-white'
                  : 'bg-white border border-[#E5EAE7] text-[#202B27]'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'banners' && (
          <div className="space-y-6">
            <ActionForm onClear={clear}
              onSubmit={handleAddBanner}
              className="flow-block space-y-4"
            >
              <h2 className="font-bold text-lg">Add Homepage Banner</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Banner Title (English / Gujarati)"
                  value={bTitle}
                  onChange={(e) => setBTitle(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3.5 text-base"
                />
                <input
                  type="text"
                  placeholder="Button Text (optional)"
                  value={bBtnText}
                  onChange={(e) => setBBtnText(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3.5 text-base"
                />
                <input
                  type="text"
                  placeholder="Description (optional)"
                  value={bDesc}
                  onChange={(e) => setBDesc(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3.5 text-base sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="Button Link (e.g. /register)"
                  value={bBtnLink}
                  onChange={(e) => setBBtnLink(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3.5 text-base sm:col-span-2"
                />
                <label className="text-sm space-y-1">
                  <span className="font-medium block">Desktop Image (1920×800) *</span>
                  <input required
                    type="file"
                    accept="image/*"
                    onChange={(e) => setBDesktopFile(e.target.files?.[0] ?? null)}
                    className="block w-full text-sm"
                  />
                </label>
                <label className="text-sm space-y-1">
                  <span className="font-medium block">Mobile Image (1080×1350) *</span>
                  <input required
                    type="file"
                    accept="image/*"
                    onChange={(e) => setBMobileFile(e.target.files?.[0] ?? null)}
                    className="block w-full text-sm"
                  />
                </label>
              </div>
              <ActionFeedback {...feedback('banner')} />
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] px-5 rounded-xl bg-[#145A43] text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Add Banner
              </button>
            </ActionForm>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {banners.map((b) => (
                <div
                  key={b.id}
                  className="flow-block photo-entry overflow-hidden"
                >
                  <img
                    src={b.desktop_image_url}
                    alt={b.title || 'Banner'}
                    className="w-full h-40 object-cover"
                  />
                  <div className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{b.title || 'Untitled Banner'}</p>
                      <p className="text-xs text-[#52635D] truncate">{b.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteBanner(b.id)}
                      className="min-h-[40px] min-w-[40px] rounded-lg text-red-600 hover:bg-red-50 flex items-center justify-center"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'faculty' && (
          <div className="space-y-6">
            <ActionForm onClear={clear}
              onSubmit={handleAddFaculty}
              className="flow-block space-y-4"
            >
              <h2 className="font-bold text-lg">Add Public Faculty Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={fName}
                  onChange={(e) => setFName(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3.5 text-base"
                />
                <input
                  type="text"
                  required
                  placeholder="Designation"
                  value={fDesig}
                  onChange={(e) => setFDesig(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3.5 text-base"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFPhotoFile(e.target.files?.[0] ?? null)}
                  className="text-sm self-center"
                />
              </div>
              <ActionFeedback {...feedback('staff')} />
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] px-5 rounded-xl bg-[#145A43] text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add Profile
              </button>
            </ActionForm>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {faculty.map((f) => (
                <div
                  key={f.id}
                  className="flow-block flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {f.photo_url && (
                      <img
                        src={f.photo_url}
                        alt={f.full_name}
                        className="h-12 w-12 rounded-full object-cover shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{f.full_name}</p>
                      <p className="text-xs text-[#52635D] truncate">{f.designation}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteFaculty(f.id)}
                    className="min-h-[40px] min-w-[40px] rounded-lg text-red-600 hover:bg-red-50 flex items-center justify-center"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'gallery' && (
          <div className="space-y-6">
            <ActionForm onClear={clear}
              onSubmit={handleCreateAlbum}
              className="flow-block space-y-4"
            >
              <h2 className="font-bold text-lg">Create Photo Album (Photos Only)</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Album Title"
                  value={aTitle}
                  onChange={(e) => setATitle(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3.5 text-base"
                />
                <input
                  type="date"
                  value={aDate}
                  onChange={(e) => setADate(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3.5 text-base"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setACoverFile(e.target.files?.[0] ?? null)}
                  className="text-sm self-center"
                />
              </div>
              <ActionFeedback {...feedback('album')} />
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] px-5 rounded-xl bg-[#145A43] text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Create Album
              </button>
            </ActionForm>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {albums.map((a) => (
                <div
                  key={a.id}
                  className={`bg-white rounded-2xl border p-4 flex items-center justify-between gap-3 ${
                    selectedAlbumId === a.id ? 'border-[#145A43] ring-2 ring-[#145A43]/20' : 'border-[#E5EAE7]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedAlbumId(a.id)}
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <p className="font-bold text-sm truncate">{a.title}</p>
                    <p className="text-xs text-[#52635D]">{a.event_date || 'No date'}</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteAlbum(a.id)}
                    className="min-h-[40px] min-w-[40px] rounded-lg text-red-600 hover:bg-red-50 flex items-center justify-center"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            {selectedAlbumId && (
              <div className="flow-block space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-bold text-base">Album Photos</h3>
                  <label className="min-h-[44px] px-4 rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
                    <Plus className="h-4 w-4" />
                    Upload Photos
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => void handleUploadAlbumPhotos(e.target.files)}
                      className="hidden"
                    />
                  </label>
                </div>
                <ActionFeedback {...feedback('photos')} />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {albumPhotos.map((p) => (
                    <div key={p.id} className="relative rounded-xl overflow-hidden border border-[#E5EAE7] aspect-square">
                      <img src={p.photo_url} alt="Album item" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => void handleDeletePhoto(p.id)}
                        className="absolute top-2 right-2 h-8 w-8 rounded-full bg-white/90 text-red-600 flex items-center justify-center shadow"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'contact' && (
          <ActionForm onClear={clear}
            onSubmit={handleSaveContact}
            className="flow-block space-y-4"
          >
            <h2 className="font-bold text-lg">College Contact Information</h2>
            <div className="space-y-3">
              <textarea
                rows={3}
                placeholder="College Address"
                value={cAddress}
                onChange={(e) => setCAddress(e.target.value)}
                className="w-full rounded-xl border border-[#E5EAE7] p-3.5 text-base"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Phone Number"
                  value={cPhone}
                  onChange={(e) => setCPhone(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3.5 text-base"
                />
                <input
                  type="email"
                  placeholder="Email ID"
                  value={cEmail}
                  onChange={(e) => setCEmail(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#E5EAE7] px-3.5 text-base"
                />
              </div>
              <input
                type="url"
                placeholder="Google Maps Embed URL (https://www.google.com/maps/embed?...)"
                value={cMapUrl}
                onChange={(e) => setCMapUrl(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#E5EAE7] px-3.5 text-base"
              />
            </div>
            <ActionFeedback {...feedback('contact')} />
            <button
              type="submit"
              disabled={busy}
              className="min-h-[44px] px-5 rounded-xl bg-[#145A43] text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              Save Contact Info
            </button>
          </ActionForm>
        )}
      </div>
    </div>
  )
}
