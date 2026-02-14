'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Play, Trophy, Clock, CheckCircle, X, ChevronRight, ArrowLeft } from 'lucide-react'
import { cn } from '@/utils/cn'
import { INITIAL_QUIZZES, Quiz, QuizAttempt } from '@/lib/data'
import { createClient } from '@/utils/supabase/client'

export default function QuizzesPage() {
    const [quizzes, setQuizzes] = useState<Quiz[]>(INITIAL_QUIZZES)
    const [attempts, setAttempts] = useState<QuizAttempt[]>([])
    const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null)
    const [currentQuestion, setCurrentQuestion] = useState(0)
    const [selectedAnswers, setSelectedAnswers] = useState<number[]>([])
    const [showResults, setShowResults] = useState(false)
    const [userRole, setUserRole] = useState<string>('student')
    const [showForm, setShowForm] = useState(false)
    const [supabase] = useState(() => createClient())

    // Quiz creation state
    const [newQuiz, setNewQuiz] = useState({
        title: '',
        subject: '',
        timeLimit: 10,
        questions: [{ questionText: '', options: ['', '', '', ''], correctAnswer: 0 }]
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

    const startQuiz = (quiz: Quiz) => {
        setActiveQuiz(quiz)
        setCurrentQuestion(0)
        setSelectedAnswers([])
        setShowResults(false)
    }

    const selectAnswer = (answerIndex: number) => {
        const newAnswers = [...selectedAnswers]
        newAnswers[currentQuestion] = answerIndex
        setSelectedAnswers(newAnswers)
    }

    const nextQuestion = () => {
        if (currentQuestion < (activeQuiz?.questions.length || 0) - 1) {
            setCurrentQuestion(currentQuestion + 1)
        }
    }

    const prevQuestion = () => {
        if (currentQuestion > 0) {
            setCurrentQuestion(currentQuestion - 1)
        }
    }

    const submitQuiz = () => {
        if (!activeQuiz) return

        let correct = 0
        activeQuiz.questions.forEach((q, i) => {
            if (selectedAnswers[i] === q.correctAnswer) correct++
        })

        const score = Math.round((correct / activeQuiz.questions.length) * 100)

        const attempt: QuizAttempt = {
            id: Date.now().toString(),
            quizId: activeQuiz.id,
            userId: 'student123@gmail.com',
            answers: selectedAnswers,
            score,
            timeTaken: 0,
            attemptedAt: new Date().toISOString()
        }

        setAttempts([...attempts, attempt])
        setShowResults(true)
    }

    const addQuestion = () => {
        setNewQuiz({
            ...newQuiz,
            questions: [...newQuiz.questions, { questionText: '', options: ['', '', '', ''], correctAnswer: 0 }]
        })
    }

    const updateQuestion = (index: number, field: string, value: any) => {
        const updated = [...newQuiz.questions]
        if (field === 'questionText') {
            updated[index].questionText = value
        } else if (field === 'correctAnswer') {
            updated[index].correctAnswer = value
        } else if (field.startsWith('option')) {
            const optionIndex = parseInt(field.replace('option', ''))
            updated[index].options[optionIndex] = value
        }
        setNewQuiz({ ...newQuiz, questions: updated })
    }

    const createQuiz = () => {
        if (!newQuiz.title || newQuiz.questions.some(q => !q.questionText)) return

        const quiz: Quiz = {
            id: Date.now().toString(),
            title: newQuiz.title,
            subject: newQuiz.subject,
            questions: newQuiz.questions,
            createdBy: 'teacher123@gmail.com',
            timeLimit: newQuiz.timeLimit,
            isPublic: true,
            createdAt: new Date().toISOString().split('T')[0]
        }

        setQuizzes([quiz, ...quizzes])
        setNewQuiz({ title: '', subject: '', timeLimit: 10, questions: [{ questionText: '', options: ['', '', '', ''], correctAnswer: 0 }] })
        setShowForm(false)
    }

    // Quiz Taking View
    if (activeQuiz && !showResults) {
        const question = activeQuiz.questions[currentQuestion]

        return (
            <div className="max-w-2xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <Button variant="ghost" onClick={() => setActiveQuiz(null)}>
                        <ArrowLeft size={18} className="mr-2" /> Exit Quiz
                    </Button>
                    <span className="text-sm text-slate-500">
                        Question {currentQuestion + 1} of {activeQuiz.questions.length}
                    </span>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-xl">{activeQuiz.title}</CardTitle>
                        <div className="w-full bg-slate-200 rounded-full h-2 mt-4">
                            <div
                                className="bg-primary h-2 rounded-full transition-all"
                                style={{ width: `${((currentQuestion + 1) / activeQuiz.questions.length) * 100}%` }}
                            />
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <h3 className="text-lg font-medium text-slate-800">{question.questionText}</h3>

                        <div className="space-y-3">
                            {question.options.map((option, index) => (
                                <button
                                    key={index}
                                    onClick={() => selectAnswer(index)}
                                    className={cn(
                                        "w-full p-4 text-left rounded-lg border-2 transition-all",
                                        selectedAnswers[currentQuestion] === index
                                            ? "border-primary bg-primary/5"
                                            : "border-slate-200 hover:border-slate-300"
                                    )}
                                >
                                    <span className={cn(
                                        "inline-flex items-center justify-center w-6 h-6 rounded-full mr-3 text-sm font-medium",
                                        selectedAnswers[currentQuestion] === index
                                            ? "bg-primary text-white"
                                            : "bg-slate-100 text-slate-600"
                                    )}>
                                        {String.fromCharCode(65 + index)}
                                    </span>
                                    {option}
                                </button>
                            ))}
                        </div>

                        <div className="flex justify-between pt-4">
                            <Button variant="outline" onClick={prevQuestion} disabled={currentQuestion === 0}>
                                Previous
                            </Button>
                            {currentQuestion === activeQuiz.questions.length - 1 ? (
                                <Button onClick={submitQuiz} disabled={selectedAnswers.length !== activeQuiz.questions.length}>
                                    Submit Quiz
                                </Button>
                            ) : (
                                <Button onClick={nextQuestion}>
                                    Next <ChevronRight size={18} className="ml-1" />
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    }

    // Results View
    if (activeQuiz && showResults) {
        const attempt = attempts[attempts.length - 1]
        const passed = attempt.score >= 70

        return (
            <div className="max-w-2xl mx-auto space-y-6">
                <Card className={cn("text-center", passed ? "bg-green-50" : "bg-red-50")}>
                    <CardContent className="py-12">
                        <div className={cn(
                            "w-20 h-20 rounded-full mx-auto flex items-center justify-center mb-4",
                            passed ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                        )}>
                            {passed ? <Trophy size={40} /> : <X size={40} />}
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-2">
                            {passed ? 'Congratulations!' : 'Keep Practicing!'}
                        </h2>
                        <p className="text-slate-600 mb-4">You scored</p>
                        <div className="text-5xl font-bold text-primary mb-6">{attempt.score}%</div>

                        <div className="flex justify-center gap-4">
                            <Button variant="outline" onClick={() => setActiveQuiz(null)}>
                                Back to Quizzes
                            </Button>
                            <Button onClick={() => startQuiz(activeQuiz)}>
                                Try Again
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Review Answers</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {activeQuiz.questions.map((q, i) => {
                            const isCorrect = selectedAnswers[i] === q.correctAnswer
                            return (
                                <div key={i} className={cn(
                                    "p-4 rounded-lg border",
                                    isCorrect ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"
                                )}>
                                    <div className="flex items-start gap-2">
                                        {isCorrect ? (
                                            <CheckCircle className="text-green-500 mt-1" size={18} />
                                        ) : (
                                            <X className="text-red-500 mt-1" size={18} />
                                        )}
                                        <div>
                                            <p className="font-medium text-slate-800">{q.questionText}</p>
                                            <p className="text-sm text-slate-600 mt-1">
                                                Your answer: {q.options[selectedAnswers[i]] || 'Not answered'}
                                            </p>
                                            {!isCorrect && (
                                                <p className="text-sm text-green-600 mt-1">
                                                    Correct: {q.options[q.correctAnswer]}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </CardContent>
                </Card>
            </div>
        )
    }

    // Quiz List View
    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Quiz & Exam Practice</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        {userRole === 'teacher' ? 'Create and manage quizzes' : 'Test your knowledge'}
                    </p>
                </div>
                {userRole === 'teacher' && (
                    <Button onClick={() => setShowForm(!showForm)} className="bg-primary hover:bg-blue-700">
                        <Plus size={18} className="mr-2" /> Create Quiz
                    </Button>
                )}
            </div>

            {/* Create Quiz Form (Teacher Only) */}
            {showForm && userRole === 'teacher' && (
                <Card className="border-primary/20 bg-blue-50/50">
                    <CardHeader>
                        <CardTitle className="text-lg">Create New Quiz</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label>Quiz Title *</Label>
                                <Input
                                    placeholder="Quiz title"
                                    value={newQuiz.title}
                                    onChange={e => setNewQuiz({ ...newQuiz, title: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Subject</Label>
                                <Input
                                    placeholder="e.g. Mathematics"
                                    value={newQuiz.subject}
                                    onChange={e => setNewQuiz({ ...newQuiz, subject: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Time Limit (minutes)</Label>
                                <Input
                                    type="number"
                                    value={newQuiz.timeLimit}
                                    onChange={e => setNewQuiz({ ...newQuiz, timeLimit: parseInt(e.target.value) })}
                                />
                            </div>
                        </div>

                        {newQuiz.questions.map((q, qIndex) => (
                            <div key={qIndex} className="p-4 bg-white rounded-lg border space-y-4">
                                <div className="flex items-center justify-between">
                                    <Label className="text-primary">Question {qIndex + 1}</Label>
                                </div>
                                <Input
                                    placeholder="Enter question text"
                                    value={q.questionText}
                                    onChange={e => updateQuestion(qIndex, 'questionText', e.target.value)}
                                />
                                <div className="grid grid-cols-2 gap-2">
                                    {q.options.map((opt, oIndex) => (
                                        <div key={oIndex} className="flex gap-2">
                                            <input
                                                type="radio"
                                                name={`correct-${qIndex}`}
                                                checked={q.correctAnswer === oIndex}
                                                onChange={() => updateQuestion(qIndex, 'correctAnswer', oIndex)}
                                            />
                                            <Input
                                                placeholder={`Option ${String.fromCharCode(65 + oIndex)}`}
                                                value={opt}
                                                onChange={e => updateQuestion(qIndex, `option${oIndex}`, e.target.value)}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}

                        <Button variant="outline" onClick={addQuestion} className="w-full">
                            <Plus size={16} className="mr-2" /> Add Question
                        </Button>

                        <div className="flex gap-2">
                            <Button onClick={createQuiz}>Create Quiz</Button>
                            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* My Attempts Summary */}
            {userRole === 'student' && attempts.length > 0 && (
                <Card className="bg-gradient-to-r from-primary/5 to-blue-50">
                    <CardContent className="py-4">
                        <div className="flex items-center gap-4">
                            <Trophy className="text-primary" size={24} />
                            <div>
                                <p className="font-medium text-slate-800">Your Progress</p>
                                <p className="text-sm text-slate-500">
                                    {attempts.length} quiz{attempts.length > 1 ? 'zes' : ''} attempted •
                                    Average Score: {Math.round(attempts.reduce((a, b) => a + b.score, 0) / attempts.length)}%
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Quiz Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {quizzes.map(quiz => {
                    const myAttempts = attempts.filter(a => a.quizId === quiz.id)
                    const bestScore = myAttempts.length > 0 ? Math.max(...myAttempts.map(a => a.score)) : null

                    return (
                        <Card key={quiz.id} className="hover:shadow-lg transition-all">
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <h3 className="font-semibold text-slate-800">{quiz.title}</h3>
                                        <p className="text-sm text-primary font-medium">{quiz.subject}</p>
                                    </div>
                                    {bestScore !== null && (
                                        <span className={cn(
                                            "px-2 py-1 rounded text-xs font-bold",
                                            bestScore >= 70 ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                                        )}>
                                            Best: {bestScore}%
                                        </span>
                                    )}
                                </div>

                                <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
                                    <span className="flex items-center gap-1">
                                        <Clock size={14} /> {quiz.timeLimit} min
                                    </span>
                                    <span>{quiz.questions.length} questions</span>
                                </div>

                                <Button
                                    className="w-full"
                                    onClick={() => startQuiz(quiz)}
                                >
                                    <Play size={16} className="mr-2" />
                                    {myAttempts.length > 0 ? 'Retry Quiz' : 'Start Quiz'}
                                </Button>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
        </div>
    )
}
