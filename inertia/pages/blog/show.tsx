import { useState } from 'react'
import { router, Link, usePage } from '@inertiajs/react'
import ConfirmationModal from '~/components/ConfirmationModal'
import Navbar from '~/components/Navbar'
import {
  Heart, Clock, MessageSquare, Share2,
  ChevronLeft, Twitter, Linkedin, Link as LinkIcon,
  Tag
} from 'lucide-react'

interface Comment {
  id: number
  author_name: string
  content: string
  created_at: string
  replies: Comment[]
}

interface Post {
  id: number
  title: string
  content: string
  reading_time: number
  likes_count: number
  is_liked: boolean
  published_at: string
  category: { name: string; slug: string } | null
  tags: { name: string; slug: string }[]
  user: { full_name: string | null }
  comments: Comment[]
  images: { url: string }[]
}

interface Props {
  post: Post
}

function CommentItem({ comment, postId, onReply }: { comment: Comment, postId: number, onReply: (id: number) => void }) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="mb-6">
      <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 hover:shadow-sm transition-all group">
        <div className="flex items-start space-x-4">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-200 text-blue-600 rounded-full flex items-center justify-center font-bold flex-shrink-0">
            {comment.author_name[0].toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <span className="font-bold text-gray-900">{comment.author_name}</span>
                <span className="text-gray-400 text-xs">•</span>
                <span className="text-xs text-gray-400">{formatDate(comment.created_at)}</span>
              </div>
              <button
                onClick={() => onReply(comment.id)}
                className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MessageSquare size={12} className="mr-1" /> Balas
              </button>
            </div>
            <p className="text-gray-700 leading-relaxed text-sm">{comment.content}</p>
          </div>
        </div>
      </div>

      {comment.replies && comment.replies.length > 0 && (
        <div className="ml-8 mt-4 pl-6 border-l-2 border-gray-100">
          {comment.replies.map(reply => (
            <CommentItem key={reply.id} comment={reply} postId={postId} onReply={onReply} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function BlogShow({ post }: Props) {
  const [commentContent, setCommentContent] = useState('')
  const [replyTo, setReplyTo] = useState<{ id: number, name: string } | null>(null)
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)
  const [isLiking, setIsLiking] = useState(false)

  const { user } = usePage().props as any

  const handleLogout = () => setIsLogoutModalOpen(true)
  const confirmLogout = () => router.post('/logout')

  const handleLike = () => {
    if (!user) {
      router.visit('/login')
      return
    }
    setIsLiking(true)
    router.post(`/posts/${post.id}/like`, {}, {
      preserveScroll: true,
      onFinish: () => setIsLiking(false)
    })
  }

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentContent.trim()) return

    router.post(`/posts/${post.id}/comments`, {
      content: commentContent,
      parent_id: replyTo?.id || null
    }, {
      onSuccess: () => {
        setCommentContent('')
        setReplyTo(null)
      },
      preserveScroll: true
    })
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const handleShare = (platform: string) => {
    const url = window.location.href
    const text = `Baca artikel menarik: ${post.title}`

    if (platform === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank')
    } else if (platform === 'linkedin') {
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank')
    } else if (platform === 'copy') {
      navigator.clipboard.writeText(url)
      alert('Link berhasil disalin!')
    }
  }

  if (!post) return null

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-blue-100 selection:text-blue-900">
      <Navbar onLogout={handleLogout} />

      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Back Button */}
        <Link
          href="/blog"
          className="inline-flex items-center space-x-2 text-slate-400 hover:text-blue-600 transition-colors font-bold text-xs uppercase tracking-widest mb-8 group"
        >
          <div className="p-2 bg-white rounded-xl shadow-sm border border-slate-100 group-hover:shadow-md transition-all">
            <ChevronLeft size={16} />
          </div>
          <span>Kembali ke Blog</span>
        </Link>

        {/* Article Container */}
        <article className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 overflow-hidden border border-slate-100">
          {/* Main Image */}
          {post.images && post.images.length > 0 && (
            <div className="h-[400px] w-full relative">
              <img src={post.images[0].url} className="w-full h-full object-cover" alt={post.title} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
            </div>
          )}

          <div className="p-8 md:p-16">
            {/* Category & Tags Header */}
            <div className="flex flex-wrap items-center gap-4 mb-8">
              {post.category && (
                <span className="px-4 py-1.5 bg-blue-600 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full">
                  {post.category.name}
                </span>
              )}
              <div className="flex items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <Clock size={12} className="mr-1.5" /> {post.reading_time} MIN READ
              </div>
            </div>

            {/* Title */}
            <h1 className="text-4xl md:text-6xl font-black text-slate-900 leading-[1.1] mb-10 tracking-tight">
              {post.title}
            </h1>

            {/* Author Meta */}
            <div className="flex items-center justify-between mb-12 py-8 border-y border-slate-100">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black text-xl rotate-3 shadow-lg">
                  {(post.user.full_name || 'U')[0].toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-black text-slate-900 uppercase tracking-tight">{post.user.full_name || 'Admin'}</div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">{formatDate(post.published_at)}</div>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={() => handleShare('twitter')}
                  className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:bg-blue-50 hover:text-blue-400 transition"
                >
                  <Twitter size={18} />
                </button>
                <button
                  onClick={() => handleShare('linkedin')}
                  className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:bg-blue-50 hover:text-blue-700 transition"
                >
                  <Linkedin size={18} />
                </button>
                <button
                  onClick={() => handleShare('copy')}
                  className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-900 hover:text-white transition"
                >
                  <LinkIcon size={18} />
                </button>
              </div>
            </div>

            {/* Dynamic Alternating Content Section */}
            <div className="space-y-24">
              {(() => {
                const rawBlocks = post.content.split(/(?<=<\/p>|(?<=<\/h2>)|(?<=<\/h1>))/g).filter(b => b.trim() !== '');
                const sections: string[] = [];
                for (let i = 0; i < rawBlocks.length; i += 2) {
                  sections.push(rawBlocks.slice(i, i + 2).join(''));
                }
                const galleryImages = post.images && post.images.length > 1 ? post.images.slice(1) : [];
                return sections.map((htmlBlock, idx) => {
                  const image = galleryImages[idx];
                  const isEven = idx % 2 === 0;
                  if (image) {
                    return (
                      <div key={idx} className={`flex flex-col md:flex-row items-center gap-12 md:gap-20 ${!isEven ? 'md:flex-row-reverse' : ''}`}>
                        <div className="w-full md:w-1/2">
                          <div className="relative group">
                            <div className={`absolute -inset-4 bg-gradient-to-br ${isEven ? 'from-blue-100 to-purple-100 rotate-3' : 'from-purple-100 to-pink-100 -rotate-3'} rounded-[3rem] opacity-60 transition-transform group-hover:rotate-0 duration-700`}></div>
                            <div className="relative z-10 overflow-hidden rounded-[2.5rem] shadow-2xl bg-white border-4 border-white">
                              <img src={image.url} className="w-full h-[450px] object-cover transition-transform duration-1000 group-hover:scale-110" alt={`Section ${idx}`} />
                            </div>
                          </div>
                        </div>
                        <div className="w-full md:w-1/2">
                          <div className="prose prose-slate prose-lg max-w-none prose-headings:font-black prose-headings:text-slate-900 prose-p:text-slate-600 prose-p:leading-relaxed" dangerouslySetInnerHTML={{ __html: htmlBlock }} />
                        </div>
                      </div>
                    );
                  }
                  return (
                    <div key={idx} className="prose prose-slate prose-lg max-w-none md:max-w-3xl mx-auto" dangerouslySetInnerHTML={{ __html: htmlBlock }} />
                  );
                });
              })()}
            </div>

            {/* Footer Meta */}
            <div className="mt-16 pt-10 border-t border-slate-100 flex flex-wrap items-center justify-between gap-6">
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag, idx) => (
                  <span key={idx} className="flex items-center px-3 py-1 bg-slate-50 text-slate-500 rounded-lg text-xs font-bold border border-slate-200 uppercase tracking-tight">
                    <Tag size={12} className="mr-1.5" /> {tag.name}
                  </span>
                ))}
              </div>

              {/* Interaction Buttons */}
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleLike}
                  disabled={isLiking}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-widest transition-all ${post.is_liked ? 'bg-red-500 text-white shadow-xl shadow-red-200' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                >
                  <Heart size={18} fill={post.is_liked ? "currentColor" : "none"} />
                  <span>{post.likes_count} Likes</span>
                </button>

                <div className="flex items-center space-x-2 px-6 py-3 bg-slate-100 text-slate-400 rounded-2xl font-black text-sm uppercase tracking-widest">
                  <MessageSquare size={18} />
                  <span>{post.comments.length} Comments</span>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* Interaction Bar - Social Sharing and Likes */}
        <div className="my-12 flex items-center justify-center">
          <div className="h-[1px] bg-slate-200 flex-grow"></div>
          <div className="px-6 flex items-center space-x-4 text-slate-300">
            <Share2 size={24} />
          </div>
          <div className="h-[1px] bg-slate-200 flex-grow"></div>
        </div>

        {/* Comments Section */}
        <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-slate-100">
          <h2 className="text-3xl font-black text-slate-900 mb-10 flex items-center tracking-tight">
            Komentar <span className="ml-3 px-3 py-1 bg-blue-100 text-blue-600 text-sm rounded-xl">{post.comments.length}</span>
          </h2>

          {/* Comment Form */}
          <div className="mb-12">
            {user ? (
              <form onSubmit={handleCommentSubmit} className="relative">
                {replyTo && (
                  <div className="flex items-center justify-between bg-blue-50 px-4 py-2 rounded-t-2xl border-x border-t border-blue-100 text-xs font-bold text-blue-600 uppercase tracking-widest">
                    <span>Membalas {replyTo.name}</span>
                    <button type="button" onClick={() => setReplyTo(null)} className="text-red-500">Batal</button>
                  </div>
                )}
                <textarea
                  placeholder="Tulis pendapat Anda..."
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  className={`w-full p-6 bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:bg-white transition-all text-slate-700 leading-relaxed ${replyTo ? 'rounded-b-3xl' : 'rounded-3xl'}`}
                  rows={4}
                />
                <div className="flex justify-end mt-4">
                  <button
                    type="submit"
                    className="px-8 py-3 bg-slate-900 text-white font-black rounded-2xl hover:bg-blue-600 transition-all uppercase tracking-widest text-xs shadow-lg"
                  >
                    Kirim Komentar
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-12 bg-slate-50 rounded-[2rem] text-center border-2 border-dashed border-slate-200">
                <p className="text-slate-500 font-bold mb-6">Silakan login untuk bergabung dalam diskusi</p>
                <div className="flex justify-center space-x-4">
                  <Link href="/login" className="px-8 py-3 bg-blue-600 text-white font-black rounded-2xl uppercase tracking-widest text-[10px]">Login</Link>
                  <Link href="/register" className="px-8 py-3 bg-white border border-slate-200 text-slate-900 font-black rounded-2xl uppercase tracking-widest text-[10px]">Register</Link>
                </div>
              </div>
            )}
          </div>

          {/* Comments Tree */}
          <div className="space-y-8">
            {post.comments && post.comments.length > 0 ? (
              post.comments.map(comment => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  postId={post.id}
                  onReply={(id) => {
                    const findComment: any = (list: any[]) => {
                      for (const c of list) {
                        if (c.id === id) return c
                        if (c.replies) {
                          const result = findComment(c.replies)
                          if (result) return result
                        }
                      }
                      return null
                    }
                    const target = findComment(post.comments)
                    if (target) {
                      setReplyTo({ id: target.id, name: target.author_name })
                      window.scrollTo({ top: document.querySelector('textarea')?.offsetTop! - 200, behavior: 'smooth' })
                    }
                  }}
                />
              ))
            ) : (
              <div className="py-12 text-center">
                <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">Belum ada diskusi</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <ConfirmationModal
        isOpen={isLogoutModalOpen}
        title="Logout"
        message="Apakah Anda yakin ingin keluar?"
        confirmText="Keluar"
        isDanger={true}
        onConfirm={confirmLogout}
        onCancel={() => setIsLogoutModalOpen(false)}
      />
    </div>
  )
}