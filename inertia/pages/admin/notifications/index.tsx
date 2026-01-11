import { Link, router } from '@inertiajs/react'
import { useState } from 'react'
import ConfirmationModal from '~/components/ConfirmationModal'
import Navbar from '~/components/Navbar'
import { Bell, Trash2, CheckCircle, MessageCircle, Heart, Info, ChevronLeft } from 'lucide-react'

interface Notification {
    id: number
    type: 'comment' | 'like' | 'system'
    data: {
        author_name: string
        post_title: string
        post_slug: string
        comment_id?: number
    }
    read_at: string | null
    created_at: string
}

interface Props {
    notifications: Notification[]
}

export default function NotificationsIndex({ notifications }: Props) {
    const [confirmModal, setConfirmModal] = useState<{
        isOpen: boolean
        title: string
        message: string
        onConfirm: () => void
    }>({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => { }
    })

    const closeConfirm = () => setConfirmModal(prev => ({ ...prev, isOpen: false }))

    const handleLogout = () => {
        router.post('/logout')
    }

    const markAsRead = (id: number) => {
        router.patch(`/admin/notifications/${id}`, {}, { preserveScroll: true })
    }

    const markAllRead = () => {
        router.post('/admin/notifications/mark-all-read', {}, { preserveScroll: true })
    }

    const deleteNotification = (id: number) => {
        setConfirmModal({
            isOpen: true,
            title: 'Hapus Notifikasi',
            message: 'Apakah Anda yakin ingin menghapus notifikasi ini?',
            onConfirm: () => {
                router.delete(`/admin/notifications/${id}`, { preserveScroll: true })
                closeConfirm()
            }
        })
    }

    const getIcon = (type: string) => {
        switch (type) {
            case 'comment': return <MessageCircle className="text-blue-500" />
            case 'like': return <Heart className="text-red-500" />
            default: return <Info className="text-slate-400" />
        }
    }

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
        <div className="min-h-screen bg-slate-50">
            <Navbar onLogout={handleLogout} />

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                    <div>
                        <Link
                            href="/admin/posts"
                            className="inline-flex items-center space-x-2 text-slate-400 hover:text-blue-600 transition-colors font-bold text-xs uppercase tracking-widest mb-4 group"
                        >
                            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                            <span>Kembali ke Dashboard</span>
                        </Link>
                        <h2 className="text-4xl font-black text-slate-900 tracking-tight flex items-center">
                            <Bell className="mr-4 text-blue-600" size={36} />
                            Notifikasi
                        </h2>
                    </div>
                    {notifications.some(n => !n.read_at) && (
                        <button
                            onClick={markAllRead}
                            className="flex items-center space-x-2 bg-white text-slate-900 px-6 py-3 rounded-2xl border border-slate-200 hover:border-blue-600 hover:text-blue-600 hover:shadow-lg transition-all font-bold text-xs uppercase tracking-widest"
                        >
                            <CheckCircle size={16} />
                            <span>Tandai Semua Dibaca</span>
                        </button>
                    )}
                </div>

                {/* List */}
                <div className="space-y-4">
                    {notifications.length === 0 ? (
                        <div className="bg-white rounded-[3rem] p-20 text-center border border-slate-100 shadow-sm">
                            <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6 text-slate-200">
                                <Bell size={40} />
                            </div>
                            <h3 className="text-xl font-black text-slate-900 mb-2">Belum Ada Notifikasi</h3>
                            <p className="text-slate-400 font-medium">Aktivitas terbaru dari blog Anda akan muncul di sini.</p>
                        </div>
                    ) : (
                        notifications.map((notif) => (
                            <div
                                key={notif.id}
                                className={`group relative bg-white p-8 rounded-[2.5rem] border transition-all duration-300 flex items-start space-x-6 ${notif.read_at ? 'border-slate-50 opacity-75' : 'border-blue-100 shadow-lg shadow-blue-50/50'}`}
                            >
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${notif.read_at ? 'bg-slate-50 text-slate-400' : 'bg-blue-50 text-blue-600'}`}>
                                    {getIcon(notif.type)}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-2">
                                        <p className="text-base font-bold text-slate-900 leading-snug">
                                            <span className="text-blue-600">{notif.data.author_name}</span>
                                            {notif.type === 'comment' ? ' mengomentari artikel ' : ' menyukai artikel '}
                                            <Link href={`/blog/${notif.data.post_slug}`} className="hover:text-blue-600 underline decoration-slate-200 underline-offset-4">
                                                "{notif.data.post_title}"
                                            </Link>
                                        </p>
                                        <button
                                            onClick={() => deleteNotification(notif.id)}
                                            className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                            {formatDate(notif.created_at)}
                                        </span>
                                        {!notif.read_at && (
                                            <button
                                                onClick={() => markAsRead(notif.id)}
                                                className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline"
                                            >
                                                Tandai Dibaca
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                title={confirmModal.title}
                message={confirmModal.message}
                onConfirm={confirmModal.onConfirm}
                onCancel={closeConfirm}
                isDanger={true}
                confirmText="Hapus"
            />
        </div>
    )
}
