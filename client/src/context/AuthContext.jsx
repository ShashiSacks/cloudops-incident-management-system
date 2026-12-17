
import { createContext, useContext, useEffect, useState } from "react";
import {
  loginUser,
  registerUser,
  logoutUser,
  getCurrentUser,
} from "../api/auth";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await getCurrentUser();
        setUser(response.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (credentials, expectedRole) => {
    const response = await loginUser(credentials);
    const actualRole = response.user?.role;

    if (expectedRole && actualRole !== expectedRole) {
      try {
        await logoutUser();
      } catch {
        // Ignore logout cleanup failure
      }

      const roleLabels = {
        viewer: "Employee",
        engineer: "Engineer",
        admin: "Admin",
      };

      const actualLabel = roleLabels[actualRole] || actualRole;
      const expectedLabel = roleLabels[expectedRole] || expectedRole;

      throw new Error(
        `This account has ${actualLabel} access, not ${expectedLabel} access. Please select the ${actualLabel} login option.`
      );
    }

    setUser(response.user);
    return response;
  };

  const register = async (userData) => {
    const response = await registerUser(userData);
    setUser(response.user);
    return response;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
