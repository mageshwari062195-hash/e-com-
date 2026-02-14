
const { createClient } = require('@supabase/supabase-js');

// Hardcoded for robustness
const supabaseUrl = "https://tohdikybrtkvpftuvopg.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRvaGRpa3licnRrdnBmdHV2b3BnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2MTI5MDUsImV4cCI6MjA4NjE4ODkwNX0.wwyecbOuB9wjRseWEfGsYP8sqv47hYwTpOrs3NPiGHE";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function createTestUsers() {
    console.log("------------------------------------------");

    // Create Student Account
    console.log("Creating new student account (alex.student@gmail.com)...");
    const { data: student, error: sError } = await supabase.auth.signUp({
        email: 'alex.student@gmail.com',
        password: 'password123',
        options: {
            data: {
                full_name: 'Alex Morgan',
                role: 'student',
                avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=student2'
            }
        }
    });

    if (sError) {
        console.error("Student Error:", sError.message, sError);
    } else {
        console.log("Student Created:", student.user?.email, "ID:", student.user?.id);
    }

    console.log("------------------------------------------");

    // Create Teacher Account
    console.log("Creating new teacher account (sarah.teacher@gmail.com)...");
    const { data: teacher, error: tError } = await supabase.auth.signUp({
        email: 'sarah.teacher@gmail.com',
        password: 'password123',
        options: {
            data: {
                full_name: 'Prof. Sarah Jenkins',
                role: 'teacher',
                avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=teacher2'
            }
        }
    });

    if (tError) {
        console.error("Teacher Error:", tError.message, tError);
    } else {
        console.log("Teacher Created:", teacher.user?.email, "ID:", teacher.user?.id);
    }
}

createTestUsers().catch(console.error);
