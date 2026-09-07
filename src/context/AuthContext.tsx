"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { apiClient, unwrapNestResponse } from "@/lib/api-client";
import {
  getCurrentUserAction,
  getCurrentPermissionsAction,
  logoutAction,
} from "@/modules/auth/common/actions/auth.actions";
import axios from "axios";

type UserRole =
  | "admin"
  | "branch_manager"
  | "doctor"
  | "pharmacist"
  | "cashier"
  | "receptionist"
  | "patient";

interface Permission {
  id: string;
  resource: string;
  action: string;
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  permissions: Permission[];
  fullName?: string;
  phoneNumber?: string;
  phone?: string;
  avatar?: string;
}



interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  login: (loggedInUser?: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
  hasAdminAccess: () => boolean;
  hasPermission: (resource: string, action: string) => boolean;
  hasPathPermission: (path: string) => boolean;
  verifyToken: () => Promise<User | null>;
  fetchUserPermissions: () => Promise<Permission[]>;
  isLoadingPermissions: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(false);
  const router = useRouter();

  const fetchUserPermissions = useCallback(async (): Promise<Permission[]> => {
    setIsLoadingPermissions(true);
    try {
      const rows = await getCurrentPermissionsAction();
      return Array.isArray(rows)
        ? rows.map((permission) => ({
          id: permission.id || "",
          resource: permission.resource || "",
          action: permission.action || "",
        }))
        : [];
    } catch {
      return [];
    } finally {
      setIsLoadingPermissions(false);
    }
  }, []);

  const verifyToken = useCallback(async (): Promise<User | null> => {
    try {
      const result = await getCurrentUserAction();
      if (!result.success || !result.data) {
        setUser(null);
        return null;
      }
      const account = result.data as unknown as Omit<User, "permissions">;
      const permissions = await fetchUserPermissions();
      const authenticatedUser: User = {
        ...account,
        role: account.role as UserRole,
        permissions,
      };
      setUser(authenticatedUser);
      return authenticatedUser;
    } catch {
      setUser(null);
      return null;
    }
  }, [fetchUserPermissions]);

  useEffect(() => {
    void verifyToken().finally(() => setIsInitializing(false));
  }, [verifyToken]);

  const login = useCallback(
    async (loggedInUser?: Partial<User>): Promise<void> => {
      setIsInitializing(true);
      try {
        let account: User | null = null;
        if (loggedInUser && loggedInUser.id && loggedInUser.role) {
          account = {
            id: loggedInUser.id,
            email: loggedInUser.email || "",
            role: loggedInUser.role as UserRole,
            fullName: loggedInUser.fullName,
            avatar: loggedInUser.avatar,
            permissions: [],
          };
          setUser(account);
          // Tải permissions ngầm không chặn UI
          void fetchUserPermissions().then((permissions) => {
            setUser((prev) => (prev ? { ...prev, permissions } : prev));
          });
        } else {
          account = await verifyToken();
        }

        if (account) {
          const userRole = String(account.role || '').toLowerCase();
          if (["admin", "branch_manager"].includes(userRole)) {
            router.replace("/admin");
          } else {
            const redirectParam =
              typeof window !== "undefined"
                ? new URLSearchParams(window.location.search).get("redirect")
                : null;
            if (redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//")) {
              router.replace(redirectParam);
            } else {
              router.replace("/");
            }
          }
        }
      } finally {
        setIsInitializing(false);
      }
    },
    [router, verifyToken, fetchUserPermissions],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await logoutAction();
    } catch (error) {
      // Local UI state must still be cleared if the session already expired.
      if (!axios.isAxiosError(error) || error.response?.status !== 401) {
        console.error("Không thể đóng phiên đăng nhập:", error);
      }
    } finally {
      setUser(null);
      router.replace("/login");
    }
  }, [router]);

  const isAuthenticated = Boolean(user);
  const hasAdminAccess = useCallback(
    () => Boolean(user && ["admin", "branch_manager"].includes(user.role)),
    [user],
  );
  const hasPermission = useCallback(
    (resource: string, action: string) =>
      Boolean(
        user &&
        (user.role === "admin" ||
          user.permissions.some(
            (permission) =>
              permission.resource === resource && permission.action === action,
          )),
      ),
    [user],
  );
  const hasPathPermission = useCallback(
    (path: string) => {
      if (!user) return false;
      if (path === "/admin" || user.role === "admin") return true;
      const parts = path.split("/").filter(Boolean);
      if (parts[0] !== "admin" || !parts[1]) return false;
      const aliases: Record<string, string> = {
        "categories-post": "categories-posts",
        property: "property-posts",
        "manager-users": "users",
      };
      const actions: Record<string, string> = {
        create: "create",
        edit: "update",
        delete: "delete",
        approve: "approve",
        highlight: "highlight",
      };
      return hasPermission(aliases[parts[1]] || parts[1], actions[parts[2]] || "read");
    },
    [hasPermission, user],
  );

  const value = useMemo<AuthContextType>(() => ({
    user,
    isAuthenticated,
    isInitializing,
    login,
    logout,
    hasAdminAccess,
    hasPermission,
    hasPathPermission,
    verifyToken,
    fetchUserPermissions,
    isLoadingPermissions,
  }), [
    user,
    isAuthenticated,
    isInitializing,
    login,
    logout,
    hasAdminAccess,
    hasPermission,
    hasPathPermission,
    verifyToken,
    fetchUserPermissions,
    isLoadingPermissions,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
