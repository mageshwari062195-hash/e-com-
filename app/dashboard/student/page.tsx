import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Calendar, FlaskConical, BookOpen } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { getUser } from '@/app/login/actions'

export default async function StudentDashboard() {
    const user = await getUser()

    // Mock Data for "Success State"
    const academicProgress = [
        { subject: 'Swift Health', progress: 100, color: 'bg-blue-500' },
        { subject: 'ERL Shariding', progress: 80, color: 'bg-indigo-500' },
        { subject: 'Course Branding', progress: 90, color: 'bg-purple-500' },
    ]

    const upcomingDeadlines = [
        { day: '24', month: 'OCT', title: 'History Essay', time: '11:59 PM • Canvas', urgent: false },
        { day: '28', month: 'OCT', title: 'Physics Lab Report', time: '5:00 PM • In Person', urgent: false },
        { day: '02', month: 'NOV', title: 'Calculus Midterm', time: '9:00 AM • Exam Hall A', urgent: true },
    ]

    return (
        <>
            {/* Welcome / Profile Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-3">
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100/50 flex flex-col md:flex-row items-center gap-8 shadow-sm">
                        <div className="h-32 w-32 rounded-full bg-slate-200 border-4 border-white shadow-lg flex items-center justify-center text-4xl text-slate-400 overflow-hidden">
                            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`} alt="Profile" className="h-full w-full object-cover" />
                        </div>
                        <div className="flex-1 text-center md:text-left space-y-2">
                            <h2 className="text-3xl font-bold text-slate-800">{user?.name || 'Welcome Student'}</h2>
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-slate-500 text-sm">
                                <span className="flex items-center gap-1"><FlaskConical size={16} /> Department: Computer Science</span>
                                <span className="flex items-center gap-1"><Calendar size={16} /> Enrollment Year: 2024</span>
                                <span className="flex items-center gap-1"><BookOpen size={16} /> Student ID: STU-2024-001</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Contact Info (Column 1) */}
                <Card className="glass-card h-full">
                    <CardHeader>
                        <CardTitle className="text-lg">Contact Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm text-slate-600">
                        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                            <span className="text-slate-400">📞</span> (321)-456-7890
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                            <span className="text-slate-400">✉️</span> {user?.email}
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                            <span className="text-slate-400">🌐</span> www.studenthub.edu
                        </div>
                    </CardContent>
                </Card>

                {/* Academic Progress (Column 2) */}
                <Card className="glass-card h-full">
                    <CardHeader>
                        <CardTitle className="text-lg">Academic Progress</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {academicProgress.map((item, index) => (
                            <div key={index} className="space-y-2">
                                <div className="flex justify-between text-sm font-medium text-slate-700">
                                    <span>{item.subject}</span>
                                    <span className="text-primary">{item.progress}%</span>
                                </div>
                                <Progress value={item.progress} className="h-2" />
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Upcoming Deadlines (Column 3) */}
                <Card className="glass-card h-full flex flex-col">
                    <CardHeader>
                        <CardTitle className="text-lg">Upcoming Deadlines</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 flex-1">
                        {upcomingDeadlines.map((item, index) => (
                            <div key={index} className="flex gap-4 items-start group p-2 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer">
                                <div className="bg-white border border-slate-200 rounded-lg p-2 text-center min-w-[3.5rem] shadow-sm group-hover:shadow-md transition-shadow">
                                    <div className="text-xs font-bold text-slate-400 uppercase">{item.month}</div>
                                    <div className="text-xl font-bold text-slate-800">{item.day}</div>
                                </div>
                                <div className="flex-1 pt-1">
                                    <h4 className="font-semibold text-slate-800 text-sm">{item.title}</h4>
                                    <p className="text-xs text-slate-500 mt-0.5">{item.time}</p>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                    <div className="p-6 pt-0 mt-auto">
                        <Button variant="secondary" className="w-full text-primary bg-blue-50 hover:bg-blue-100 border-none">
                            View Full Calendar
                        </Button>
                    </div>
                </Card>

                {/* Academics Info (Row 2, Column 1) */}
                <Card className="glass-card">
                    <CardHeader>
                        <CardTitle className="text-lg">Academics</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-1">
                            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Department</p>
                            <p className="font-medium text-slate-700">Computer Science</p>
                        </div>
                    </CardContent>
                </Card>

                {/* Bio / Need Help (Spanning Cols) */}
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <Card className="glass-card">
                        <CardHeader>
                            <CardTitle className="text-lg">Bio</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-slate-600 leading-relaxed">
                                Computer Science Major with a focus on Artificial Intelligence and Human-Computer Interaction.
                                Interested in building scalable web applications and intuitive user interfaces.
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="glass-card bg-gradient-to-br from-slate-900 to-slate-800 text-white border-none shadow-lg">
                        <CardHeader>
                            <CardTitle className="text-white">Need Help?</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-slate-300 mb-4">
                                Connect with a tutor or join a study group for your upcoming Physics exam.
                            </p>
                            <Button variant="default" size="sm" className="bg-white text-slate-900 hover:bg-slate-100 border-none w-full">
                                Find a Tutor
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    )
}
