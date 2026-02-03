'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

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
            const response = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email,
                    password,
                    name,
                    role,
                    companyName,
                    pending: role === 'company' // Company accounts need approval
                }),
            });

            const data = await response.json();

            if (response.ok) {
                return {
                    success: true,
                    message: role === 'company'
                        ? 'Account request sent for approval! We will notify you once approved.'
                        : 'Account created successfully! Please sign in.'
                };
            } else {
                return { success: false, message: data.error || 'Signup failed' };
            }
        } catch (error) {
            return { success: false, message: 'Network error. Please try again.' };
        }
    };

    const login = async (email: string, password: string, role: 'admin' | 'company'): Promise<boolean> => {
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password, role }),
            });

            const data = await response.json();

            if (response.ok) {
                const userData: User = {
                    id: data.id,
                    email: data.email,
                    name: data.name,
                    role: data.role,
                    companyName: data.companyName,
                    status: data.status
                };

                setUser(userData);
                localStorage.setItem('airflow_user', JSON.stringify(userData));

                // Redirect based on role
                if (role === 'admin') {
                    router.push('/admin/dashboard');
                } else {
                    router.push('/company/dashboard');
                }

                return true;
            }

            return false;
        } catch (error) {
            // Fallback to mock authentication if API fails
            const mockUsers = {
                admin: { email: 'admin@airflow.co.zw', password: 'admin123', name: 'Admin User' },
                company: { email: 'user@airflow.com', password: 'user123', name: 'Company User' }
            };

            const mockUser = mockUsers[role];

            if (email === mockUser.email && password === mockUser.password) {
                const userData: User = {
                    id: role === 'admin' ? 999 : 888, // Mock IDs
                    email: mockUser.email,
                    name: mockUser.name,
                    role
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
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('airflow_user');
        router.push('/');
    };

    const resetPassword = async (email: string, role: string, newPassword?: string): Promise<{ success: boolean; message: string }> => {
        try {
            const response = await fetch('/api/auth/reset-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, role, newPassword }),
            });

            const data = await response.json();
            return {
                success: response.ok,
                message: data.message || data.error || (response.ok ? 'Operation successful.' : 'Operation failed.')
            };
        } catch (error) {
            return { success: false, message: 'Network error. Please try again.' };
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
