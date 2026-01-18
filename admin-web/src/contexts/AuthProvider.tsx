import type { Session, User } from '@supabase/supabase-js';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';


type AuthContextType = {
    session: Session | null;
    user: User | null;
    loading: boolean;
    isAdmin: boolean;
    signIn: () => void;
    signOut: () => void;
};

const AuthContext = createContext<AuthContextType>({
    session: null,
    user: null,
    loading: true,
    isAdmin: false,
    signIn: () => { },
    signOut: () => { },
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [session, setSession] = useState<Session | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        console.log('AuthProvider: Initializing...');
        supabase.auth.getSession().then(({ data: { session } }) => {
            console.log('AuthProvider: Session received:', !!session);
            setSession(session);
            checkAdmin(session?.user);
        }).catch(err => {
            console.error('AuthProvider: getSession error:', err);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            console.log('AuthProvider: Auth state changed:', _event, !!session);
            setSession(session);
            checkAdmin(session?.user);
        });

        return () => subscription.unsubscribe();
    }, []);


    const checkAdmin = async (user: User | undefined) => {
        if (!user) {
            setIsAdmin(false);
            setLoading(false);
            return;
        }

        const { data, error } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single();

        if (error) {
            console.error('AuthProvider: error checking admin status:', error);
            setIsAdmin(false);
        } else if (data && (data as any).role === 'admin') {
            setIsAdmin(true);
        } else {
            setIsAdmin(false);
        }

        setLoading(false);
    };

    const signIn = async () => {
        // For simplicity in this demo, we'll use OAuth or just redirect to a login page.
        // But since we don't have a UI for login yet, let's assume we use the same login logic as the app or a simple email login.
        // For the admin dashboard, we might want to use a magic link or email/password.
        // Let's just provide a function to trigger sign in via Supabase UI or similar if needed, 
        // but typically the Login page handles the actual call.
    };

    const signOut = () => supabase.auth.signOut();

    return (
        <AuthContext.Provider value={{ session, user: session?.user ?? null, loading, isAdmin, signIn, signOut }}>
            {children}
        </AuthContext.Provider>
    );
};
