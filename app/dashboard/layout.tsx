import {
    LayoutDashboard,
    ClipboardList,
    BookOpen,
    Users,
    FolderOpen,
    HelpCircle,
    Settings,
    LogOut,
    Search
} from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getUser, logout } from '@/app/login/actions'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const user = await getUser()

    if (!user) {
        redirect('/login')
    }

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', href: user.role === 'student' ? '/dashboard/student' : '/dashboard/teacher', active: true },
        { icon: ClipboardList, label: 'Tasks & Assignments', href: '/dashboard/tasks' },
        { icon: BookOpen, label: 'Notes', href: '/dashboard/notes' },
        { icon: Users, label: 'Collaboration', href: '/dashboard/collaboration' },
        { icon: FolderOpen, label: 'Study Resources', href: '/dashboard/resources' },
        { icon: HelpCircle, label: 'Quiz & Exam Practice', href: '/dashboard/quizzes' },
    ]

    return (
        <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-slate-200 flex flex-col hidden md:flex shadow-sm z-10">
                <div className="p-6 flex items-center gap-3">
                    <div className="bg-primary text-white p-2 rounded-lg shadow-lg shadow-blue-500/30">
                        <BookOpen size={20} />
                    </div>
                    <h1 className="font-bold text-xl tracking-tight text-slate-800">StudentHub</h1>
                </div>

                <nav className="flex-1 px-4 py-4 space-y-1">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group
                ${item.active
                                    ? 'bg-primary text-white shadow-md shadow-blue-500/25'
                                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                                }`}
                        >
                            <item.icon size={18} className={item.active ? 'text-white' : 'text-slate-400 group-hover:text-primary transition-colors'} />
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="p-4 mt-auto border-t border-slate-100">
                    <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3 mb-2">
                        <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                            <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} />
                            <AvatarFallback>{user.name?.charAt(0) || 'U'}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">{user.name}</p>
                            <p className="text-xs text-slate-500 truncate capitalize">{user.role}</p>
                        </div>
                        <button className="text-slate-400 hover:text-slate-600">
                            <Settings size={16} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Header */}
                <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/50 flex items-center justify-between px-8 sticky top-0 z-20">
                    <div className="flex items-center gap-4 flex-1">
                        <div className="relative w-full max-w-md hidden md:block">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search resources, assignments, notes..."
                                className="w-full pl-10 pr-4 py-2 bg-slate-100/50 border-transparent focus:bg-white focus:border-primary/20 focus:ring-2 focus:ring-primary/10 rounded-full text-sm transition-all duration-200 outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <form action={logout}>
                            <Button variant="ghost" size="sm" className="text-slate-500 hover:text-red-600" type="submit">
                                <LogOut size={18} className="mr-2" />
                                Sign Out
                            </Button>
                        </form>
                    </div>
                </header>

                {/* Scrollable Content Area */}
                <main className="flex-1 overflow-y-auto p-8 scroll-smooth">
                    <div className="max-w-7xl mx-auto space-y-8">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    )
}
