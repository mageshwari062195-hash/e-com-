'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Star, Search, Trash2, BookOpen, X, Share2 } from 'lucide-react'
import { cn } from '@/utils/cn'
import { createClient } from '@/utils/supabase/client'

interface Note {
    id: string
    title: string
    subject: string | null
    content: string | null
    tags: string[] | null
    is_favorite: boolean
    is_shared: boolean
    created_by: string
    created_at: string
    updated_at: string
}

export default function NotesPage() {
    const [notes, setNotes] = useState<Note[]>([])
    const [showForm, setShowForm] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedNote, setSelectedNote] = useState<Note | null>(null)
    const [userEmail, setUserEmail] = useState('')
    const [userRole, setUserRole] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [newNote, setNewNote] = useState({
        title: '',
        subject: '',
        content: '',
        tags: '',
        is_shared: false
    })

    const [supabase] = useState(() => createClient())

    const fetchNotes = useCallback(async () => {
        setLoading(true)
        const { data, error } = await supabase
            .from('notes')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) {
            console.error('Error fetching notes:', error)
        } else {
            setNotes(data || [])
        }
        setLoading(false)
    }, [supabase])

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                setUserEmail(user.email || '')
                setUserRole(user.user_metadata?.role || '')
            }
        }
        fetchUser()

        fetchNotes()

        // Subscribe to real-time updates
        const channel = supabase
            .channel('notes-changes')
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'notes' },
                (payload) => {
                    console.log('Real-time notes update:', payload)
                    fetchNotes()
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [fetchNotes, supabase])

    // Filter: Students see their own notes + shared notes from teachers
    // Teachers see all their own notes
    const visibleNotes = notes.filter(note => {
        if (userRole === 'teacher') {
            return note.created_by === userEmail
        } else {
            return note.created_by === userEmail || note.is_shared
        }
    })

    const filteredNotes = visibleNotes.filter(note =>
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (note.subject && note.subject.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (note.tags && note.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())))
    )

    const addNote = async () => {
        setError('')

        if (!newNote.title) {
            setError('Please enter a note title')
            return
        }

        console.log('Creating note:', { ...newNote, created_by: userEmail })

        const noteData = {
            title: newNote.title,
            subject: newNote.subject || null,
            content: newNote.content || null,
            tags: newNote.tags ? newNote.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
            is_favorite: false,
            is_shared: userRole === 'teacher' ? newNote.is_shared : false,
            created_by: userEmail
        }

        const { error: insertError } = await supabase.from('notes').insert(noteData)

        if (insertError) {
            console.error('Error creating note:', insertError)
            setError('Failed to create note: ' + insertError.message)
        } else {
            setNewNote({ title: '', subject: '', content: '', tags: '', is_shared: false })
            setShowForm(false)
            fetchNotes()
        }
    }

    const toggleFavorite = async (id: string, currentFavorite: boolean) => {
        const { error } = await supabase
            .from('notes')
            .update({ is_favorite: !currentFavorite, updated_at: new Date().toISOString() })
            .eq('id', id)

        if (error) {
            console.error('Error updating note:', error)
        } else {
            fetchNotes()
        }
    }

    const deleteNote = async (id: string) => {
        const { error } = await supabase.from('notes').delete().eq('id', id)

        if (error) {
            console.error('Error deleting note:', error)
        } else {
            fetchNotes()
            if (selectedNote?.id === id) setSelectedNote(null)
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Notes</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        {userRole === 'teacher'
                            ? 'Create and share study notes with students'
                            : 'Your personal study notes and shared resources'}
                    </p>
                </div>
                <div className="flex gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder="Search notes..."
                            className="pl-9 w-64"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <Button onClick={() => setShowForm(!showForm)} className="bg-primary hover:bg-blue-700">
                        <Plus size={18} className="mr-2" /> New Note
                    </Button>
                </div>
            </div>

            {/* Add Note Form */}
            {showForm && (
                <Card className="border-primary/20 bg-blue-50/50">
                    <CardHeader>
                        <CardTitle className="text-lg">New Note</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Title *</Label>
                                <Input
                                    placeholder="Note title"
                                    value={newNote.title}
                                    onChange={e => setNewNote({ ...newNote, title: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Subject</Label>
                                <Input
                                    placeholder="e.g. Mathematics"
                                    value={newNote.subject}
                                    onChange={e => setNewNote({ ...newNote, subject: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Content</Label>
                            <textarea
                                className="w-full min-h-[150px] rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
                                placeholder="Write your notes here... (Markdown supported)"
                                value={newNote.content}
                                onChange={e => setNewNote({ ...newNote, content: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Tags (comma separated)</Label>
                            <Input
                                placeholder="e.g. calculus, formulas, exam"
                                value={newNote.tags}
                                onChange={e => setNewNote({ ...newNote, tags: e.target.value })}
                            />
                        </div>

                        {/* Teacher: Option to share with students */}
                        {userRole === 'teacher' && (
                            <div className="flex items-center gap-3 p-3 bg-white rounded-lg border">
                                <input
                                    type="checkbox"
                                    id="is_shared"
                                    checked={newNote.is_shared}
                                    onChange={e => setNewNote({ ...newNote, is_shared: e.target.checked })}
                                    className="w-4 h-4"
                                />
                                <label htmlFor="is_shared" className="text-sm">
                                    <span className="font-medium text-slate-800">Share with Students</span>
                                    <p className="text-slate-500 text-xs">This note will be visible to all students</p>
                                </label>
                            </div>
                        )}

                        {error && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                                {error}
                            </div>
                        )}

                        <div className="flex gap-2">
                            <Button onClick={addNote}>Create Note</Button>
                            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Notes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {loading ? (
                    <Card className="col-span-full p-8 text-center text-slate-500">
                        <p>Loading notes...</p>
                    </Card>
                ) : filteredNotes.length === 0 ? (
                    <Card className="col-span-full p-8 text-center text-slate-500">
                        <BookOpen className="mx-auto mb-3 text-slate-300" size={40} />
                        <p>No notes found. Create one to get started!</p>
                    </Card>
                ) : (
                    filteredNotes.map(note => (
                        <Card
                            key={note.id}
                            className={cn(
                                "hover:shadow-lg transition-all cursor-pointer group",
                                note.is_favorite && "ring-2 ring-yellow-400/50",
                                note.is_shared && "border-l-4 border-l-green-500"
                            )}
                            onClick={() => setSelectedNote(note)}
                        >
                            <CardContent className="p-4">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-semibold text-slate-800 truncate">{note.title}</h3>
                                            {note.is_shared && (
                                                <span className="flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-600 rounded text-xs">
                                                    <Share2 size={10} /> Shared
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-primary font-medium">{note.subject}</p>
                                    </div>
                                    <button
                                        onClick={e => { e.stopPropagation(); toggleFavorite(note.id, note.is_favorite); }}
                                        className={cn(
                                            "p-1 transition-colors",
                                            note.is_favorite ? "text-yellow-500" : "text-slate-300 hover:text-yellow-500"
                                        )}
                                    >
                                        <Star size={18} fill={note.is_favorite ? "currentColor" : "none"} />
                                    </button>
                                </div>

                                <p className="text-sm text-slate-500 mt-2 line-clamp-3">
                                    {note.content ? note.content.substring(0, 120) + '...' : 'No content'}
                                </p>

                                <div className="flex flex-wrap gap-1 mt-3">
                                    {note.tags?.slice(0, 3).map(tag => (
                                        <span key={tag} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs">
                                            {tag}
                                        </span>
                                    ))}
                                </div>

                                <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                                    <span className="text-xs text-slate-400">
                                        {note.is_shared ? `By: ${note.created_by}` : note.updated_at?.split('T')[0]}
                                    </span>
                                    {note.created_by === userEmail && (
                                        <button
                                            onClick={e => { e.stopPropagation(); deleteNote(note.id); }}
                                            className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>

            {/* Note Detail Modal */}
            {selectedNote && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedNote(null)}>
                    <Card className="w-full max-w-2xl max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
                        <CardHeader className="flex flex-row items-start justify-between">
                            <div>
                                <div className="flex items-center gap-2">
                                    <CardTitle>{selectedNote.title}</CardTitle>
                                    {selectedNote.is_shared && (
                                        <span className="flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-600 rounded text-xs">
                                            <Share2 size={10} /> Shared
                                        </span>
                                    )}
                                </div>
                                <p className="text-sm text-primary font-medium mt-1">{selectedNote.subject}</p>
                                {selectedNote.is_shared && (
                                    <p className="text-xs text-slate-500 mt-1">Created by: {selectedNote.created_by}</p>
                                )}
                            </div>
                            <button onClick={() => setSelectedNote(null)} className="text-slate-400 hover:text-slate-600">
                                <X size={24} />
                            </button>
                        </CardHeader>
                        <CardContent>
                            <div className="prose prose-sm max-w-none">
                                <pre className="whitespace-pre-wrap font-sans text-slate-700 bg-slate-50 p-4 rounded-lg">
                                    {selectedNote.content || 'No content'}
                                </pre>
                            </div>
                            <div className="flex flex-wrap gap-2 mt-4">
                                {selectedNote.tags?.map(tag => (
                                    <span key={tag} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}
