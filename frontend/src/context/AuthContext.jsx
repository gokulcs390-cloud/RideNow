import {
  createContext,
  useContext,
  useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Restore login state after page refresh
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(localStorage.getItem("access"))
  );

  // Login function
  const login = (access, refresh) => {
    localStorage.setItem("access", access);
    localStorage.setItem("refresh", refresh);

    setIsLoggedIn(true);
  };

  // Logout function
  const logout = async () => {
    const refreshToken = localStorage.getItem("refresh");

    try {
      if (refreshToken) {
        await api.post("/api/accounts/logout/", {
          refresh: refreshToken
        });
      }
    } catch (error) {
      console.error("Logout API Error:", error);
    } finally {
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");

      setIsLoggedIn(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook
export function useAuth() {
  return useContext(AuthContext);
}