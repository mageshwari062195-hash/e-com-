'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Calendar, Flag, CheckCircle2, Circle, Clock, Trash2, Users } from 'lucide-react'
import { cn } from '@/utils/cn'
import { createClient } from '@/utils/supabase/client'

interface Task {
    id: string
    title: string
    subject: string | null
    description: string | null
    deadline: string
    priority: 'low' | 'medium' | 'high' | 'urgent'
    status: 'pending' | 'in_progress' | 'completed'
    created_by: string
    assigned_to: string | null
    is_assignment: boolean
    created_at: string
}

const priorityColors = {
    low: 'bg-slate-100 text-slate-600',
    medium: 'bg-blue-100 text-blue-600',
    high: 'bg-orange-100 text-orange-600',
    urgent: 'bg-red-100 text-red-600'
}

const statusIcons = {
    pending: Circle,
    in_progress: Clock,
    completed: CheckCircle2
}

export default function TasksPage() {
    const [tasks, setTasks] = useState<Task[]>([])
    const [showForm, setShowForm] = useState(false)
    const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all')
    const [userEmail, setUserEmail] = useState('')
    const [userRole, setUserRole] = useState('')
    const [loading, setLoading] = useState(true)
    const [newTask, setNewTask] = useState({
        title: '',
        subject: '',
        description: '',
        deadline: '',
        priority: 'medium' as Task['priority'],
        is_assignment: false
    })

    const [supabase] = useState(() => createClient())

    const fetchTasks = useCallback(async () => {
        setLoading(true)
        const { data, error } = await supabase
            .from('tasks')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) {
            console.error('Error fetching tasks:', error)
        } else {
            setTasks(data || [])
        }
        setLoading(false)
    }, [supabase])

    // Load user info and tasks
    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                setUserEmail(user.email || '')
                setUserRole(user.user_metadata?.role || '')
            }
        }
        fetchUser()

        fetchTasks()

        // Subscribe to real-time updates
        const channel = supabase
            .channel('tasks-changes')
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'tasks' },
                (payload) => {
                    console.log('Real-time update:', payload)
                    fetchTasks() // Refresh tasks on any change
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [fetchTasks, supabase])

    const filteredTasks = filter === 'all'
        ? tasks
        : tasks.filter(t => t.status === filter)

    // Filter: Students see their own tasks + all assignments
    // Teachers see all tasks they created
    const visibleTasks = filteredTasks.filter(task => {
        if (userRole === 'teacher') {
            return task.created_by === userEmail
        } else {
            return task.created_by === userEmail || task.is_assignment
        }
    })

    const [error, setError] = useState('')

    const addTask = async () => {
        setError('')

        if (!newTask.title) {
            setError('Please enter a task title')
            return
        }
        if (!newTask.deadline) {
            setError('Please select a deadline')
            return
        }

        console.log('Creating task with data:', { ...newTask, created_by: userEmail })

        const taskData = {
            title: newTask.title,
            subject: newTask.subject || null,
            description: newTask.description || null,
            deadline: newTask.deadline,
            priority: newTask.priority,
            status: 'pending',
            created_by: userEmail,
            is_assignment: userRole === 'teacher' ? newTask.is_assignment : false
        }

        const { error } = await supabase.from('tasks').insert(taskData)

        if (error) {
            console.error('Error creating task:', error)
            alert('Failed to create task')
        } else {
            setNewTask({ title: '', subject: '', description: '', deadline: '', priority: 'medium', is_assignment: false })
            setShowForm(false)
            fetchTasks()
        }
    }

    const toggleStatus = async (id: string, currentStatus: string) => {
        const nextStatus = currentStatus === 'pending' ? 'in_progress' : currentStatus === 'in_progress' ? 'completed' : 'pending'

        const { error } = await supabase
            .from('tasks')
            .update({ status: nextStatus, updated_at: new Date().toISOString() })
            .eq('id', id)

        if (error) {
            console.error('Error updating task:', error)
        } else {
            fetchTasks()
        }
    }

    const deleteTask = async (id: string) => {
        const { error } = await supabase.from('tasks').delete().eq('id', id)

        if (error) {
            console.error('Error deleting task:', error)
        } else {
            fetchTasks()
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Tasks & Assignments</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        {userRole === 'teacher'
                            ? 'Create assignments for students or personal tasks'
                            : 'Manage your tasks and view assignments from teachers'}
                    </p>
                </div>
                <Button onClick={() => setShowForm(!showForm)} className="bg-primary hover:bg-blue-700">
                    <Plus size={18} className="mr-2" /> Add Task
                </Button>
            </div>

            {/* Add Task Form */}
            {showForm && (
                <Card className="border-primary/20 bg-blue-50/50">
                    <CardHeader>
                        <CardTitle className="text-lg">New Task</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Title *</Label>
                                <Input
                                    placeholder="Task title"
                                    value={newTask.title}
                                    onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Subject</Label>
                                <Input
                                    placeholder="e.g. Mathematics"
                                    value={newTask.subject}
                                    onChange={e => setNewTask({ ...newTask, subject: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Deadline *</Label>
                                <Input
                                    type="date"
                                    value={newTask.deadline}
                                    onChange={e => setNewTask({ ...newTask, deadline: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Priority</Label>
                                <select
                                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                    value={newTask.priority}
                                    onChange={e => setNewTask({ ...newTask, priority: e.target.value as Task['priority'] })}
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="urgent">Urgent</option>
                                </select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Description</Label>
                            <textarea
                                className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                                placeholder="Task description..."
                                value={newTask.description}
                                onChange={e => setNewTask({ ...newTask, description: e.target.value })}
                            />
                        </div>

                        {/* Teacher: Option to make it an assignment */}
                        {userRole === 'teacher' && (
                            <div className="flex items-center gap-3 p-3 bg-white rounded-lg border">
                                <input
                                    type="checkbox"
                                    id="is_assignment"
                                    checked={newTask.is_assignment}
                                    onChange={e => setNewTask({ ...newTask, is_assignment: e.target.checked })}
                                    className="w-4 h-4"
                                />
                                <label htmlFor="is_assignment" className="text-sm">
                                    <span className="font-medium text-slate-800">Create as Assignment</span>
                                    <p className="text-slate-500 text-xs">This will be visible to all students</p>
                                </label>
                            </div>
                        )}

                        {error && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                                {error}
                            </div>
                        )}

                        <div className="flex gap-2">
                            <Button onClick={addTask}>Create Task</Button>
                            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Filters */}
            <div className="flex gap-2 flex-wrap">
                {(['all', 'pending', 'in_progress', 'completed'] as const).map(status => (
                    <Button
                        key={status}
                        variant={filter === status ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilter(status)}
                        className={filter === status ? '' : 'bg-white'}
                    >
                        {status === 'all' ? 'All' : status.replace('_', ' ')}
                        <span className="ml-2 bg-white/20 px-1.5 rounded text-xs">
                            {status === 'all' ? visibleTasks.length : visibleTasks.filter(t => t.status === status).length}
                        </span>
                    </Button>
                ))}
            </div>

            {/* Task List */}
            <div className="grid gap-4">
                {loading ? (
                    <Card className="p-8 text-center text-slate-500">
                        <p>Loading tasks...</p>
                    </Card>
                ) : visibleTasks.length === 0 ? (
                    <Card className="p-8 text-center text-slate-500">
                        <p>No tasks found. Create one to get started!</p>
                    </Card>
                ) : (
                    visibleTasks.map(task => {
                        const StatusIcon = statusIcons[task.status]
                        const canModify = task.created_by === userEmail

                        return (
                            <Card key={task.id} className={cn(
                                "hover:shadow-md transition-shadow",
                                task.status === 'completed' && "opacity-60",
                                task.is_assignment && "border-l-4 border-l-primary"
                            )}>
                                <CardContent className="p-4">
                                    <div className="flex items-start gap-4">
                                        <button
                                            onClick={() => toggleStatus(task.id, task.status)}
                                            className={cn(
                                                "mt-1 p-1 rounded-full transition-colors",
                                                task.status === 'completed' ? "text-green-500" : "text-slate-400 hover:text-primary"
                                            )}
                                        >
                                            <StatusIcon size={22} />
                                        </button>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <h3 className={cn(
                                                        "font-semibold text-slate-800",
                                                        task.status === 'completed' && "line-through"
                                                    )}>
                                                        {task.title}
                                                    </h3>
                                                    {task.is_assignment && (
                                                        <span className="flex items-center gap-1 px-2 py-0.5 bg-primary/10 text-primary rounded text-xs">
                                                            <Users size={12} /> Assignment
                                                        </span>
                                                    )}
                                                </div>
                                                <span className={cn("px-2 py-0.5 rounded text-xs font-medium", priorityColors[task.priority])}>
                                                    {task.priority}
                                                </span>
                                            </div>

                                            {task.subject && (
                                                <p className="text-sm text-primary font-medium mt-1">{task.subject}</p>
                                            )}

                                            {task.description && (
                                                <p className="text-sm text-slate-500 mt-2">{task.description}</p>
                                            )}

                                            <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
                                                <span className="flex items-center gap-1">
                                                    <Calendar size={14} />
                                                    Due: {task.deadline}
                                                </span>
                                                <span className="flex items-center gap-1 capitalize">
                                                    <Flag size={14} />
                                                    {task.status.replace('_', ' ')}
                                                </span>
                                                {task.is_assignment && (
                                                    <span className="text-primary">By: {task.created_by}</span>
                                                )}
                                            </div>
                                        </div>

                                        {canModify && (
                                            <button
                                                onClick={() => deleteTask(task.id)}
                                                className="text-slate-400 hover:text-red-500 p-1"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })
                )}
            </div>
        </div>
    )
}
