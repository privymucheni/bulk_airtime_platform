'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { verifyUser, addUser, createPendingUser, findUser, updatePassword } from '@/actions/users';
import { Role } from '@prisma/client';

interface User {
    id: number;
    email: string;
    name: string;
    role: 'admin' | 'company';
    companyName?: string;
    status?: string;
}

interface AuthContextType {
    user: User | null;
    login: (email: string, password: string, role: 'admin' | 'company') => Promise<boolean>;
    signup: (email: string, password: string, name: string, role: 'admin' | 'company', companyName?: string) => Promise<{ success: boolean; message: string }>;
    logout: () => void;
    resetPassword: (email: string, role: string, newPassword?: string) => Promise<{ success: boolean; message: string }>;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const router = useRouter();

    // Load user from localStorage on mount
    useEffect(() => {
        const savedUser = localStorage.getItem('airflow_user');
        if (savedUser) {
            setUser(JSON.parse(savedUser));
        }
    }, []);

    const signup = async (email: string, password: string, name: string, role: 'admin' | 'company', companyName?: string): Promise<{ success: boolean; message: string }> => {
        try {
            const castRole = role as Role;
            if (role === 'company' && companyName) {
                await createPendingUser(email, password, name, companyName);
            } else {
                await addUser(email, password, name, castRole);
            }

            return {
                success: true,
                message: role === 'company'
                    ? 'Account request sent for approval! We will notify you once approved.'
                    : 'Account created successfully! Please sign in.'
            };
        } catch (error: any) {
            return { success: false, message: error.message || 'Signup failed' };
        }
    };

    const login = async (email: string, password: string, role: 'admin' | 'company'): Promise<boolean> => {
        try {
            const castRole = role as Role;
            const user = await verifyUser(email, password, castRole);

            if (user) {
                const userData: User = {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role as 'admin' | 'company',
                    companyName: user.companyName || undefined,
                    status: user.status
                };

                setUser(userData);
                localStorage.setItem('airflow_user', JSON.stringify(userData));

                if (role === 'admin') {
                    router.push('/admin/dashboard');
                } else {
                    router.push('/company/dashboard');
                }

                return true;
            }

            return false;
        } catch (error) {
            return false;
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('airflow_user');
        router.push('/');
    };

    const resetPassword = async (email: string, role: string, newPassword?: string): Promise<{ success: boolean; message: string }> => {
        try {
            const castRole = role as Role;
            const user = await findUser(email, castRole);
            if (!user) {
                return { success: false, message: 'No account found with this email' };
            }

            if (newPassword) {
                const success = await updatePassword(email, castRole, newPassword);
                return {
                    success,
                    message: success ? 'Password updated successfully! Redirecting...' : 'Failed to update password'
                };
            } else {
                return { success: true, message: 'Email verified. Enter new password.' };
            }
        } catch (error) {
            return { success: false, message: 'Operation failed.' };
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, resetPassword, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
