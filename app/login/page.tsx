'use client'

import { useState } from 'react'
import { login, signup } from './actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { GraduationCap, BookOpen, Lock, Mail, User, ArrowRight, Loader2 } from 'lucide-react'
import { cn } from '@/utils/cn'

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState(false)
    const [activeTab, setActiveTab] = useState('student')
    const [isLogin, setIsLogin] = useState(true)
    const [message, setMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null)

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setIsLoading(true)
        setMessage(null)

        const formData = new FormData(event.currentTarget)
        formData.append('role', activeTab)

        try {
            if (isLogin) {
                const result = await login(formData)
                if (result?.error) {
                    setMessage({ type: 'error', text: result.error })
                    setIsLoading(false)
                }
                // Redirect happens in server action
            } else {
                const result = await signup(formData)
                if (result?.error) {
                    setMessage({ type: 'error', text: result.error })
                } else if (result?.success) {
                    setMessage({ type: 'success', text: result.success })
                    setIsLogin(true) // Switch to login view
                }
                setIsLoading(false)
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'An unexpected error occurred.' })
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50/50 p-4">
            {/* Background Shapes */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-100/50 rounded-full blur-3xl" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-indigo-100/50 rounded-full blur-3xl" />
            </div>

            <Card className="w-full max-w-md glass-card border-white/40 shadow-xl overflow-hidden">
                <div className="bg-gradient-to-b from-blue-50/50 to-transparent p-6 pb-2 text-center">
                    <div className="mx-auto w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center mb-4 text-primary">
                        <GraduationCap size={28} />
                    </div>
                    <CardTitle className="text-2xl font-bold text-slate-800">
                        {isLogin ? 'Welcome Back' : 'Create Account'}
                    </CardTitle>
                    <CardDescription className="mt-2 text-slate-500">
                        {isLogin
                            ? 'Please sign in to your academic portal'
                            : 'Join Smart Study Hub today'}
                    </CardDescription>
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <div className="px-6 pt-2">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="student" className="flex items-center gap-2">
                                <GraduationCap size={16} /> Student
                            </TabsTrigger>
                            <TabsTrigger value="teacher" className="flex items-center gap-2">
                                <BookOpen size={16} /> Faculty
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <CardContent className="p-6 pt-4">
                        <form onSubmit={handleSubmit} className="space-y-4">

                            {!isLogin && (
                                <div className="space-y-2">
                                    <Label htmlFor="full_name">Full Name</Label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                        <Input id="full_name" name="full_name" placeholder="John Doe" className="pl-9" required />
                                    </div>
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="email">
                                    {activeTab === 'student' ? 'Student ID / Email' : 'Faculty ID / Email'}
                                </Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input id="email" name="email" type="email" placeholder="name@university.edu" className="pl-9" required />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password">Password</Label>
                                    {isLogin && <a href="#" className="text-xs text-primary hover:underline">Forgot Password?</a>}
                                </div>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input id="password" name="password" type="password" placeholder="••••••••" className="pl-9" required />
                                </div>
                            </div>

                            {message && (
                                <div className={cn(
                                    "p-3 rounded-md text-sm",
                                    message.type === 'error' ? "bg-red-50 text-red-600 border border-red-100" : "bg-green-50 text-green-600 border border-green-100"
                                )}>
                                    {message.text}
                                </div>
                            )}

                            <Button type="submit" className="w-full bg-primary hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20" disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Please wait
                                    </>
                                ) : (
                                    <>
                                        {isLogin ? 'Sign In' : 'Sign Up'} {' '}
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </>
                                )}
                            </Button>
                        </form>

                        <div className="mt-6">
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-white px-2 text-muted-foreground">Or continue with</span>
                                </div>
                            </div>

                            <Button variant="outline" className="w-full mt-4 bg-white" type="button" onClick={() => alert("Contact Administration feature coming soon!")}>
                                ? Contact Administration
                            </Button>
                        </div>
                    </CardContent>

                    <CardFooter className="bg-slate-50 border-t p-4 text-center justify-center text-sm text-slate-500">
                        {isLogin ? (
                            <p>Don&apos;t have an account? <button onClick={() => setIsLogin(false)} className="text-primary font-medium hover:underline">Sign up</button></p>
                        ) : (
                            <p>Already have an account? <button onClick={() => setIsLogin(true)} className="text-primary font-medium hover:underline">Log in</button></p>
                        )}
                    </CardFooter>
                </Tabs>
            </Card>

            <div className="fixed bottom-4 text-xs text-slate-400">
                © 2024 Smart Study Hub. All rights reserved.
            </div>
        </div>
    )
}
