// REQUIREMENT: Part A — useContext and custom hook share the logged-in user and JWT.
 // REQUIREMENT: Part A — useState and useEffect keep the login state after page refresh.
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../services/api";

const AuthContext = createContext(null);
const SESSION_KEY = "ul_session";
const TOKEN_KEY = "ul_token";
const USER_KEY = "ul_current_user";

// Keep the old session keys too because the original website header reads them.
function saveLogin(data) {
  const { token, user } = data;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.setItem(SESSION_KEY, JSON.stringify(user.email));

  const users = JSON.parse(localStorage.getItem("ul_users") || "{}");
  users[user.email] = { name: user.name, role: user.role };
  localStorage.setItem("ul_users", JSON.stringify(users));

  window.dispatchEvent(new Event("uniloop-auth-change"));
  return user;
}

function readUser() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    return token && user ? user : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
    setToken("");
    window.dispatchEvent(new Event("uniloop-auth-change"));
    window.location.hash = "#/home";
    window.location.reload();
  }, []);

  useEffect(() => {
    const refresh = () => {
      setUser(readUser());
      setToken(localStorage.getItem(TOKEN_KEY) || "");
    };

    window.addEventListener("uniloop-auth-change", refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("uniloop-logout-request", logout);

    return () => {
      window.removeEventListener("uniloop-auth-change", refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("uniloop-logout-request", logout);
    };
  }, [logout]);

  // REQUIREMENT: Section C — Register through Express; the server hashes the password with bcrypt.
  async function register(details) {
    const response = await api.post("/auth/register", details);
    const newUser = saveLogin(response.data);
    setToken(response.data.token);
    setUser(newUser);
  }

  // REQUIREMENT: Section C — Login receives a real JWT and the user's database role.
  async function login(details) {
    const response = await api.post("/auth/login", details);
    const loggedInUser = saveLogin(response.data);
    setToken(response.data.token);
    setUser(loggedInUser);
  }

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
