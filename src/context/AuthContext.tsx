import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { AuthUser, LoginRequest, User, UserRole } from "@/types";
import axios from "axios";
import { loginUser } from "@/services/api";
import {
  getBrowserInfo,
  getClientIP,
  getGeoLocation,
} from "@/utilities/clientInfo";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { logAuditTrail } from "@/services/api";

interface AuthContextType {
  currentUser: AuthUser | null;
  login: (username: string, password: string) => Promise<void>;
  logout: (isAuto?: boolean) => Promise<void>;
  loading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
const AUTH_STORAGE_KEY = "bankplus_user";


const INACTIVITY_TIMEOUT = 15 * 60 * 1000; // 15 minutes
const WARNING_BEFORE_LOGOUT =60 * 1000; // 1 minute

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();
  const timeoutId = useRef<NodeJS.Timeout | null>(null);
  const [showInactivityDialog, setShowInactivityDialog] = useState(false);
  const warningTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const logoutTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Check if user is already logged in
  useEffect(() => {
    const storedUser = localStorage.getItem(AUTH_STORAGE_KEY);
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setCurrentUser(parsedUser);
        // Setup axios auth header for subsequent requests
        axios.defaults.headers.common[
          "Authorization"
        ] = `Bearer ${parsedUser.token}`;
      } catch (error) {
        console.error("Error parsing stored user:", error);
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    }
    setLoading(false);
  }, []);

  const recordAuditTrail = async (actionDescr: string, userCode: number) => {
    try {
      await axios.post(`${API_BASE_URL}/api/audit-trail`, {
        userCode,
        actionDescr,
        moduleId: 1, // Authentication module
        mdlFunction: "Authentication",
        location: "Web",
        browser: navigator.userAgent,
      });
    } catch (error) {
      console.error("Failed to record audit trail:", error);
    }
  };

  const login = async (username: string, password: string) => {
    setLoading(true);
    try {
      const response = await loginUser(username, password);
      console.log("Response:", response);
      const userData: AuthUser = response;

      setCurrentUser(userData);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));

      axios.defaults.headers.common[
        "Authorization"
      ] = `Bearer ${userData.token}`;

      const browser = getBrowserInfo();
      const clntIP = await getClientIP();
      const location = await getGeoLocation();

      await logAuditTrail({
        userCode: userData.user.userCode,
        actionDescr: "User login",
        moduleId: 1,
        mdlFunction: "Login",
        clntIP: clntIP,
        location: location,
        browser: browser,
        actionDate: new Date().toISOString(),
      });
      // await recordAuditTrail('User login successful', userData.user.userCode);

      toast({
        title: "Login Successful",
        description: `Welcome back, ${userData.user.fullNames}!`,
      });

      navigate("/dashboard");
    } catch (error) {
      console.error("Login error:", error);

      let errorMsg = "An unexpected error occurred";
      if (axios.isAxiosError(error)) {
        errorMsg =
          error.response?.data?.message ||
          "Connection error. Please try again.";
      } else if (error instanceof Error) {
        errorMsg = error.message;
      }

      toast({
        title: "Login Failed",
        description: errorMsg,
        variant: "destructive",
      });

      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const logout = async (isAuto: boolean = false) => {
    if (currentUser) {
      try {
        // Record audit trail before logout
        await recordAuditTrail("User logout", currentUser.user.userCode);

        if (API_BASE_URL) {
          // Call logout API if available
          await axios.post(
            `${API_BASE_URL}/api/auth/logout`,
            {},
            {
              headers: { Authorization: `Bearer ${currentUser.token}` },
            }
          );
        }
      } catch (error) {
        console.error("Logout error:", error);
      }
    }

    // Clear auth state regardless of API success
    setCurrentUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    delete axios.defaults.headers.common["Authorization"];

    toast({
      title: "Logged Out",
      description: isAuto
        ? "You have been logged out due to inactivity."
        : "You have been successfully logged out.",
    });

    navigate("/login");
  };

  const resetTimeout = () => {
    if (timeoutId.current) clearTimeout(timeoutId.current);
    if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
    if (logoutTimeoutRef.current) clearTimeout(logoutTimeoutRef.current);

    warningTimeoutRef.current = setTimeout(() => {
      setShowInactivityDialog(true);

      logoutTimeoutRef.current = setTimeout(() => {
        logout(true);
      }, WARNING_BEFORE_LOGOUT);
    }, INACTIVITY_TIMEOUT - WARNING_BEFORE_LOGOUT);
  };

  const handleUserActivity = () => {
    resetTimeout();
  };

  useEffect(() => {
    if (currentUser) {
      window.addEventListener("mousemove", handleUserActivity);
      window.addEventListener("keydown", handleUserActivity);
      resetTimeout();
    }

    return () => {
      window.removeEventListener("mousemove", handleUserActivity);
      window.removeEventListener("keydown", handleUserActivity);
      if (timeoutId.current) clearTimeout(timeoutId.current);
      if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
      if (logoutTimeoutRef.current) clearTimeout(logoutTimeoutRef.current);
    };
  }, [currentUser]);

  const value = {
    currentUser,
    login,
    logout,
    loading,
    isAuthenticated: !!currentUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      {/* Auto Logout Warning Dialog */}
      <Dialog
        open={showInactivityDialog}
        onOpenChange={setShowInactivityDialog}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you still there?</DialogTitle>
            <DialogDescription>
              You’ll be logged out in a few seconds due to inactivity.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              onClick={() => {
                setShowInactivityDialog(false);
                resetTimeout(); // reset the countdown
              }}
            >
              I'm still here
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
