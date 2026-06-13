import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useGetMe, User } from "@workspace/api-client-react";
import { useLocation } from "wouter";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (accessToken: string, refreshToken: string, user: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [, setLocation] = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  const { data: meData, isLoading, isError, error } = useGetMe({
    query: {
      enabled: !!localStorage.getItem("nexus_access_token"),
      retry: false,
    },
  });

  useEffect(() => {
    if (meData) {
      setUser(meData);
      setIsAuthenticated(true);
      setIsAdmin(meData.role === "admin");
    } else if (isError) {
      // If we get an error fetching me (e.g. 401), we should clear tokens
      localStorage.removeItem("nexus_access_token");
      localStorage.removeItem("nexus_refresh_token");
      setUser(null);
      setIsAuthenticated(false);
      setIsAdmin(false);
    }
  }, [meData, isError]);

  const login = (accessToken: string, refreshToken: string, user: User) => {
    localStorage.setItem("nexus_access_token", accessToken);
    localStorage.setItem("nexus_refresh_token", refreshToken);
    setUser(user);
    setIsAuthenticated(true);
    setIsAdmin(user.role === "admin");
    
    // Redirect based on role
    if (user.role === "admin") {
      setLocation("/admin/dashboard");
    } else {
      setLocation("/dashboard");
    }
  };

  const logout = () => {
    localStorage.removeItem("nexus_access_token");
    localStorage.removeItem("nexus_refresh_token");
    setUser(null);
    setIsAuthenticated(false);
    setIsAdmin(false);
    setLocation("/login");
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, isAuthenticated, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
