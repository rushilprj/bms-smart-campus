import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowLeft, Calendar, Images, X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'
import { PageMeta } from '@/components/seo/PageMeta'

type Album = Database['public']['Tables']['cms_gallery_albums']['Row']
type Photo = Database['public']['Tables']['cms_gallery_photos']['Row']

export function PublicGalleryPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedAlbumId = searchParams.get('album')

  const [albums, setAlbums] = useState<Album[]>([])
  const [photos, setPhotos] = useState<Photo[]>([])
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [albumsError, setAlbumsError] = useState<string | null>(null)
  const [photosError, setPhotosError] = useState<string | null>(null)

  useEffect(() => {
    supabase
      .from('cms_gallery_albums')
      .select('*')
      .order('event_date', { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          setAlbumsError(error.message || 'Unable to load photo albums.')
          setLoading(false)
          return
        }
        setAlbums(data ?? [])
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    if (!selectedAlbumId) {
      setPhotos([])
      setPhotosError(null)
      return
    }
    setPhotosError(null)
    supabase
      .from('cms_gallery_photos')
      .select('*')
      .eq('album_id', selectedAlbumId)
      .order('created_at', { ascending: true })
      .then(({ data, error }) => {
        if (error) {
          setPhotosError(error.message || 'Unable to load album photos.')
          setPhotos([])
          return
        }
        setPhotos(data ?? [])
      })
  }, [selectedAlbumId])

  const selectedAlbum = albums.find((a) => a.id === selectedAlbumId)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <PageMeta
        title={
          selectedAlbum
            ? `${selectedAlbum.title} — Photo Gallery | BM SHAH ZILIYA`
            : 'Campus Photo Gallery & Event Albums | BM SHAH ZILIYA'
        }
        description="Browse campus photo albums, academic events, NSS camps, and student activities at BM SHAH ZILIYA."
        canonicalPath="/gallery"
      />
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C8A45D]">
          Photo Gallery
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#145A43]">
          {selectedAlbum ? selectedAlbum.title : 'Campus Photo Albums'}
        </h1>
      </div>

      {selectedAlbumId ? (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="min-h-[44px] px-4 rounded-xl bg-white border border-[#E5EAE7] text-sm font-semibold text-[#145A43] inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            All Albums
          </button>

          {photosError ? (
            <div className="flow-block quiet text-sm text-red-700" role="alert">
              {photosError}
            </div>
          ) : photos.length === 0 ? (
            <div className="flow-block quiet text-sm text-[#52635D]">
              No photos in this album yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {photos.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxUrl(photo.photo_url)}
                  className="bg-white rounded-2xl border border-[#E5EAE7] overflow-hidden shadow-sm aspect-square cursor-pointer"
                >
                  <img
                    src={photo.photo_url}
                    alt={photo.caption || 'Gallery photo'}
                    className="w-full h-full object-cover hover:scale-105 transition-transform"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : loading ? (
        <div className="flow-block quiet text-sm text-[#52635D]">
          Loading albums...
        </div>
      ) : albumsError ? (
        <div className="flow-block quiet text-sm text-red-700" role="alert">
          {albumsError}
        </div>
      ) : albums.length === 0 ? (
        <div className="flow-block quiet text-sm text-[#52635D]">
          <h2 className="font-semibold text-lg">Campus archive</h2><div className="grid grid-cols-2 gap-3 mt-4">{["gate","campus","field","spinning"].map(name=><button key={name} onClick={()=>setLightboxUrl("/"+name+".jpg")}><img className="w-full rounded-xl aspect-[3/2] object-cover" alt={"Ziliya · "+name} src={"/"+name+".jpg"}/></button>)}</div>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {albums.map((album) => (
            <button
              key={album.id}
              type="button"
              onClick={() => setSearchParams({ album: album.id })}
              className="text-left flow-block photo-entry overflow-hidden cursor-pointer"
            >
              <div className="aspect-[4/3] bg-[#FAF9F5]">
                {album.cover_image_url ? (
                  <img
                    src={album.cover_image_url}
                    alt={album.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#145A43]/40">
                    <Images className="h-8 w-8" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <h2 className="font-bold text-sm text-[#202B27] truncate">{album.title}</h2>
                {album.event_date && (
                  <p className="text-xs text-[#52635D] mt-1 inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(album.event_date).toLocaleDateString('en-IN')}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Close image preview"
            onClick={() => setLightboxUrl(null)}
            className="absolute top-4 right-4 h-11 w-11 rounded-full bg-white text-[#202B27] flex items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="Full preview"
            className="max-h-[85vh] max-w-full rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  )
}
