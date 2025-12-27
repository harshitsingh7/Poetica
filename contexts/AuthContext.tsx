
import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserRole = 'reader' | 'writer';

interface User {
  email: string;
  penName: string;
  role: UserRole;
  profilePic?: string;
  isSubscribed: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, penName: string, role: UserRole, profilePic?: string) => Promise<void>;
  logout: () => void;
  updateSubscription: (status: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const savedSession = localStorage.getItem('poetica_session');
    if (savedSession) {
      setUser(JSON.parse(savedSession));
    }
  }, []);

  const signup = async (email: string, password: string, penName: string, role: UserRole, profilePic?: string) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const users = JSON.parse(localStorage.getItem('poetica_users') || '[]');
    const normalizedEmail = email.toLowerCase().trim();

    if (users.find((u: any) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error("This email is already recorded in the archives.");
    }

    // New users start as unsubscribed, but this will be persisted permanently once they enter the code
    const newUser = { email: normalizedEmail, password, penName, role, profilePic, isSubscribed: false };
    localStorage.setItem('poetica_users', JSON.stringify([...users, newUser]));
    
    const sessionUser = { email: normalizedEmail, penName, role, profilePic, isSubscribed: false };
    setUser(sessionUser);
    localStorage.setItem('poetica_session', JSON.stringify(sessionUser));
  };

  const login = async (email: string, password: string) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const normalizedEmail = email.toLowerCase().trim();
    const users = JSON.parse(localStorage.getItem('poetica_users') || '[]');
    const foundUser = users.find((u: any) => u.email.toLowerCase() === normalizedEmail && u.password === password);

    if (!foundUser) {
      throw new Error("The archives do not recognize this signature. Either your identity remains unrecorded, or the passphrase has been blurred by time.");
    }

    const sessionUser = { 
      email: foundUser.email, 
      penName: foundUser.penName, 
      role: foundUser.role,
      profilePic: foundUser.profilePic,
      isSubscribed: foundUser.isSubscribed || false
    };
    
    setUser(sessionUser);
    localStorage.setItem('poetica_session', JSON.stringify(sessionUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('poetica_session');
  };

  const updateSubscription = (status: boolean) => {
    if (user) {
      const normalizedEmail = user.email.toLowerCase();
      const updatedUser = { ...user, isSubscribed: status };
      
      // 1. Update active state
      setUser(updatedUser);
      
      // 2. Update session storage
      localStorage.setItem('poetica_session', JSON.stringify(updatedUser));
      
      // 3. Update permanent user registry
      const users = JSON.parse(localStorage.getItem('poetica_users') || '[]');
      const userIndex = users.findIndex((u: any) => u.email.toLowerCase() === normalizedEmail);
      if (userIndex !== -1) {
        users[userIndex].isSubscribed = status;
        localStorage.setItem('poetica_users', JSON.stringify(users));
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, signup, logout, updateSubscription }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
