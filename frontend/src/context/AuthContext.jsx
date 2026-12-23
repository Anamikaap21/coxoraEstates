import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as authService from "../services/authService";
import { setAccessToken, setAdminAccessToken } from "../services/api";

export const AuthContext = createContext(null);
export const AdminAuthContext = createContext(null);

/**
 * Validates internal return paths to prevent open-redirect vulnerabilities.
 */
export function sanitizeReturnUrl(url, fallback = "/") {
  if (typeof url !== "string") return fallback;
  const trimmed = url.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }
  if (/^\/?(https?:|javascript:|data:)/i.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}

const INITIAL_MODAL_STATE = {
  isOpen: false,
  mode: "login",
  returnTo: null,
  subtitle: "",
};

const isInitialAdminPath = () =>
  typeof window !== "undefined" &&
  window.location?.pathname?.startsWith("/admin");

export const AuthProvider = ({ children }) => {
  // Strictly isolated Customer state (public website + integrated /account/*)
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModal, setAuthModal] = useState(INITIAL_MODAL_STATE);
  const pendingCallbackRef = useRef(null);

  // Strictly isolated Administrator state (/admin/* only)
  const [adminUser, setAdminUser] = useState(null);
  const adminUserRef = useRef(null);
  adminUserRef.current = adminUser;
  const [adminLoading, setAdminLoading] = useState(() => isInitialAdminPath());
  const adminInitializedRef = useRef(false);
  const adminSessionPromiseRef = useRef(null);

  const loadCustomerSession = useCallback(async () => {
    try {
      const currentUser = await authService.getMe();
      setUser(currentUser && currentUser.role === "customer" ? currentUser : null);
    } catch {
      setUser(null);
      setAccessToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const ensureAdminSession = useCallback(async (force = false) => {
    if (adminInitializedRef.current && !force) {
      return adminUserRef.current;
    }
    if (adminSessionPromiseRef.current && !force) {
      return adminSessionPromiseRef.current;
    }
    if (typeof authService.getAdminMe !== "function") {
      adminInitializedRef.current = true;
      setAdminLoading(false);
      return null;
    }

    setAdminLoading(true);
    const req = authService
      .getAdminMe()
      .then((currentAdmin) => {
        const validAdmin =
          currentAdmin && ["admin", "super_admin"].includes(currentAdmin.role)
            ? currentAdmin
            : null;
        setAdminUser(validAdmin);
        return validAdmin;
      })
      .catch(() => {
        setAdminUser(null);
        setAdminAccessToken(null);
        return null;
      })
      .finally(() => {
        adminInitializedRef.current = true;
        adminSessionPromiseRef.current = null;
        setAdminLoading(false);
      });

    adminSessionPromiseRef.current = req;
    return req;
  }, []);

  useEffect(() => {
    loadCustomerSession();
    if (isInitialAdminPath()) {
      ensureAdminSession(true);
    }

    const handleCustomerExpired = () => {
      setUser(null);
      setAccessToken(null);
    };

    const handleAdminExpired = () => {
      setAdminUser(null);
      setAdminAccessToken(null);
    };

    window.addEventListener("coxora:session-expired", handleCustomerExpired);
    window.addEventListener("coxora:admin-session-expired", handleAdminExpired);
    return () => {
      window.removeEventListener("coxora:session-expired", handleCustomerExpired);
      window.removeEventListener(
        "coxora:admin-session-expired",
        handleAdminExpired
      );
    };
  }, [loadCustomerSession, ensureAdminSession]);

  const register = useCallback(async (payload) => {
    const data = await authService.register(payload);
    setUser(data.user);
    return data.user;
  }, []);

  const login = useCallback(async (payload) => {
    const data = await authService.login(payload);
    setUser(data.user);
    return data.user;
  }, []);

  const adminLogin = useCallback(async (payload) => {
    const data = await authService.adminLogin(payload);
    setAdminUser(data.user);
    adminInitializedRef.current = true;
    setAdminLoading(false);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setAccessToken(null);
      pendingCallbackRef.current = null;
      setAuthModal(INITIAL_MODAL_STATE);
      window.dispatchEvent(new CustomEvent("coxora:logged-out"));
    }
  }, []);

  const adminLogout = useCallback(async () => {
    try {
      if (typeof authService.adminLogout === "function") {
        await authService.adminLogout();
      }
    } finally {
      setAdminUser(null);
      setAdminAccessToken(null);
      adminInitializedRef.current = true;
      setAdminLoading(false);
      window.dispatchEvent(new CustomEvent("coxora:admin-logged-out"));
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const currentUser = await authService.getMe();
    setUser(currentUser && currentUser.role === "customer" ? currentUser : null);
    return currentUser;
  }, []);

  const refreshAdminUser = useCallback(async () => {
    const currentAdmin = await authService.getAdminMe();
    setAdminUser(currentAdmin);
    adminInitializedRef.current = true;
    return currentAdmin;
  }, []);

  const openAuthModal = useCallback(
    ({ mode = "login", returnTo = null, subtitle = "", onSuccess = null } = {}) => {
      pendingCallbackRef.current = typeof onSuccess === "function" ? onSuccess : null;
      setAuthModal({
        isOpen: true,
        mode: mode === "signup" ? "signup" : "login",
        returnTo: returnTo ? sanitizeReturnUrl(returnTo, "/") : null,
        subtitle: subtitle || "",
      });
    },
    []
  );

  const closeAuthModal = useCallback(() => {
    pendingCallbackRef.current = null;
    setAuthModal(INITIAL_MODAL_STATE);
  }, []);

  const switchAuthModalMode = useCallback((mode) => {
    setAuthModal((prev) => ({
      ...prev,
      mode: mode === "signup" ? "signup" : "login",
    }));
  }, []);

  const consumeAuthSuccess = useCallback(
    async (authedUser) => {
      const cb = pendingCallbackRef.current;
      pendingCallbackRef.current = null;
      const returnTo = authModal.returnTo;
      setAuthModal(INITIAL_MODAL_STATE);
      if (cb) {
        await cb(authedUser);
      }
      return returnTo;
    },
    [authModal.returnTo]
  );

  const customerValue = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: false,
      register,
      login,
      logout,
      refreshUser,
      setUser,
      authModal,
      openAuthModal,
      closeAuthModal,
      switchAuthModalMode,
      consumeAuthSuccess,
    }),
    [
      user,
      loading,
      register,
      login,
      logout,
      refreshUser,
      authModal,
      openAuthModal,
      closeAuthModal,
      switchAuthModalMode,
      consumeAuthSuccess,
    ]
  );

  const adminValue = useMemo(
    () => ({
      user: adminUser,
      loading: adminLoading,
      isAuthenticated: Boolean(
        adminUser && ["admin", "super_admin"].includes(adminUser.role)
      ),
      isAdmin: Boolean(
        adminUser && ["admin", "super_admin"].includes(adminUser.role)
      ),
      adminLogin,
      logout: adminLogout,
      refreshAdminUser,
      setUser: setAdminUser,
      ensureAdminSession,
    }),
    [
      adminUser,
      adminLoading,
      adminLogin,
      adminLogout,
      refreshAdminUser,
      ensureAdminSession,
    ]
  );

  return (
    <AdminAuthContext.Provider value={adminValue}>
      <AuthContext.Provider value={customerValue}>{children}</AuthContext.Provider>
    </AdminAuthContext.Provider>
  );
};
