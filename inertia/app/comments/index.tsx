import { Link, router, usePage } from '@inertiajs/react'
import { useState } from 'react'
import ConfirmationModal from '~/components/ConfirmationModal'
import UserDropdown from '~/components/UserDropdown'

interface Comment {
  id: number
  author_name: string
  author_email: string
  content: string
  created_at: string
  post: {
    id: number
    title: string
    slug: string
  }
}

interface Props {
  comments: Comment[]
}

export default function CommentsIndex({ comments }: Props) {
  const { user } = usePage().props as any
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean
    commentId: number | null
  }>({
    isOpen: false,
    commentId: null
  })

  const handleDelete = (id: number) => {
    setConfirmModal({ isOpen: true, commentId: id })
  }

  const confirmDelete = () => {
    if (confirmModal.commentId) {
      router.delete(`/admin/comments/${confirmModal.commentId}`)
    }
    setConfirmModal({ isOpen: false, commentId: null })
  }

  const handleLogout = () => {
    setIsLogoutModalOpen(true)
  }

  const confirmLogout = () => {
    router.post('/logout')
  }

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch {
      return 'Tanggal tidak tersedia'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <nav className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-8">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                </div>
                <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
              </div>
              <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
                <Link
                  href="/admin/posts"
                  className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium"
                >
                  Postingan
                </Link>
              </div>
            </div>
            {user && <UserDropdown user={user} onLogout={handleLogout} />}
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Kelola Komentar</h2>
          <p className="text-gray-600 mt-2">Total {comments.length} komentar</p>
        </div>

        {comments.length === 0 ? (
          <div className="bg-white shadow-lg rounded-2xl p-16 text-center border border-gray-200">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-gray-500 text-lg">Belum ada komentar</p>
          </div>
        ) : (
          <div className="bg-white shadow-lg rounded-2xl overflow-hidden border border-gray-200">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Penulis
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Komentar
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Postingan
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Tanggal
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {comments.map((comment) => (
                    <tr key={comment.id} className="hover:bg-blue-50 transition-colors">
                      <td className="px-6 py-5">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full flex items-center justify-center text-white font-semibold">
                            {comment.author_name[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-gray-900">
                              {comment.author_name}
                            </div>
                            <div className="text-xs text-gray-500">
                              {comment.author_email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="text-sm text-gray-700 max-w-md">
                          {comment.content.length > 100
                            ? `${comment.content.substring(0, 100)}...`
                            : comment.content}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <Link
                          href={`/blog/${comment.post.slug}`}
                          target="_blank"
                          className="text-sm text-blue-600 hover:text-blue-800 font-medium max-w-xs block truncate"
                        >
                          {comment.post.title}
                        </Link>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(comment.created_at)}
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-4">
                          <Link
                            href={`/blog/${comment.post.slug}`}
                            target="_blank"
                            className="text-blue-600 hover:text-blue-800 font-semibold"
                          >
                            Lihat
                          </Link>
                          <button
                            onClick={() => handleDelete(comment.id)}
                            className="text-red-600 hover:text-red-800 font-semibold"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        title="Hapus Komentar"
        message="Apakah Anda yakin ingin menghapus komentar ini? Tindakan ini tidak dapat dibatalkan."
        confirmText="Hapus Komentar"
        isDanger={true}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmModal({ isOpen: false, commentId: null })}
      />
      {/* Confirmation Modal Logout */}
      <ConfirmationModal
        isOpen={isLogoutModalOpen}
        title="Logout"
        message="Apakah Anda yakin ingin keluar dari akun Anda?"
        confirmText="Keluar"
        isDanger={true}
        onConfirm={confirmLogout}
        onCancel={() => setIsLogoutModalOpen(false)}
      />
    </div >
  )
}