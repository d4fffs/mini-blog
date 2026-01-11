import { useState } from 'react'
import { Link, usePage, router } from '@inertiajs/react'
import { User as UserIcon, Mail, Lock, Eye, EyeOff, Save, ChevronLeft, ShieldCheck, Sparkles } from 'lucide-react'
import Navbar from '~/components/Navbar'

interface User {
    id: number
    fullName: string | null
    email: string
    role: 'user' | 'admin'
}

interface Props {
    user: User
}

export default function ProfileEdit({ user }: Props) {
    const [fullName, setFullName] = useState(user.fullName || '')
    const [email, setEmail] = useState(user.email)
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)

    const { props } = usePage()
    const success = (props as any).flash?.success
    const error = (props as any).flash?.error

    const handleLogout = () => {
        router.post('/logout')
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!fullName.trim() || !email.trim()) {
            return
        }
        router.put('/profile', { fullName, email, password })
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar onLogout={handleLogout} />

            <main className="max-w-4xl mx-auto px-4 py-12 relative">
                {/* Decoration */}
                <div className="absolute top-20 -right-20 w-64 h-64 bg-blue-100/50 rounded-full blur-3xl -z-10"></div>
                <div className="absolute bottom-20 -left-20 w-64 h-64 bg-purple-100/50 rounded-full blur-3xl -z-10"></div>

                <div className="mb-12">
                    <Link
                        href={user.role === 'admin' ? '/admin/posts' : '/blog'}
                        className="inline-flex items-center space-x-2 text-slate-400 hover:text-blue-600 transition-colors font-bold text-xs uppercase tracking-widest mb-6 group"
                    >
                        <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                        <span>Kembali ke {user.role === 'admin' ? 'Dashboard' : 'Blog'}</span>
                    </Link>

                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div>
                            <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Pusat <span className="text-blue-600">Profil</span></h1>
                            <p className="text-slate-500 font-medium">Pengaturan informasi akun dan keamanan Anda.</p>
                        </div>
                        <div className="flex items-center space-x-3 bg-white px-4 py-2 rounded-2xl border border-slate-100 shadow-sm">
                            <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                                <ShieldCheck size={18} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Status Akun</p>
                                <p className="text-xs font-black text-slate-900 uppercase leading-none">{user.role}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Sidebar Info */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm text-center">
                            <div className="w-24 h-24 mx-auto bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2rem] flex items-center justify-center text-white text-3xl font-black shadow-xl shadow-blue-100 mb-6 relative">
                                {(fullName || user.email)[0].toUpperCase()}
                                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-xl shadow-lg border border-slate-50 flex items-center justify-center text-blue-600">
                                    <Sparkles size={16} />
                                </div>
                            </div>
                            <h3 className="text-xl font-black text-slate-900 truncate px-2">{fullName || 'User'}</h3>
                            <p className="text-sm font-medium text-slate-400 mb-6 truncate px-2">{email}</p>
                            <div className="pt-6 border-t border-slate-50">
                                <div className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-4">Informasi Tambahan</div>
                                <div className="flex flex-col space-y-3">
                                    <div className="flex justify-between text-xs font-bold px-2">
                                        <span className="text-slate-400">ID Anggota</span>
                                        <span className="text-slate-900">#{user.id.toString().padStart(4, '0')}</span>
                                    </div>
                                    <div className="flex justify-between text-xs font-bold px-2">
                                        <span className="text-slate-400">Tipe Akun</span>
                                        <span className="text-blue-600 uppercase tracking-tighter">{user.role}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Form Area */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden mb-6">
                            <div className="p-10">
                                {success && (
                                    <div className="mb-8 p-4 bg-green-50 border border-green-100 rounded-2xl flex items-center space-x-3 animate-in fade-in slide-in-from-top-2 duration-300">
                                        <div className="w-8 h-8 bg-green-100 rounded-xl flex items-center justify-center shrink-0">
                                            <CheckCircle size={16} className="text-green-600" />
                                        </div>
                                        <p className="text-xs font-bold text-green-600 uppercase tracking-tight">{success}</p>
                                    </div>
                                )}

                                {error && (
                                    <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center space-x-3 animate-in fade-in slide-in-from-top-2 duration-300">
                                        <div className="w-8 h-8 bg-red-100 rounded-xl flex items-center justify-center shrink-0 text-red-600">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                <circle cx="12" cy="12" r="10" />
                                                <line x1="12" y1="16" x2="12" y2="12" />
                                                <line x1="12" y1="8" x2="12.01" y2="8" />
                                            </svg>
                                        </div>
                                        <p className="text-xs font-bold text-red-600 uppercase tracking-tight">{error}</p>
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Nama Lengkap</label>
                                            <div className="relative group">
                                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                    <UserIcon className="h-4 w-4 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                                                </div>
                                                <input
                                                    type="text"
                                                    value={fullName}
                                                    onChange={(e) => setFullName(e.target.value)}
                                                    className="block w-full pl-11 pr-4 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-blue-50 focus:bg-white transition-all placeholder:text-slate-300"
                                                    placeholder="Nama Lengkap"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Email Aktif</label>
                                            <div className="relative group">
                                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                    <Mail className="h-4 w-4 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                                                </div>
                                                <input
                                                    type="email"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    className="block w-full pl-11 pr-4 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-blue-50 focus:bg-white transition-all placeholder:text-slate-300"
                                                    placeholder="Alamat Email"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2 pt-2 border-t border-slate-50">
                                        <div className="flex justify-between items-center mb-2">
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Keamanan Kata Sandi</label>
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline"
                                            >
                                                {showPassword ? 'Sembunyikan' : 'Lihat'}
                                            </button>
                                        </div>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                <Lock className="h-4 w-4 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                                            </div>
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                className="block w-full pl-11 pr-12 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-blue-50 focus:bg-white transition-all placeholder:text-slate-300"
                                                placeholder="Kosongkan jika tidak ingin mengubah"
                                            />
                                            <div className="absolute inset-y-0 right-4 flex items-center">
                                                {showPassword ? <EyeOff size={16} className="text-slate-400" /> : <Eye size={16} className="text-slate-400" />}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-6">
                                        <button
                                            type="submit"
                                            className="w-full flex justify-center items-center space-x-3 py-4 bg-slate-900 hover:bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-slate-200 hover:shadow-blue-200 transition-all duration-300 group"
                                        >
                                            <Save className="w-4 h-4" />
                                            <span>Simpan Perubahan</span>
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>

                        <div className="bg-blue-600 p-8 rounded-[2.5rem] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-blue-100">
                            <div>
                                <h4 className="text-lg font-black mb-1">Butuh bantuan keamanan?</h4>
                                <p className="text-blue-100 text-xs font-medium uppercase tracking-widest">Kontak tim moderator kami</p>
                            </div>
                            <Link href="/blog" className="px-6 py-3 bg-white/20 backdrop-blur-sm hover:bg-white hover:text-blue-600 rounded-xl text-xs font-black uppercase tracking-widest transition-all">Support Center</Link>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}

function CheckCircle({ size, className }: { size: number, className?: string }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
    )
}
