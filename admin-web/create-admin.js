// create-admin.js
// Run this with: node create-admin.js

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://aoevtduhytkozrqafmsz.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvZXZ0ZHVoeXRrb3pycWFmbXN6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ4MzI2NjUsImV4cCI6MjA4MDQwODY2NX0.Sctqw1DbYzwOS9Va4evyXeN6tvwHRNZujncG_VZrg2Q';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function createAdmin() {
    const email = 'admin1@admin.com';
    const password = '12345admin1';

    console.log('Creating admin user:', email);

    // 1. Sign up the user
    const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
    });

    if (authError) {
        console.error('Error creating user:', authError.message);
        return;
    }

    console.log('User created successfully!');
    console.log('User ID:', authData.user?.id);

    if (authData.user) {
        // 2. Create profile with admin role
        const { error: profileError } = await supabase
            .from('profiles')
            .upsert({
                id: authData.user.id,
                role: 'admin',
                full_name: 'Admin User',
            });

        if (profileError) {
            console.error('Error creating profile:', profileError.message);
            console.log('\n⚠️  The user was created but profile update failed.');
            console.log('Please go to Supabase Dashboard > Table Editor > profiles');
            console.log('And manually set the role to "admin" for user ID:', authData.user.id);
        } else {
            console.log('✅ Admin profile created successfully!');
        }
    }
}

createAdmin();
