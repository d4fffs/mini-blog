import { Link, router } from '@inertiajs/react'
import { useState, useRef } from 'react'
import ConfirmationModal from '~/components/ConfirmationModal'
import Navbar from '~/components/Navbar'
import { Clock, Tag, MessageSquare, Heart, ChevronLeft, ChevronRight, Search, BookOpen } from 'lucide-react'
import { motion, AnimatePresence, Variants } from 'framer-motion'

interface Post {
  id: number
  title: string
  slug: string
  content: string
  reading_time: number
  published_at: string
  likes_count: number
  category: { name: string; slug: string } | null
  tags: { name: string; slug: string }[]
  user: {
    full_name: string | null
  }
  thumbnail: string | null
}

interface Category {
  name: string
  slug: string
}

interface Props {
  posts: Post[]
  categories: Category[]
  currentCategory: string | null
  search?: string
  sortBy?: string
  currentTimeFilter?: 'short' | 'long' | null
}

export default function BlogIndex({ posts, categories, currentCategory, search, sortBy = 'latest', currentTimeFilter }: Props) {
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  const handleLogout = () => {
    setIsLogoutModalOpen(true)
  }

  const confirmLogout = () => {
    router.post('/logout')
  }

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const { scrollLeft, clientWidth } = scrollContainerRef.current
      const scrollTo = direction === 'left' ? scrollLeft - (clientWidth / 2) : scrollLeft + (clientWidth / 2)
      scrollContainerRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' })
    }
  }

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

  const stripHtml = (html: string) => {
    const tmp = document.createElement('DIV')
    tmp.innerHTML = html
    return tmp.textContent || tmp.innerText || ''
  }

  const getCategoryHref = (categorySlug?: string) => {
    const params: any = {}
    if (categorySlug) params.category = categorySlug
    if (search) params.search = search
    if (sortBy !== 'latest') params.sort = sortBy
    if (currentTimeFilter) params.time = currentTimeFilter

    const queryString = new URLSearchParams(params).toString()
    return `/blog${queryString ? `?${queryString}` : ''}`
  }

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  }

  const itemVariants: Variants = {
    hidden: { y: 15, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.4, ease: [0.23, 1, 0.32, 1] }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
      <Navbar onLogout={handleLogout} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Categories Section */}
        <div className="relative mb-12 group">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Pilih Kategori</h3>
            {categories.length > 6 && (
              <div className="flex space-x-2">
                <button
                  onClick={() => scroll('left')}
                  className="p-2 bg-white rounded-xl shadow-sm border border-gray-100 hover:bg-blue-50 hover:text-blue-600 transition"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={() => scroll('right')}
                  className="p-2 bg-white rounded-xl shadow-sm border border-gray-100 hover:bg-blue-50 hover:text-blue-600 transition"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>

          <div
            ref={scrollContainerRef}
            className="flex space-x-4 overflow-x-auto scrollbar-hide pb-4 snap-x"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            <Link
              href={getCategoryHref()}
              preserveScroll
              className={`flex-shrink-0 px-8 py-4 rounded-[2rem] font-bold text-sm transition-all duration-300 snap-start border ${!currentCategory ? 'bg-blue-600 text-white border-blue-600 shadow-xl shadow-blue-200' : 'bg-white text-gray-500 border-gray-100 hover:border-blue-200 hover:text-blue-600'}`}
            >
              Semua Artikel
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={getCategoryHref(cat.slug)}
                preserveScroll
                className={`flex-shrink-0 px-8 py-4 rounded-[2rem] font-bold text-sm transition-all duration-300 snap-start border ${currentCategory === cat.slug ? 'bg-blue-600 text-white border-blue-600 shadow-xl shadow-blue-200' : 'bg-white text-gray-500 border-gray-100 hover:border-blue-200 hover:text-blue-600'}`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Search Info Bar */}
        <AnimatePresence>
          {(search || currentTimeFilter || sortBy !== 'latest') && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="flex items-center justify-between mb-8 px-8 py-4 bg-white/50 backdrop-blur-sm rounded-2xl border border-slate-100"
            >
              <div className="flex items-center space-x-4 text-xs font-bold text-slate-400">
                <span>Menampilkan <span className="text-slate-900 font-black">{posts.length}</span> artikel</span>
                {search && (
                  <>
                    <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                    <span className="flex items-center">
                      Cari: <span className="text-blue-600 font-black ml-1">"{search}"</span>
                    </span>
                  </>
                )}
                {currentTimeFilter && (
                  <>
                    <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                    <span className="text-purple-600 font-black uppercase tracking-tighter">
                      {currentTimeFilter === 'short' ? '< 5 Menit' : '> 5 Menit'}
                    </span>
                  </>
                )}
                {sortBy !== 'latest' && (
                  <>
                    <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                    <span className="text-amber-600 font-black uppercase tracking-tighter">
                      {sortBy === 'popular' ? 'Terpopuler' : 'Terlama'}
                    </span>
                  </>
                )}
              </div>
              <Link href="/blog" className="text-[10px] font-black text-red-500 uppercase tracking-widest hover:underline">
                Reset Filter
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {posts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200"
          >
            <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 text-red-400">
              <Search size={40} />
            </div>
            <h2 className="text-2xl font-bold text-gray-700 mb-2">
              {search ? `Tidak ada hasil untuk "${search}"` : 'Belum Ada Postingan'}
            </h2>
            <p className="text-gray-500 max-w-sm mx-auto">
              {search
                ? 'Coba gunakan kata kunci lain atau hapus filter kategori untuk memperluas pencarian Anda.'
                : 'Artikel untuk kategori ini akan segera hadir. Pantau terus update terbaru kami!'}
            </p>
          </motion.div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid gap-8 md:grid-cols-2 lg:grid-cols-3"
          >
            {posts.map((post) => (
              <motion.article
                variants={itemVariants}
                key={post.id}
                className="group bg-white rounded-3xl shadow-sm hover:shadow-2xl transition-all duration-500 overflow-hidden border border-gray-100 flex flex-col"
              >
                <div className="h-64 relative overflow-hidden">
                  <Link href={`/blog/${post.slug}`}>
                    {post.thumbnail ? (
                      <img
                        src={post.thumbnail}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                        <span className="text-slate-400 font-bold uppercase tracking-widest text-xs">No Image</span>
                      </div>
                    )}
                  </Link>
                  {post.category && (
                    <div className="absolute top-5 left-5">
                      <span className="px-4 py-1.5 bg-white/90 backdrop-blur-md text-blue-600 text-[10px] font-black uppercase tracking-[0.2em] rounded-full shadow-lg">
                        {post.category.name}
                      </span>
                    </div>
                  )}
                  <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-white drop-shadow-xl">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/30 text-[10px] font-black">
                        {(post.user?.full_name || 'A')[0].toUpperCase()}
                      </div>
                      <span className="text-xs font-bold uppercase tracking-tight">{post.user?.full_name || 'Admin'}</span>
                    </div>
                    <div className="flex items-center text-[10px] font-black uppercase tracking-widest bg-black/20 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10">
                      <Clock size={12} className="mr-1.5" />
                      {post.reading_time} MIN
                    </div>
                  </div>
                </div>

                <div className="p-8 flex-grow flex flex-col">
                  <div className="flex items-center text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">
                    {formatDate(post.published_at)}
                  </div>

                  <h2 className="text-2xl font-black text-slate-900 mb-4 line-clamp-2 leading-tight group-hover:text-blue-600 transition-colors tracking-tight">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h2>

                  <p className="text-gray-500 text-sm mb-8 line-clamp-3 leading-relaxed flex-grow font-medium">
                    {stripHtml(post.content).substring(0, 120)}...
                  </p>

                  <div className="flex flex-wrap gap-2 mb-8">
                    {post.tags.slice(0, 2).map((tag, idx) => (
                      <span key={idx} className="flex items-center text-[10px] bg-slate-50 text-slate-400 px-3 py-1.5 rounded-lg border border-slate-100 font-bold uppercase tracking-tight hover:bg-blue-50 hover:text-blue-600 transition-colors">
                        <Tag size={10} className="mr-1.5" /> {tag.name}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                    <div className="flex items-center space-x-4 text-slate-400">
                      <div className="flex items-center text-xs font-bold">
                        <Heart size={16} className="mr-1.5" /> {post.likes_count}
                      </div>
                      <div className="flex items-center text-xs font-bold">
                        <MessageSquare size={16} className="mr-1.5" /> 0
                      </div>
                    </div>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-[10px] font-black text-blue-600 hover:text-blue-800 transition uppercase tracking-[0.2em] flex items-center group/btn"
                    >
                      BACA LANJUT
                      <ChevronRight size={14} className="ml-1 group-hover/btn:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}
      </div>

      <ConfirmationModal
        isOpen={isLogoutModalOpen}
        title="Logout"
        message="Apakah Anda yakin ingin keluar dari akun Anda?"
        confirmText="Keluar"
        isDanger={true}
        onConfirm={confirmLogout}
        onCancel={() => setIsLogoutModalOpen(false)}
      />

      <footer className="bg-white border-t border-gray-100 py-16 mt-20 text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center mb-6 shadow-2xl shadow-blue-200 rotate-3">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-2xl font-black bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent mb-3 uppercase tracking-tighter">Mini Blog</h3>
          <p className="text-gray-400 text-sm font-medium">Platform Menulis Modern</p>
          <div className="mt-12 pt-12 border-t border-slate-50 w-full">
            <p className="text-gray-300 text-[10px] font-black uppercase tracking-[0.3em]">© 2026 Mini Blog Platform. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}