import { createContext, useContext, useState } from "react";
import { login as apiLogin, signup as apiSignup } from "./api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Restore the user from localStorage so a refresh keeps you logged in.
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });

  // Saves the token + user after a successful login or signup.
  const store = (data) => {
    localStorage.setItem("token", data.access_token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
  };

  const login = async (creds) => store(await apiLogin(creds));
  const signup = async (creds) => store(await apiSignup(creds));

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
