import { useState, useRef, useEffect } from 'react'
import { Link } from '@inertiajs/react'
import { User as UserIcon, LogOut, ChevronDown, LayoutDashboard, Bell } from 'lucide-react'

interface User {
    fullName: string | null
    email: string
    role: 'user' | 'admin'
}

interface UserDropdownProps {
    user: User
    onLogout: () => void
}

export default function UserDropdown({ user, onLogout }: UserDropdownProps) {
    const [isOpen, setIsOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center space-x-3 px-3 py-2 rounded-2xl transition-all duration-300 border ${isOpen
                    ? 'bg-blue-50 border-blue-100 ring-4 ring-blue-50'
                    : 'bg-gray-50/50 border-transparent hover:bg-gray-100 hover:border-gray-200'
                    }`}
            >
                <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center text-white font-black text-sm shadow-lg shadow-blue-100">
                    {(user.fullName || user.email || 'U')[0].toUpperCase()}
                </div>
                <div className="hidden md:flex flex-col items-start leading-none">
                    <span className="text-sm font-black text-slate-900 truncate max-w-[120px]">
                        {user.fullName || user.email.split('@')[0]}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                        {user.role}
                    </span>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-blue-600' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-3 w-64 bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-100 py-3 z-[100] animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                    <div className="px-6 py-4 border-b border-slate-50 mb-2">
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-1">Masuk sebagai</p>
                        <p className="text-sm font-black text-slate-900 truncate">{user.fullName || user.email}</p>
                        <p className="text-xs font-bold text-slate-400 truncate mt-0.5">{user.email}</p>
                    </div>

                    <div className="px-2 space-y-1">
                        <Link
                            href="/profile"
                            className="flex items-center space-x-3 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-2xl transition-all group"
                            onClick={() => setIsOpen(false)}
                        >
                            <div className="p-2 bg-slate-50 text-slate-400 group-hover:bg-white group-hover:text-blue-600 rounded-xl transition-all">
                                <UserIcon size={18} />
                            </div>
                            <span>Profil Saya</span>
                        </Link>

                        {user.role === 'admin' && (
                            <>
                                <Link
                                    href="/admin/posts"
                                    className="flex items-center space-x-3 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-2xl transition-all group"
                                    onClick={() => setIsOpen(false)}
                                >
                                    <div className="p-2 bg-slate-50 text-slate-400 group-hover:bg-white group-hover:text-blue-600 rounded-xl transition-all">
                                        <LayoutDashboard size={18} />
                                    </div>
                                    <span>Dashboard</span>
                                </Link>
                                <Link
                                    href="/admin/notifications"
                                    className="flex items-center space-x-3 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-2xl transition-all group"
                                    onClick={() => setIsOpen(false)}
                                >
                                    <div className="p-2 bg-slate-50 text-slate-400 group-hover:bg-white group-hover:text-blue-600 rounded-xl transition-all">
                                        <Bell size={18} />
                                    </div>
                                    <span>Notifikasi</span>
                                </Link>
                            </>
                        )}

                        <div className="h-[1px] bg-slate-50 mx-4 my-2" />

                        <button
                            onClick={() => {
                                setIsOpen(false)
                                onLogout()
                            }}
                            className="flex items-center space-x-3 w-full text-left px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-50 rounded-2xl transition-all group"
                        >
                            <div className="p-2 bg-red-50 text-red-300 group-hover:bg-white group-hover:text-red-500 rounded-xl transition-all">
                                <LogOut size={18} />
                            </div>
                            <span>Keluar Sesi</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
