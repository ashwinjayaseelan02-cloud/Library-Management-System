import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthContextType, User } from '../types';
import { 
  initializeStorage, 
  getUserByEmail, 
  createUser, 
  getCurrentUser, 
  setCurrentUser 
} from '../utils/storage';
import { toast } from 'sonner';

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize storage and check for current user
    initializeStorage();
    const currentUser = getCurrentUser();
    setUser(currentUser);
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      const foundUser = getUserByEmail(email);
      
      if (!foundUser) {
        throw new Error('User not found. Please register first.');
      }

      // In a real app, we'd verify password here
      // For demo purposes, we accept any password
      setUser(foundUser);
      setCurrentUser(foundUser);
      toast.success('Login successful!');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Login failed');
      throw error;
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: 'admin' | 'user'
  ): Promise<void> => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));

      const existingUser = getUserByEmail(email);
      
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      const newUser = createUser(name, email, role);
      setUser(newUser);
      setCurrentUser(newUser);
      toast.success('Registration successful!');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Registration failed');
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setCurrentUser(null);
    toast.success('Logged out successfully');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};
