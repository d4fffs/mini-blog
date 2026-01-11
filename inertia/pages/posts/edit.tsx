import { useState } from 'react'
import { useForm, Link } from '@inertiajs/react'
import RichTextEditor from '../../components/RichTextEditor'

interface PostImage {
  id: number
  url: string
}

interface Post {
  id: number
  title: string
  content: string
  status: 'draft' | 'published'
  category_id: number | null
  tags: string
  images: PostImage[]
}

interface Category {
  id: number
  name: string
}

interface Props {
  post: Post
  categories: Category[]
}

export default function PostsEdit({ post, categories }: Props) {
  const { data, setData, put, processing, errors } = useForm({
    title: post.title,
    content: post.content,
    status: post.status,
    category_id: post.category_id || '',
    tags: post.tags || '',
    delete_images: [] as number[],
    images: [] as File[], // This is for new images
  })

  const [existingImages, setExistingImages] = useState<PostImage[]>(post.images)
  const [newPreviews, setNewPreviews] = useState<string[]>([])

  const handleNewImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files)
      const newImages = [...data.images, ...selectedFiles]
      setData('images', newImages)

      const previews = selectedFiles.map((file) => URL.createObjectURL(file))
      setNewPreviews([...newPreviews, ...previews])
    }
  }

  const removeNewImage = (index: number) => {
    const images = [...data.images]
    images.splice(index, 1)
    setData('images', images)

    const previews = [...newPreviews]
    URL.revokeObjectURL(previews[index])
    previews.splice(index, 1)
    setNewPreviews(previews)
  }

  const removeExistingImage = (id: number) => {
    setData('delete_images', [...data.delete_images, id])
    setExistingImages(existingImages.filter((img) => img.id !== id))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!data.title.trim()) {
      alert('Judul harus diisi')
      return
    }
    put(`/admin/posts/${post.id}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <nav className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-gray-900">Edit Postingan</h1>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-white shadow-xl rounded-2xl p-8 border border-gray-200">
          <form onSubmit={handleSubmit}>
            {/* Title Input */}
            <div className="mb-8">
              <label className="block text-gray-700 text-sm font-bold mb-3">
                Judul Postingan
              </label>
              <input
                type="text"
                value={data.title}
                onChange={(e) => setData('title', e.target.value)}
                className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-lg ${errors.title ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Masukkan judul yang menarik..."
              />
              {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Category Select */}
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-3">
                  Kategori
                </label>
                <select
                  value={data.category_id || ''}
                  onChange={(e) => setData('category_id', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white"
                >
                  <option value="">Pilih Kategori</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Tags Input */}
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-3">
                  Tags
                </label>
                <input
                  type="text"
                  value={data.tags}
                  onChange={(e) => setData('tags', e.target.value)}
                  placeholder="e.g. teknologi, tutorial"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>
            </div>

            {/* Rich Text Editor */}
            <div className="mb-8">
              <label className="block text-gray-700 text-sm font-bold mb-3">
                Konten Postingan
              </label>
              <RichTextEditor
                content={data.content}
                onChange={(content) => setData('content', content)}
              />
              {errors.content && <p className="text-red-500 text-xs mt-1">{errors.content}</p>}
            </div>

            {/* Status Select */}
            <div className="mb-8">
              <label className="block text-gray-700 text-sm font-bold mb-3">
                Status Publikasi
              </label>
              <div className="relative">
                <select
                  value={data.status}
                  onChange={(e) => setData('status', e.target.value as 'draft' | 'published')}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none bg-white cursor-pointer"
                >
                  <option value="draft">📝 Draft - Simpan sebagai draft</option>
                  <option value="published">✅ Published - Publikasikan sekarang</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-700">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Image Management */}
            <div className="mb-8">
              <label className="block text-gray-700 text-sm font-bold mb-3">
                Gambar Postingan
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                {/* Existing Images */}
                {existingImages.map((image) => (
                  <div key={image.id} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                    <img src={image.url} alt="Post" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(image.id)}
                      className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}

                {/* New Previews */}
                {newPreviews.map((preview, index) => (
                  <div key={`new-${index}`} className="relative group aspect-square rounded-xl overflow-hidden border border-blue-200 bg-blue-50">
                    <img src={preview} alt="New Preview" className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2 bg-blue-600 text-white text-[10px] px-1.5 py-0.5 rounded font-bold uppercase">Baru</div>
                    <button
                      type="button"
                      onClick={() => removeNewImage(index)}
                      className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}

                <label className="flex flex-col items-center justify-center aspect-square rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-blue-400 cursor-pointer transition-all">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                  </svg>
                  <span className="text-xs text-gray-500 mt-2 font-medium">Tambah Foto</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleNewImageChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-6 border-t border-gray-200">
              <Link
                href="/admin/posts"
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 font-medium transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span>Kembali</span>
              </Link>
              <button
                type="submit"
                disabled={processing}
                className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl hover:shadow-lg transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                <span>{processing ? 'Menyimpan...' : 'Update Postingan'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}