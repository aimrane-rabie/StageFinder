import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../api/auth.js";
import { tokenStorage } from "../api/client.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => tokenStorage.get());
  const [loading, setLoading] = useState(Boolean(tokenStorage.get()));

  useEffect(() => {
    const storedToken = tokenStorage.get();

    if (!storedToken) {
      setLoading(false);
      return;
    }

    let active = true;

    authApi
      .me()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
        }
      })
      .catch(() => {
        if (active) {
          tokenStorage.clear();
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setToken(null);
    };

    window.addEventListener("stagefinder:unauthorized", handleUnauthorized);

    return () => {
      window.removeEventListener("stagefinder:unauthorized", handleUnauthorized);
    };
  }, []);

  const applySession = useCallback((session) => {
    tokenStorage.set(session.token);
    setToken(session.token);
    setUser(session.user);
    return session.user;
  }, []);

  const login = useCallback(
    async (credentials) => {
      const session = await authApi.login(credentials);
      return applySession(session);
    },
    [applySession],
  );

  const register = useCallback(
    async (payload) => {
      const session = await authApi.register(payload);
      return applySession(session);
    },
    [applySession],
  );

  const logout = useCallback(() => {
    tokenStorage.clear();
    setToken(null);
    setUser(null);
  }, []);

  const replaceToken = useCallback((nextToken) => {
    tokenStorage.set(nextToken);
    setToken(nextToken);
  }, []);

  const updateUser = useCallback((nextUser) => {
    setUser((current) => ({ ...current, ...nextUser }));
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      login,
      register,
      logout,
      replaceToken,
      updateUser,
    }),
    [user, token, loading, login, register, logout, replaceToken, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
};
