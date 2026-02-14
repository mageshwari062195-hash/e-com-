import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen } from 'lucide-react'
import { getUser } from '@/app/login/actions'

export default async function TeacherDashboard() {
    const user = await getUser()

    const quickActions = [
        { label: 'Search Student Records', action: 'search' },
        { label: 'Batch Grade Update', action: 'grade' },
        { label: 'Upload Resources', action: 'upload' },
    ]

    const courses = [
        { id: 'CS101', name: '45 Students' },
        { id: 'CS302', name: '30 Students' },
        { id: 'CS410', name: '25 Students' },
    ]

    const upcomingDeadlines = [
        { day: '24', month: 'OCT', title: 'History Essay', time: '11:59 PM • Canvas' },
        { day: '28', month: 'OCT', title: 'Physics Lab Report', time: '5:00 PM • In Person' },
        { day: '02', month: 'NOV', title: 'Calculus Midterm', time: '9:00 AM • Exam Hall A' },
    ]

    return (
        <>
            {/* Profile Header */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100/50 shadow-sm mb-8">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
                            {user?.name || 'Prof. Sarah Jenkins'}
                        </h2>
                        <p className="text-slate-500 font-medium mt-1">Dept: Computer Science</p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-2 mt-6 text-sm">
                            <div className="flex justify-between min-w-[300px]">
                                <span className="text-slate-500">Department:</span>
                                <span className="font-medium text-slate-800">Computer Science</span>
                            </div>
                            <div className="flex justify-between min-w-[300px]">
                                <span className="text-slate-500">Role:</span>
                                <span className="font-medium text-slate-800">Faculty</span>
                            </div>
                            <div className="flex justify-between min-w-[300px]">
                                <span className="text-slate-500">Office Hours:</span>
                                <span className="font-medium text-slate-800">10:00 AM - 12:00 PM</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3 w-full lg:w-auto">
                        <div className="flex items-center justify-between gap-4 bg-white/50 p-2 rounded-lg border border-blue-100">
                            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Manage Courses & Records</span>
                            <div className="flex gap-2">
                                <Button size="sm" variant="default" className="h-8">Edit</Button>
                                <Button size="sm" variant="outline" className="h-8 bg-blue-600 text-white hover:bg-blue-700 border-none">Update</Button>
                            </div>
                        </div>
                        <div className="flex items-center justify-between gap-4 bg-white/50 p-2 rounded-lg border border-blue-100">
                            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Update Faculty & Student Info</span>
                            <div className="flex gap-2">
                                <Button size="sm" variant="default" className="h-8">Edit</Button>
                                <Button size="sm" variant="outline" className="h-8 bg-blue-600 text-white hover:bg-blue-700 border-none">Update</Button>
                            </div>
                        </div>
                        <div className="flex items-center justify-between gap-4 bg-white/50 p-2 rounded-lg border border-blue-100">
                            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Edit Schedule & Settings</span>
                            <div className="flex gap-2">
                                <Button size="sm" variant="default" className="h-8">Edit</Button>
                                <Button size="sm" variant="outline" className="h-8 bg-blue-600 text-white hover:bg-blue-700 border-none">Update</Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Quick Actions */}
                <Card className="glass-card shadow-sm border-0">
                    <CardHeader>
                        <CardTitle className="text-lg">Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {quickActions.map((action, i) => (
                            <Button key={i} className="w-full justify-center bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 py-6">
                                {action.label}
                            </Button>
                        ))}
                    </CardContent>
                </Card>

                {/* Course Management */}
                <Card className="glass-card shadow-sm border-0">
                    <CardHeader>
                        <CardTitle className="text-lg">Course Management</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {courses.map((course, i) => (
                            <div key={i} className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer group">
                                <div className={`p-3 rounded-lg ${i === 0 ? 'bg-blue-100 text-blue-600' : i === 1 ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                                    <BookOpen size={20} />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-semibold text-slate-800">{course.id}: {course.name}</h4>
                                    <p className="text-xs text-primary font-medium group-hover:underline">View Course</p>
                                </div>
                            </div>
                        ))}
                        <div className="pt-2 text-center">
                            <a href="#" className="text-sm text-slate-500 hover:text-primary transition-colors">View Course</a>
                        </div>
                    </CardContent>
                </Card>

                {/* Upcoming Deadlines */}
                <Card className="glass-card shadow-sm border-0 flex flex-col">
                    <CardHeader>
                        <CardTitle className="text-lg">Upcoming Deadlines</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 flex-1">
                        {upcomingDeadlines.map((item, index) => (
                            <div key={index} className="flex gap-4 items-start group p-2 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer">
                                <div className="bg-white border border-slate-200 rounded-lg p-2 text-center min-w-[3.5rem] shadow-sm">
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

                {/* Bio Section */}
                <Card className="col-span-1 md:col-span-2 glass-card shadow-sm border-0">
                    <CardHeader>
                        <CardTitle className="text-lg">Bio</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Associate Professor of Computer Science with 15 years of experience in AI and Machine Learning.
                            Published researcher with a focus on educational technology and student success.
                        </p>
                    </CardContent>
                </Card>

                <Card className="glass-card shadow-sm border-0">
                    <CardHeader>
                        <CardTitle className="text-lg">Need Help?</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-slate-600 mb-4">
                            Contact IT support or view faculty resources for assistance.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </>
    )
}
