import { Link, router } from '@inertiajs/react'
import { useState } from 'react'
import ConfirmationModal from '~/components/ConfirmationModal'
import Navbar from '~/components/Navbar'
import { Layout, FileText, Plus, Trash2, Edit3, MessageSquare } from 'lucide-react'

interface Comment {
  id: number
  author_name: string
  author_email: string
  content: string
  created_at: string
}

interface Post {
  id: number
  title: string
  slug: string
  status: 'draft' | 'published'
  content: string
  created_at: string
  comments: Comment[]
}

interface Props {
  posts: Post[]
}

export default function PostsIndex({ posts }: Props) {
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean
    title: string
    message: string
    confirmText?: string
    isDanger?: boolean
    onConfirm: () => void
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => { }
  })

  const closeConfirm = () => setConfirmModal(prev => ({ ...prev, isOpen: false }))

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) {
        return 'Tanggal tidak tersedia'
      }
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    } catch {
      return 'Tanggal tidak tersedia'
    }
  }

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation()
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Postingan',
      message: 'Apakah Anda yakin ingin menghapus postingan ini? Tindakan ini tidak dapat dibatalkan.',
      confirmText: 'Hapus Postingan',
      isDanger: true,
      onConfirm: () => {
        router.delete(`/admin/posts/${id}`)
        closeConfirm()
      }
    })
  }

  const handleLogout = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Logout',
      message: 'Apakah Anda yakin ingin keluar dari akun Anda?',
      confirmText: 'Keluar',
      isDanger: true,
      onConfirm: () => {
        router.post('/logout')
      }
    })
  }

  const handleDeleteComment = (commentId: number) => {
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Komentar',
      message: 'Apakah Anda yakin ingin menghapus komentar ini?',
      confirmText: 'Hapus Komentar',
      isDanger: true,
      onConfirm: () => {
        router.delete(`/admin/comments/${commentId}`, {
          onSuccess: () => {
            if (selectedPost) {
              setSelectedPost({
                ...selectedPost,
                comments: selectedPost.comments.filter(c => c.id !== commentId)
              })
            }
          }
        })
        closeConfirm()
      }
    })
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar onLogout={handleLogout} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Breadcrumbs/Dashboard Nav */}
        <div className="flex items-center space-x-2 text-xs font-bold text-slate-400 uppercase tracking-widest mb-8">
          <Link href="/blog" className="hover:text-blue-600 transition-colors">Utama</Link>
          <span>/</span>
          <span className="text-slate-900">Dashboard</span>
        </div>

        {/* Header Actions */}
        <div className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Kelola Postingan</h2>
            <p className="text-slate-500 font-medium">Anda memiliki total <span className="text-blue-600 font-black">{posts.length}</span> postingan aktif.</p>
          </div>
          <Link
            href="/admin/posts/create"
            className="flex items-center space-x-3 bg-slate-900 text-white px-8 py-4 rounded-2xl hover:bg-blue-600 hover:shadow-2xl hover:shadow-blue-200 transition-all font-bold text-sm uppercase tracking-widest group"
          >
            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
            <span>Tulis Artikel</span>
          </Link>
        </div>

        {/* Stats Summary (Added for professional look) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            { label: 'Total Post', value: posts.length, icon: FileText, color: 'blue' },
            { label: 'Published', value: posts.filter(p => p.status === 'published').length, icon: Layout, color: 'green' },
            { label: 'Total Diskusi', value: posts.reduce((acc, p) => acc + p.comments.length, 0), icon: MessageSquare, color: 'purple' },
          ].map((stat, i) => (
            <div key={i} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 flex items-center space-x-6">
              <div className={`w-14 h-14 bg-${stat.color}-50 text-${stat.color}-600 rounded-2xl flex items-center justify-center`}>
                <stat.icon size={28} />
              </div>
              <div>
                <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</div>
                <div className="text-3xl font-black text-slate-900">{stat.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Table/List Container */}
        <div className="bg-white shadow-xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden border border-slate-100">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-8 py-6 text-left text-xs font-black text-slate-400 uppercase tracking-widest">
                    Informasi Artikel
                  </th>
                  <th className="px-8 py-6 text-left text-xs font-black text-slate-400 uppercase tracking-widest">
                    Status
                  </th>
                  <th className="px-8 py-6 text-left text-xs font-black text-slate-400 uppercase tracking-widest">
                    Diterbitkan
                  </th>
                  <th className="px-8 py-6 text-right text-xs font-black text-slate-400 uppercase tracking-widest">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {posts.map((post) => (
                  <tr
                    key={post.id}
                    className="hover:bg-blue-50/30 cursor-pointer transition-colors group"
                    onClick={() => setSelectedPost(post)}
                  >
                    <td className="px-8 py-6">
                      <div className="text-sm font-black text-slate-900 group-hover:text-blue-600 transition-colors">
                        {post.title}
                      </div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tight mt-1">{post.slug}</div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-3">
                        <span
                          className={`px-4 py-1 inline-flex text-[10px] leading-5 font-black uppercase tracking-widest rounded-full ${post.status === 'published'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-amber-100 text-amber-700'
                            }`}
                        >
                          {post.status}
                        </span>
                        {post.comments.length > 0 && (
                          <span className="flex items-center text-[10px] text-slate-400 font-black uppercase tracking-widest">
                            <MessageSquare size={12} className="mr-1.5" /> {post.comments.length}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-6 text-xs font-bold text-slate-500 uppercase tracking-tighter">
                      {formatDate(post.created_at)}
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <Link
                          href={`/admin/posts/${post.id}/edit`}
                          className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                          onClick={(e) => e.stopPropagation()}
                          title="Edit Post"
                        >
                          <Edit3 size={18} />
                        </Link>
                        <button
                          onClick={(e) => handleDelete(post.id, e)}
                          className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                          title="Hapus Post"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {posts.length === 0 && (
              <div className="text-center py-24 px-8">
                <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6 text-slate-200 shadow-inner">
                  <FileText size={48} />
                </div>
                <h3 className="text-xl font-black text-slate-900 mb-2 tracking-tight">Belum Ada Artikel</h3>
                <p className="text-slate-400 font-medium mb-8">Mulai tulis artikel pertama Anda untuk dibagikan kepada pembaca.</p>
                <Link
                  href="/admin/posts/create"
                  className="inline-flex bg-blue-600 text-white px-8 py-4 rounded-2xl hover:bg-blue-700 transition font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-100"
                >
                  Tulis Sekarang
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Detail Postingan */}
      {selectedPost && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col scale-in-center">
            <div className="p-10 border-b border-slate-50 flex justify-between items-start">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-lg">{selectedPost.status}</span>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{formatDate(selectedPost.created_at)}</span>
                </div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-none">{selectedPost.title}</h2>
              </div>
              <button
                onClick={() => setSelectedPost(null)}
                className="w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all flex-shrink-0"
              >
                <Plus size={24} className="rotate-45" />
              </button>
            </div>

            <div className="p-10 overflow-y-auto flex-grow scrollbar-hide">
              <div className="prose prose-slate prose-lg max-w-none mb-12 text-slate-600 font-medium leading-relaxed">
                {selectedPost.content}
              </div>

              <div className="pt-10 border-t border-slate-50">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
                    Diskusi <span className="ml-3 px-3 py-1 bg-slate-900 text-white text-[10px] rounded-lg">{selectedPost.comments.length}</span>
                  </h3>
                </div>

                <div className="space-y-6">
                  {selectedPost.comments.length === 0 ? (
                    <div className="py-20 text-center bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-100">
                      <MessageSquare className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                      <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Belum ada komentar di artikel ini</p>
                    </div>
                  ) : (
                    selectedPost.comments.map((comment) => (
                      <div key={comment.id} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition group">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center space-x-4 mb-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-600 rounded-2xl flex items-center justify-center font-black text-lg">
                                {comment.author_name[0].toUpperCase()}
                              </div>
                              <div>
                                <div className="font-black text-slate-900 text-sm">{comment.author_name}</div>
                                <div className="text-xs text-slate-400 font-bold uppercase tracking-tight">{comment.author_email}</div>
                              </div>
                            </div>
                            <p className="text-slate-600 text-sm leading-relaxed font-medium pl-1">{comment.content}</p>
                            <div className="text-[10px] text-slate-300 font-black uppercase tracking-widest mt-6">
                              {formatDate(comment.created_at)}
                            </div>
                          </div>
                          <button
                            onClick={() => handleDeleteComment(comment.id)}
                            className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText={confirmModal.confirmText}
        isDanger={confirmModal.isDanger}
        onConfirm={confirmModal.onConfirm}
        onCancel={closeConfirm}
      />
    </div>
  )
}