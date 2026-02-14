'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

// Simple hardcoded credentials
const USERS: Record<string, { password: string; role: string; name: string }> = {
    'student123@gmail.com': { password: '12345', role: 'student', name: 'Alex Morgan' },
    'teacher123@gmail.com': { password: '12345', role: 'teacher', name: 'Prof. Sarah Jenkins' },
}

export async function login(formData: FormData) {
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    const user = USERS[email]

    if (!user || user.password !== password) {
        return { error: 'Invalid credentials. Please try again.' }
    }

    // Set a simple cookie to track the logged-in user
    const cookieStore = await cookies()
    cookieStore.set('user_email', email, { httpOnly: true, secure: false, path: '/' })
    cookieStore.set('user_role', user.role, { httpOnly: true, secure: false, path: '/' })
    cookieStore.set('user_name', user.name, { httpOnly: true, secure: false, path: '/' })

    // Redirect based on role
    if (user.role === 'student') {
        redirect('/dashboard/student')
    } else {
        redirect('/dashboard/teacher')
    }
}

export async function signup(formData: FormData) {
    // For simplicity, signup is disabled - only use the hardcoded accounts
    return { error: 'Signup is disabled. Please use the provided test accounts.' }
}

export async function logout() {
    const cookieStore = await cookies()
    cookieStore.delete('user_email')
    cookieStore.delete('user_role')
    cookieStore.delete('user_name')
    redirect('/login')
}

export async function getUser() {
    const cookieStore = await cookies()
    const email = cookieStore.get('user_email')?.value
    const role = cookieStore.get('user_role')?.value
    const name = cookieStore.get('user_name')?.value

    if (!email || !role) {
        return null
    }

    return { email, role, name }
}
