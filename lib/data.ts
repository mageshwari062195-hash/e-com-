// Simple in-memory data store with localStorage persistence
// This provides mock data for the prototype

export interface Task {
    id: string
    title: string
    subject: string
    description: string
    deadline: string
    priority: 'low' | 'medium' | 'high' | 'urgent'
    status: 'pending' | 'in_progress' | 'completed'
    createdBy: string
    createdAt: string
}

export interface Note {
    id: string
    title: string
    subject: string
    content: string
    tags: string[]
    isFavorite: boolean
    createdBy: string
    createdAt: string
    updatedAt: string
}

export interface Resource {
    id: string
    title: string
    subject: string
    type: 'pdf' | 'url' | 'video' | 'document'
    url: string
    description: string
    uploadedBy: string
    tags: string[]
    createdAt: string
}

export interface Quiz {
    id: string
    title: string
    subject: string
    questions: {
        questionText: string
        options: string[]
        correctAnswer: number
    }[]
    createdBy: string
    timeLimit: number
    isPublic: boolean
    createdAt: string
}

export interface QuizAttempt {
    id: string
    quizId: string
    userId: string
    answers: number[]
    score: number
    timeTaken: number
    attemptedAt: string
}

// Initial mock data
export const INITIAL_TASKS: Task[] = [
    {
        id: '1',
        title: 'Complete Math Assignment',
        subject: 'Mathematics',
        description: 'Solve problems from Chapter 5',
        deadline: '2026-02-15',
        priority: 'high',
        status: 'pending',
        createdBy: 'student123@gmail.com',
        createdAt: '2026-02-09'
    },
    {
        id: '2',
        title: 'Physics Lab Report',
        subject: 'Physics',
        description: 'Write lab report for pendulum experiment',
        deadline: '2026-02-12',
        priority: 'urgent',
        status: 'in_progress',
        createdBy: 'student123@gmail.com',
        createdAt: '2026-02-08'
    },
    {
        id: '3',
        title: 'History Essay',
        subject: 'History',
        description: 'Essay on World War II causes',
        deadline: '2026-02-20',
        priority: 'medium',
        status: 'completed',
        createdBy: 'student123@gmail.com',
        createdAt: '2026-02-05'
    }
]

export const INITIAL_NOTES: Note[] = [
    {
        id: '1',
        title: 'Calculus Formulas',
        subject: 'Mathematics',
        content: '# Derivatives\\n- Power Rule: d/dx(x^n) = nx^(n-1)\\n- Chain Rule: d/dx(f(g(x))) = f\'(g(x)) * g\'(x)',
        tags: ['calculus', 'formulas', 'derivatives'],
        isFavorite: true,
        createdBy: 'student123@gmail.com',
        createdAt: '2026-02-01',
        updatedAt: '2026-02-08'
    },
    {
        id: '2',
        title: 'Physics Constants',
        subject: 'Physics',
        content: '# Physical Constants\\n- Speed of Light: c = 3 × 10^8 m/s\\n- Gravitational Constant: G = 6.67 × 10^-11',
        tags: ['physics', 'constants'],
        isFavorite: false,
        createdBy: 'student123@gmail.com',
        createdAt: '2026-02-03',
        updatedAt: '2026-02-03'
    }
]

export const INITIAL_RESOURCES: Resource[] = [
    {
        id: '1',
        title: 'Introduction to Machine Learning',
        subject: 'Computer Science',
        type: 'pdf',
        url: '/resources/ml-intro.pdf',
        description: 'Comprehensive guide to ML fundamentals',
        uploadedBy: 'teacher123@gmail.com',
        tags: ['ML', 'AI', 'beginner'],
        createdAt: '2026-02-01'
    },
    {
        id: '2',
        title: 'Linear Algebra Video Series',
        subject: 'Mathematics',
        type: 'video',
        url: 'https://youtube.com/playlist?list=example',
        description: 'Complete linear algebra course videos',
        uploadedBy: 'teacher123@gmail.com',
        tags: ['linear algebra', 'video'],
        createdAt: '2026-02-05'
    },
    {
        id: '3',
        title: 'Physics Simulation Lab',
        subject: 'Physics',
        type: 'url',
        url: 'https://phet.colorado.edu',
        description: 'Interactive physics simulations',
        uploadedBy: 'teacher123@gmail.com',
        tags: ['simulation', 'interactive'],
        createdAt: '2026-02-07'
    }
]

export const INITIAL_QUIZZES: Quiz[] = [
    {
        id: '1',
        title: 'Calculus Basics Quiz',
        subject: 'Mathematics',
        questions: [
            {
                questionText: 'What is the derivative of x²?',
                options: ['x', '2x', '2', 'x²'],
                correctAnswer: 1
            },
            {
                questionText: 'What is the integral of 2x?',
                options: ['x', 'x²', '2x²', 'x² + C'],
                correctAnswer: 3
            },
            {
                questionText: 'The derivative of a constant is:',
                options: ['1', '0', 'The constant itself', 'Undefined'],
                correctAnswer: 1
            }
        ],
        createdBy: 'teacher123@gmail.com',
        timeLimit: 10,
        isPublic: true,
        createdAt: '2026-02-01'
    },
    {
        id: '2',
        title: 'Physics Fundamentals',
        subject: 'Physics',
        questions: [
            {
                questionText: 'What is Newton\'s second law?',
                options: ['F = ma', 'E = mc²', 'F = mv', 'a = v/t'],
                correctAnswer: 0
            },
            {
                questionText: 'Unit of force is:',
                options: ['Joule', 'Newton', 'Watt', 'Pascal'],
                correctAnswer: 1
            }
        ],
        createdBy: 'teacher123@gmail.com',
        timeLimit: 5,
        isPublic: true,
        createdAt: '2026-02-05'
    }
]
