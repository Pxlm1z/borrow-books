import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useSegments } from 'expo-router';

interface AuthContextType {
    signIn: (token: string, role: string) => void;
    signOut: () => void;
    user: string | null;
    role: string | null;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType>({
    signIn: () => { },
    signOut: () => { },
    user: null,
    role: null,
    isLoading: true,
});

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<string | null>(null);
    const [role, setRole] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const segments = useSegments();

    useEffect(() => {
        const loadStorageData = async () => {
            try {
                const token = await AsyncStorage.getItem('token');
                const storedRole = await AsyncStorage.getItem('role');
                if (token && storedRole) {
                    setUser('User'); // Ideally decode from token
                    setRole(storedRole);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        };
        loadStorageData();
    }, []);

    const signIn = async (token: string, role: string) => {
        await AsyncStorage.setItem('token', token);
        await AsyncStorage.setItem('role', role);
        setUser('User');
        setRole(role);
        router.replace(role === 'ADMIN' ? '/admin/dashboard' : '/(tabs)');
    };

    const signOut = async () => {
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('role');
        setUser(null);
        setRole(null);
        router.replace('/(auth)/login');
    };

    useEffect(() => {
        if (isLoading) return;

        const inAuthGroup = segments[0] === '(auth)';

        if (!user && !inAuthGroup) {
            router.replace('/(auth)/login');
        } else if (user && inAuthGroup) {
            router.replace(role === 'ADMIN' ? '/admin/dashboard' : '/(tabs)');
        }
    }, [user, segments, isLoading]);

    return (
        <AuthContext.Provider
            value={{
                signIn,
                signOut,
                user,
                role,
                isLoading,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
