'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Users, Share2, MessageCircle, Send, FileText, ClipboardList, X, User } from 'lucide-react'
import { cn } from '@/utils/cn'
import { INITIAL_TASKS, INITIAL_NOTES, Task, Note } from '@/lib/data'
import { createClient } from '@/utils/supabase/client'

interface SharedItem {
    id: string
    type: 'task' | 'note'
    itemId: string
    sharedBy: string
    sharedWith: string
    permission: 'view' | 'comment'
    createdAt: string
}

interface Comment {
    id: string
    itemId: string
    userId: string
    userName: string
    text: string
    createdAt: string
}

const INITIAL_SHARED: SharedItem[] = [
    {
        id: '1',
        type: 'note',
        itemId: '1',
        sharedBy: 'teacher123@gmail.com',
        sharedWith: 'student123@gmail.com',
        permission: 'comment',
        createdAt: '2026-02-08'
    }
]

const INITIAL_COMMENTS: Comment[] = [
    {
        id: '1',
        itemId: '1',
        userId: 'teacher123@gmail.com',
        userName: 'Prof. Sarah Jenkins',
        text: 'Great notes! Consider adding more examples.',
        createdAt: '2026-02-08 10:30'
    }
]

export default function CollaborationPage() {
    const [sharedItems, setSharedItems] = useState<SharedItem[]>(INITIAL_SHARED)
    const [comments, setComments] = useState<Comment[]>(INITIAL_COMMENTS)
    const [showShareModal, setShowShareModal] = useState(false)
    const [shareType, setShareType] = useState<'task' | 'note'>('note')
    const [selectedItemId, setSelectedItemId] = useState('')
    const [shareEmail, setShareEmail] = useState('')
    const [newComment, setNewComment] = useState('')
    const [activeCommentItem, setActiveCommentItem] = useState<string | null>(null)
    const [userEmail, setUserEmail] = useState('student123@gmail.com')
    const [userName, setUserName] = useState('Alex Morgan')

    const [supabase] = useState(() => createClient())

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                setUserEmail(user.email || '')
                setUserName(user.user_metadata?.full_name || '')
            }
        }
        fetchUser()
    }, [supabase])

    const sharedWithMe = sharedItems.filter(item => item.sharedWith === userEmail)
    const sharedByMe = sharedItems.filter(item => item.sharedBy === userEmail)

    const getItemDetails = (type: 'task' | 'note', id: string): Task | Note | undefined => {
        if (type === 'task') return INITIAL_TASKS.find(t => t.id === id)
        return INITIAL_NOTES.find(n => n.id === id)
    }

    const shareItem = () => {
        if (!selectedItemId || !shareEmail) return

        const shared: SharedItem = {
            id: Date.now().toString(),
            type: shareType,
            itemId: selectedItemId,
            sharedBy: userEmail,
            sharedWith: shareEmail,
            permission: 'comment',
            createdAt: new Date().toISOString().split('T')[0]
        }

        setSharedItems([...sharedItems, shared])
        setShowShareModal(false)
        setSelectedItemId('')
        setShareEmail('')
    }

    const addComment = (itemId: string) => {
        if (!newComment.trim()) return

        const comment: Comment = {
            id: Date.now().toString(),
            itemId,
            userId: userEmail,
            userName,
            text: newComment,
            createdAt: new Date().toLocaleString()
        }

        setComments([...comments, comment])
        setNewComment('')
    }

    const removeShare = (id: string) => {
        setSharedItems(sharedItems.filter(s => s.id !== id))
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Collaboration</h1>
                    <p className="text-slate-500 text-sm mt-1">Share and collaborate on tasks and notes</p>
                </div>
                <Button onClick={() => setShowShareModal(true)} className="bg-primary hover:bg-blue-700">
                    <Share2 size={18} className="mr-2" /> Share Item
                </Button>
            </div>

            {/* Share Modal */}
            {showShareModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowShareModal(false)}>
                    <Card className="w-full max-w-md" onClick={e => e.stopPropagation()}>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Share Content</CardTitle>
                            <button onClick={() => setShowShareModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={24} />
                            </button>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>What to share</Label>
                                <div className="flex gap-2">
                                    <Button
                                        variant={shareType === 'note' ? 'default' : 'outline'}
                                        onClick={() => setShareType('note')}
                                        className="flex-1"
                                    >
                                        <FileText size={16} className="mr-2" /> Note
                                    </Button>
                                    <Button
                                        variant={shareType === 'task' ? 'default' : 'outline'}
                                        onClick={() => setShareType('task')}
                                        className="flex-1"
                                    >
                                        <ClipboardList size={16} className="mr-2" /> Task
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Select {shareType}</Label>
                                <select
                                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                    value={selectedItemId}
                                    onChange={e => setSelectedItemId(e.target.value)}
                                >
                                    <option value="">Select...</option>
                                    {shareType === 'note'
                                        ? INITIAL_NOTES.map(n => <option key={n.id} value={n.id}>{n.title}</option>)
                                        : INITIAL_TASKS.map(t => <option key={t.id} value={t.id}>{t.title}</option>)
                                    }
                                </select>
                            </div>

                            <div className="space-y-2">
                                <Label>Share with (email)</Label>
                                <Input
                                    placeholder="user@example.com"
                                    value={shareEmail}
                                    onChange={e => setShareEmail(e.target.value)}
                                />
                            </div>

                            <Button onClick={shareItem} className="w-full">
                                <Share2 size={16} className="mr-2" /> Share
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Shared With Me */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users size={20} className="text-primary" />
                            Shared With Me
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {sharedWithMe.length === 0 ? (
                            <p className="text-slate-500 text-center py-4">No items shared with you yet</p>
                        ) : (
                            sharedWithMe.map(shared => {
                                const item = getItemDetails(shared.type, shared.itemId)
                                const itemComments = comments.filter(c => c.itemId === shared.itemId)

                                return (
                                    <div key={shared.id} className="p-4 bg-slate-50 rounded-lg space-y-3">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center gap-3">
                                                {shared.type === 'note' ? (
                                                    <FileText className="text-blue-500" size={20} />
                                                ) : (
                                                    <ClipboardList className="text-green-500" size={20} />
                                                )}
                                                <div>
                                                    <h4 className="font-medium text-slate-800">{item?.title || 'Unknown'}</h4>
                                                    <p className="text-xs text-slate-500">
                                                        Shared by {shared.sharedBy} • {shared.createdAt}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="px-2 py-0.5 bg-primary/10 text-primary rounded text-xs">
                                                {shared.type}
                                            </span>
                                        </div>

                                        {/* Comments Section */}
                                        <div className="border-t pt-3 mt-3">
                                            <button
                                                onClick={() => setActiveCommentItem(activeCommentItem === shared.itemId ? null : shared.itemId)}
                                                className="text-sm text-primary hover:underline flex items-center gap-1"
                                            >
                                                <MessageCircle size={14} />
                                                {itemComments.length} comment{itemComments.length !== 1 ? 's' : ''}
                                            </button>

                                            {activeCommentItem === shared.itemId && (
                                                <div className="mt-3 space-y-3">
                                                    {itemComments.map(comment => (
                                                        <div key={comment.id} className="flex gap-2 text-sm">
                                                            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                                                                <User size={12} className="text-primary" />
                                                            </div>
                                                            <div className="flex-1">
                                                                <p className="font-medium text-slate-700">{comment.userName}</p>
                                                                <p className="text-slate-600">{comment.text}</p>
                                                                <p className="text-xs text-slate-400 mt-1">{comment.createdAt}</p>
                                                            </div>
                                                        </div>
                                                    ))}

                                                    <div className="flex gap-2">
                                                        <Input
                                                            placeholder="Add a comment..."
                                                            value={newComment}
                                                            onChange={e => setNewComment(e.target.value)}
                                                            onKeyDown={e => e.key === 'Enter' && addComment(shared.itemId)}
                                                        />
                                                        <Button size="sm" onClick={() => addComment(shared.itemId)}>
                                                            <Send size={14} />
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )
                            })
                        )}
                    </CardContent>
                </Card>

                {/* Shared By Me */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Share2 size={20} className="text-green-600" />
                            Shared By Me
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {sharedByMe.length === 0 ? (
                            <p className="text-slate-500 text-center py-4">You haven't shared anything yet</p>
                        ) : (
                            sharedByMe.map(shared => {
                                const item = getItemDetails(shared.type, shared.itemId)

                                return (
                                    <div key={shared.id} className="p-4 bg-slate-50 rounded-lg">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center gap-3">
                                                {shared.type === 'note' ? (
                                                    <FileText className="text-blue-500" size={20} />
                                                ) : (
                                                    <ClipboardList className="text-green-500" size={20} />
                                                )}
                                                <div>
                                                    <h4 className="font-medium text-slate-800">{item?.title || 'Unknown'}</h4>
                                                    <p className="text-xs text-slate-500">
                                                        Shared with {shared.sharedWith}
                                                    </p>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => removeShare(shared.id)}
                                                className="text-slate-400 hover:text-red-500"
                                            >
                                                <X size={18} />
                                            </button>
                                        </div>
                                    </div>
                                )
                            })
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
