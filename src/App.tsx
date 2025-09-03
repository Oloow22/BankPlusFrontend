
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import AuthLayout from "./components/layouts/AuthLayout";
import PublicLayout from "./components/layouts/PublicLayout";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import UsersList from "./pages/users/UsersList";
import UserForm from "./pages/users/UserForm";
import ProfilesList from "./pages/profiles/ProfilesList";
import ProfileForm from "./pages/profiles/ProfileForm";
import PendingApprovals from "./pages/approvals/PendingApprovals";
import AuditTrail from "./pages/audit/AuditTrail";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <BrowserRouter>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <Routes>
            {/* Public routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
            </Route>
            
            {/* Protected routes */}
            <Route element={<AuthLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/users" element={<UsersList />} />
              <Route path="/users/:id" element={<UserForm />} />
              {/* <Route path="/users/new" element={<UserForm />} /> */}
              <Route path="/profiles" element={<ProfilesList />} />
              <Route path="/profiles/:id" element={<ProfileForm />} />
              {/* <Route path="/profiles/new" element={<ProfileForm />} /> */}
              <Route path="/pending-approvals" element={<PendingApprovals />} />
              <Route path="/audit-trail" element={<AuditTrail />} />
            </Route>
            
            {/* Catch-all route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
