/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/

import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react'
import { type User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { ensureAccountProfile } from '../services/accountProfileService'

interface AuthContextValue {
    user: User | null,
    userId: string | null,
    loading: boolean,
    signOut: () => Promise<void>,
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;

        supabase.auth.getSession().then(({ data, error }) => {
            if (!mounted) return;
            if (error) {
                console.error('Error getting session: ', error.message);
            }
            setUser(data.session?.user ?? null);
            setLoading(false);
        })

        const {
            data : { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!mounted) return;
            setUser(session?.user ?? null);
            setLoading(false);
        })

        return () => {
            mounted = false;
            subscription.unsubscribe();
        }
    }, [])

    useEffect(() => {
        if (!user) return

        void ensureAccountProfile(user).catch((error: unknown) => {
            console.error(
                'Error restoring account profile:',
                error instanceof Error ? error.message : error,
            )
        })
    }, [user])

    async function signOut() {
        await supabase.auth.signOut();
    }
    
    return(
        <AuthContext.Provider value={{ user, userId: user?.id ?? null, loading, signOut }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used with an AuthProvider');
    }
    return context;
}