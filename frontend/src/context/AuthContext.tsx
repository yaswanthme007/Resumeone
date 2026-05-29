'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '@/lib/api';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  name: string;
  email: string;
  college?: string;
  graduationYear?: string;
  targetRole?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: any) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  updateProfile: (profile: any) => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchUser() {
      const token = localStorage.getItem('resumeone_token');
      if (token) {
        try {
          const res = await authApi.getProfile();
          setUser(res.data);
        } catch (error) {
          console.error('Failed to load profile, clearing token', error);
          localStorage.removeItem('resumeone_token');
          setUser(null);
        }
      }
      setLoading(false);
    }
    fetchUser();
  }, []);

  const login = async (credentials: any) => {
    setLoading(true);
    try {
      const res = await authApi.login(credentials);
      localStorage.setItem('resumeone_token', res.data.token);
      setUser(res.data.user);
      router.push('/dashboard');
    } catch (error) {
      setLoading(false);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: any) => {
    setLoading(true);
    try {
      const res = await authApi.register(data);
      localStorage.setItem('resumeone_token', res.data.token);
      setUser(res.data.user);
      router.push('/dashboard');
    } catch (error) {
      setLoading(false);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('resumeone_token');
    setUser(null);
    router.push('/login');
  };

  const updateProfile = async (profileData: any) => {
    try {
      const res = await authApi.updateProfile(profileData);
      setUser(res.data);
    } catch (error) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        isAuthenticated: !!user,
      }}
    >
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
