import { Link, usePage, router } from '@inertiajs/react'
import { useState, useEffect, useRef } from 'react'
import UserDropdown from './UserDropdown'
import { Search, Bell, Menu, X, BookOpen, PenTool, XCircle, SlidersHorizontal, ArrowUpAz, ArrowDownAz, Flame, Clock, MessageCircle, Heart, Info } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface NavbarProps {
    onLogout?: () => void
}

export default function Navbar({ onLogout }: NavbarProps) {
    const { url } = usePage()
    const { user, search = '', currentCategory, sortBy = 'latest', currentTimeFilter } = usePage().props as any
    const [isScrolled, setIsScrolled] = useState(false)
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const [searchFocused, setSearchFocused] = useState(false)
    const [searchValue, setSearchValue] = useState(search)
    const [isNotificationOpen, setIsNotificationOpen] = useState(false)
    const searchRef = useRef<HTMLDivElement>(null)
    const notificationRef = useRef<HTMLDivElement>(null)

    const isAdminContext = url.startsWith('/admin')

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 15)
        }
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    useEffect(() => {
        setSearchValue(search)
    }, [search])

    useEffect(() => {
        if (search && searchValue === '') {
            clearFilters('search')
        }
    }, [searchValue])

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setSearchFocused(false)
            }
            if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
                setIsNotificationOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const applyFilters = (newParams: any) => {
        const params: any = {
            search: searchValue.trim() || undefined,
            category: currentCategory || undefined,
            sort: sortBy || undefined,
            time: currentTimeFilter || undefined,
            ...newParams
        }
        Object.keys(params).forEach(key => params[key] === undefined && delete params[key])
        router.get('/blog', params, { preserveState: true, preserveScroll: true })
    }

    const clearFilters = (type: 'search' | 'all') => {
        if (type === 'search') {
            setSearchValue('')
            applyFilters({ search: undefined })
        } else {
            setSearchValue('')
            router.get('/blog', {}, { preserveState: true, preserveScroll: true })
        }
    }

    const handleNotificationClick = (notif: any) => {
        router.patch(`/admin/notifications/${notif.id}`, {}, {
            onSuccess: () => {
                setIsNotificationOpen(false)
                if (notif.type === 'comment' || notif.type === 'like') {
                    router.get(`/blog/${notif.data.post_slug}`)
                }
            },
            preserveScroll: true
        })
    }

    const markAllRead = () => {
        router.post('/admin/notifications/mark-all-read', {}, {
            onSuccess: () => setIsNotificationOpen(false),
            preserveScroll: true
        })
    }

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case 'comment': return <MessageCircle size={14} className="text-blue-500" />
            case 'like': return <Heart size={14} className="text-red-500" />
            default: return <Info size={14} className="text-slate-400" />
        }
    }

    const timeAgo = (dateStr: string) => {
        const date = new Date(dateStr)
        const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000)
        let interval = seconds / 31536000
        if (interval > 1) return Math.floor(interval) + ' tahun lalu'
        interval = seconds / 2592000
        if (interval > 1) return Math.floor(interval) + ' bulan lalu'
        interval = seconds / 86400
        if (interval > 1) return Math.floor(interval) + ' hari lalu'
        interval = seconds / 3600
        if (interval > 1) return Math.floor(interval) + ' jam lalu'
        interval = seconds / 60
        if (interval > 1) return Math.floor(interval) + ' menit lalu'
        return 'baru saja'
    }

    return (
        <div className="sticky top-0 z-50 w-full pointer-events-none">
            <motion.nav
                initial={false}
                animate={{
                    width: isScrolled ? 'calc(100% - 48px)' : '100%',
                    maxWidth: isScrolled ? '1280px' : '100%',
                    x: isScrolled ? 0 : 0, // Keep centered
                    marginLeft: isScrolled ? 'auto' : '0',
                    marginRight: isScrolled ? 'auto' : '0',
                    marginTop: isScrolled ? 48 : 0,
                    borderRadius: isScrolled ? '2.5rem' : '0rem',
                    backgroundColor: isScrolled ? 'rgba(255, 255, 255, 0.8)' : 'rgba(255, 255, 255, 1)',
                    boxShadow: isScrolled ? '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' : '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                    paddingTop: isScrolled ? '0.75rem' : '1.25rem',
                    paddingBottom: isScrolled ? '0.75rem' : '1.25rem',
                }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-auto backdrop-blur-xl border border-white/40 border-slate-100 px-4 sm:px-8 left-0 right-0 mx-auto"
            >
                <div className="flex justify-between items-center space-x-8">
                    {/* Logo */}
                    <Link href="/blog" className="flex items-center space-x-2 shrink-0">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
                            <BookOpen className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xl font-black bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent leading-none tracking-tight">MINI BLOG</span>
                            <span className="text-[10px] font-bold text-gray-400 tracking-[0.2em] leading-none mt-1 uppercase">Platform</span>
                        </div>
                    </Link>

                    {/* Search Bar - Reverted Styles */}
                    {!isAdminContext && (
                        <div ref={searchRef} className="hidden md:flex flex-1 items-center max-w-xl relative">
                            <div className="w-full relative group">
                                <form
                                    onSubmit={(e) => { e.preventDefault(); applyFilters({ search: searchValue }); }}
                                    className={`flex items-center w-full transition-all duration-300 rounded-xl border ${searchFocused ? 'bg-white border-blue-300 ring-4 ring-blue-50' : 'bg-gray-50 border-transparent hover:bg-gray-100'}`}
                                >
                                    <div className="absolute left-4 text-gray-400">
                                        <Search className="w-4 h-4" />
                                    </div>
                                    <input
                                        type="text"
                                        value={searchValue}
                                        onChange={(e) => setSearchValue(e.target.value)}
                                        placeholder="Cari judul, konten, penulis..."
                                        onFocus={() => setSearchFocused(true)}
                                        className="w-full bg-transparent border-none py-3 pl-12 pr-10 text-sm font-bold focus:ring-0 text-slate-700"
                                    />
                                    {searchValue && (
                                        <button type="button" onClick={() => clearFilters('search')} className="absolute right-3 p-1 text-gray-400 hover:text-red-500">
                                            <XCircle className="w-4 h-4" />
                                        </button>
                                    )}
                                </form>

                                <AnimatePresence>
                                    {searchFocused && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            className="absolute top-full left-0 right-0 mt-3 bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-50"
                                        >
                                            <div className="p-6 space-y-6">
                                                <div>
                                                    <div className="flex items-center space-x-2 mb-3 text-blue-600">
                                                        <SlidersHorizontal size={14} />
                                                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em]">Urutan</h4>
                                                    </div>
                                                    <div className="grid grid-cols-3 gap-2">
                                                        {[{ id: 'latest', label: 'Terbaru', icon: ArrowDownAz }, { id: 'oldest', label: 'Terlama', icon: ArrowUpAz }, { id: 'popular', label: 'Populer', icon: Flame }].map((option) => (
                                                            <button
                                                                key={option.id}
                                                                onClick={() => applyFilters({ sort: option.id })}
                                                                className={`flex flex-col items-center p-3 rounded-2xl border transition-all ${sortBy === option.id ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-slate-50 border-transparent text-slate-500 hover:bg-blue-50'}`}
                                                            >
                                                                <option.icon size={18} className="mb-2" />
                                                                <span className="text-[10px] font-bold uppercase">{option.label}</span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="flex items-center space-x-2 mb-3 text-purple-600">
                                                        <Clock size={14} />
                                                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em]">Waktu Baca</h4>
                                                    </div>
                                                    <div className="grid grid-cols-3 gap-2">
                                                        {[{ id: null, label: 'Semua' }, { id: 'short', label: '< 5m' }, { id: 'long', label: '> 5m' }].map((option) => (
                                                            <button
                                                                key={option.id || 'all'}
                                                                onClick={() => applyFilters({ time: option.id })}
                                                                className={`p-3 rounded-2xl border transition-all text-[10px] font-bold uppercase ${currentTimeFilter === option.id ? 'bg-purple-600 border-purple-600 text-white' : 'bg-slate-50 border-transparent text-slate-500'}`}
                                                            >
                                                                {option.label}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="bg-slate-50 p-4 border-t border-slate-100 flex justify-between items-center px-6">
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Enter untuk cari</p>
                                                <button onClick={() => clearFilters('all')} className="text-[10px] font-black text-red-500 hover:underline">Reset</button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    )}
                    {isAdminContext && <div className="flex-1" />}

                    {/* Actions - Reverted Styles */}
                    <div className="flex items-center space-x-3">
                        {user ? (
                            <>
                                <div className="relative" ref={notificationRef}>
                                    <button
                                        onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                                        className={`relative p-2.5 rounded-xl transition-all ${isNotificationOpen ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-gray-400 hover:text-blue-600 hover:bg-blue-50'}`}
                                    >
                                        <Bell className="w-5 h-5" />
                                        {user.notifications?.length > 0 && (
                                            <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
                                        )}
                                    </button>

                                    <AnimatePresence>
                                        {isNotificationOpen && (
                                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute right-0 mt-4 w-80 bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-50">
                                                <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                                                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-900">Notifikasi ({user.notifications?.length || 0})</h4>
                                                    {user.notifications?.length > 0 && <button onClick={markAllRead} className="text-[10px] font-black text-blue-600 uppercase hover:underline">Tandai Dibaca</button>}
                                                </div>
                                                <div className="max-h-[350px] overflow-y-auto scrollbar-hide">
                                                    {user.notifications?.length === 0 ? (
                                                        <div className="p-10 text-center"><p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Kosong</p></div>
                                                    ) : (
                                                        user.notifications.map((notif: any) => (
                                                            <div key={notif.id} onClick={() => handleNotificationClick(notif)} className="p-5 hover:bg-slate-50 border-b border-slate-50 flex items-start space-x-4 cursor-pointer">
                                                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center shrink-0">{getNotificationIcon(notif.type)}</div>
                                                                <div className="flex-1">
                                                                    <p className="text-xs font-bold text-slate-700 mb-1"><span className="text-blue-600">{notif.data.author_name}</span> {notif.type === 'comment' ? 'komentar' : 'like'} artikel <span className="text-slate-900">"{notif.data.post_title}"</span></p>
                                                                    <span className="text-[10px] font-black text-slate-300 uppercase">{timeAgo(notif.created_at)}</span>
                                                                </div>
                                                            </div>
                                                        ))
                                                    )}
                                                </div>
                                                <Link href="/admin/notifications" className="block w-full py-4 bg-slate-50 text-[10px] font-black text-center text-slate-500 uppercase tracking-widest hover:bg-blue-50">Semua Aktivitas</Link>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>

                                {!isAdminContext && user.role === 'admin' && (
                                    <Link href="/admin/posts/create" className="hidden sm:flex items-center space-x-2 px-5 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-bold shadow-lg shadow-gray-100 hover:bg-gray-800 transition-all">
                                        <PenTool className="w-4 h-4" />
                                        <span>Tulis</span>
                                    </Link>
                                )}
                                <div className="h-8 w-[1px] bg-gray-100 mx-2 hidden sm:block" />
                                <UserDropdown user={user} onLogout={onLogout || (() => { })} />
                            </>
                        ) : (
                            <div className="flex items-center space-x-2">
                                <Link href="/login" className="px-6 py-2.5 text-sm font-bold text-gray-600 hover:text-blue-600 transition-all">Login</Link>
                                <Link href="/register" className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-200">Daftar</Link>
                            </div>
                        )}
                        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="md:hidden p-2 text-gray-500 hover:bg-gray-50 rounded-lg">
                            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>

                {isMobileMenuOpen && (
                    <div className="md:hidden bg-white border-t border-gray-100 pt-4 pb-6 space-y-4">
                        <form onSubmit={(e) => { e.preventDefault(); applyFilters({ search: searchValue }); }} className="relative">
                            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                            <input type="text" value={searchValue} onChange={(e) => setSearchValue(e.target.value)} placeholder="Cari..." className="w-full bg-gray-50 border-none rounded-xl py-3 pl-10 pr-10 text-sm font-medium" />
                        </form>
                        {user?.role === 'admin' && (
                            <Link href="/admin/posts/create" className="flex items-center justify-center space-x-2 p-4 bg-gray-900 text-white rounded-2xl font-bold">
                                <PenTool className="w-5 h-5" />
                                <span>Tulis Artikel Baru</span>
                            </Link>
                        )}
                    </div>
                )}
            </motion.nav>
        </div>
    )
}
