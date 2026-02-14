'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Search, Bookmark, BookmarkCheck, FileText, Video, Link2, File, ExternalLink, Trash2, Filter } from 'lucide-react'
import { cn } from '@/utils/cn'
import { INITIAL_RESOURCES, Resource } from '@/lib/data'
import { createClient } from '@/utils/supabase/client'

const typeIcons = {
    pdf: FileText,
    video: Video,
    url: Link2,
    document: File
}

const typeColors = {
    pdf: 'bg-red-100 text-red-600',
    video: 'bg-purple-100 text-purple-600',
    url: 'bg-blue-100 text-blue-600',
    document: 'bg-green-100 text-green-600'
}

export default function ResourcesPage() {
    const [resources, setResources] = useState<Resource[]>(INITIAL_RESOURCES)
    const [bookmarks, setBookmarks] = useState<string[]>([])
    const [showForm, setShowForm] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [filterType, setFilterType] = useState<'all' | Resource['type']>('all')
    const [userRole, setUserRole] = useState<string>('student')
    const [supabase] = useState(() => createClient())

    const [newResource, setNewResource] = useState({
        title: '',
        subject: '',
        type: 'pdf' as Resource['type'],
        url: '',
        description: '',
        tags: ''
    })

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                setUserRole(user.user_metadata?.role || 'student')
            }
        }
        fetchUser()
    }, [supabase])

    const filteredResources = resources.filter(resource => {
        const matchesSearch = resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            resource.subject.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesType = filterType === 'all' || resource.type === filterType
        return matchesSearch && matchesType
    })

    const addResource = () => {
        if (!newResource.title || !newResource.url) return

        const resource: Resource = {
            id: Date.now().toString(),
            title: newResource.title,
            subject: newResource.subject,
            type: newResource.type,
            url: newResource.url,
            description: newResource.description,
            uploadedBy: 'teacher123@gmail.com',
            tags: newResource.tags.split(',').map(t => t.trim()).filter(Boolean),
            createdAt: new Date().toISOString().split('T')[0]
        }
        setResources([resource, ...resources])
        setNewResource({ title: '', subject: '', type: 'pdf', url: '', description: '', tags: '' })
        setShowForm(false)
    }

    const toggleBookmark = (id: string) => {
        setBookmarks(prev => prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id])
    }

    const deleteResource = (id: string) => {
        setResources(resources.filter(r => r.id !== id))
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Study Resources</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        {userRole === 'teacher' ? 'Upload and manage learning materials' : 'Browse and bookmark study materials'}
                    </p>
                </div>
                <div className="flex gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder="Search resources..."
                            className="pl-9 w-64"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                    {userRole === 'teacher' && (
                        <Button onClick={() => setShowForm(!showForm)} className="bg-primary hover:bg-blue-700">
                            <Plus size={18} className="mr-2" /> Upload Resource
                        </Button>
                    )}
                </div>
            </div>

            {/* Upload Form (Teacher Only) */}
            {showForm && userRole === 'teacher' && (
                <Card className="border-primary/20 bg-blue-50/50">
                    <CardHeader>
                        <CardTitle className="text-lg">Upload New Resource</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Title *</Label>
                                <Input
                                    placeholder="Resource title"
                                    value={newResource.title}
                                    onChange={e => setNewResource({ ...newResource, title: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Subject</Label>
                                <Input
                                    placeholder="e.g. Computer Science"
                                    value={newResource.subject}
                                    onChange={e => setNewResource({ ...newResource, subject: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Type</Label>
                                <select
                                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                    value={newResource.type}
                                    onChange={e => setNewResource({ ...newResource, type: e.target.value as Resource['type'] })}
                                >
                                    <option value="pdf">PDF</option>
                                    <option value="video">Video</option>
                                    <option value="url">URL/Link</option>
                                    <option value="document">Document</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label>URL / Link *</Label>
                                <Input
                                    placeholder="https://..."
                                    value={newResource.url}
                                    onChange={e => setNewResource({ ...newResource, url: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Description</Label>
                            <textarea
                                className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                                placeholder="Brief description of this resource..."
                                value={newResource.description}
                                onChange={e => setNewResource({ ...newResource, description: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Tags (comma separated)</Label>
                            <Input
                                placeholder="e.g. beginner, tutorial"
                                value={newResource.tags}
                                onChange={e => setNewResource({ ...newResource, tags: e.target.value })}
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button onClick={addResource}>Upload Resource</Button>
                            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Filters */}
            <div className="flex gap-2 flex-wrap items-center">
                <Filter size={16} className="text-slate-400" />
                {(['all', 'pdf', 'video', 'url', 'document'] as const).map(type => (
                    <Button
                        key={type}
                        variant={filterType === type ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilterType(type)}
                        className={filterType === type ? '' : 'bg-white'}
                    >
                        {type === 'all' ? 'All' : type.toUpperCase()}
                    </Button>
                ))}

                {bookmarks.length > 0 && (
                    <span className="ml-auto text-sm text-slate-500">
                        <BookmarkCheck size={16} className="inline mr-1" />
                        {bookmarks.length} bookmarked
                    </span>
                )}
            </div>

            {/* Resources Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredResources.length === 0 ? (
                    <Card className="col-span-full p-8 text-center text-slate-500">
                        <File className="mx-auto mb-3 text-slate-300" size={40} />
                        <p>No resources found.</p>
                    </Card>
                ) : (
                    filteredResources.map(resource => {
                        const TypeIcon = typeIcons[resource.type]
                        const isBookmarked = bookmarks.includes(resource.id)

                        return (
                            <Card key={resource.id} className="hover:shadow-lg transition-all group">
                                <CardContent className="p-4">
                                    <div className="flex items-start gap-3">
                                        <div className={cn("p-3 rounded-lg", typeColors[resource.type])}>
                                            <TypeIcon size={24} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-semibold text-slate-800 truncate">{resource.title}</h3>
                                            <p className="text-sm text-primary font-medium">{resource.subject}</p>
                                        </div>
                                        <button
                                            onClick={() => toggleBookmark(resource.id)}
                                            className={cn(
                                                "p-1 transition-colors",
                                                isBookmarked ? "text-blue-500" : "text-slate-300 hover:text-blue-500"
                                            )}
                                        >
                                            {isBookmarked ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
                                        </button>
                                    </div>

                                    <p className="text-sm text-slate-500 mt-3 line-clamp-2">
                                        {resource.description}
                                    </p>

                                    <div className="flex flex-wrap gap-1 mt-3">
                                        {resource.tags.slice(0, 3).map(tag => (
                                            <span key={tag} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                                        <a
                                            href={resource.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm text-primary hover:underline flex items-center gap-1"
                                        >
                                            Open Resource <ExternalLink size={14} />
                                        </a>
                                        {userRole === 'teacher' && (
                                            <button
                                                onClick={() => deleteResource(resource.id)}
                                                className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <Trash2 size={16} />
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
