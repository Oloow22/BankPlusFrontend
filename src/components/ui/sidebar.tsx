import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import {
  BarChart2,
  ChevronDown,
  ChevronUp,
  FileText,
  Home,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import { UserRole } from "@/types";

interface SidebarItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick?: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  to,
  icon,
  label,
  active,
  onClick,
}) => (
  <Link to={to} onClick={onClick}>
    <Button
      variant={active ? "secondary" : "ghost"}
      className={cn(
        "w-full justify-start mb-1",
        active
          ? "bg-white/10 text-white"
          : "text-gray-200 hover:text-white hover:bg-white/10"
      )}
    >
      {icon}
      <span className="ml-2">{label}</span>
    </Button>
  </Link>
);

interface SidebarGroupProps {
  label: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

const SidebarGroup: React.FC<SidebarGroupProps> = ({
  label,
  children,
  defaultOpen = false,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="mb-2">
      <Button
        variant="ghost"
        className="w-full justify-between text-gray-200 hover:text-white hover:bg-white/10"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{label}</span>
        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </Button>
      {isOpen && <div className="pl-4 mt-1">{children}</div>}
    </div>
  );
};

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { currentUser } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  if (!currentUser) return null;

  const isActive = (path: string) => location.pathname === path;
  const role = currentUser.role;

  return (
    <aside
      className={cn(
        "bg-corporate-blue text-white transition-all duration-300 overflow-y-auto",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="p-4">
        <Button
          variant="outline"
          size="sm"
          className={`mb-6 w-full hover:bg-white/10 hover:text-white ${
            collapsed
              ? "bg-corporate-blue text-white border-0"
              : "text-corporate-blue border-white/20"
          }`}
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? "Expand" : "Collapse"}
        </Button>

        {!collapsed ? (
          <>
            <SidebarItem
              to="/dashboard"
              icon={<Home size={20} />}
              label="Dashboard"
              active={isActive("/dashboard")}
            />

            {(role === UserRole.Admin ||
              role === UserRole.Maker ||
              role === UserRole.Checker) && (
              <SidebarGroup label="User Management" defaultOpen>
                <SidebarItem
                  to="/users"
                  icon={<Users size={20} />}
                  label="Users"
                  active={isActive("/users")}
                />
                <SidebarItem
                  to="/profiles"
                  icon={<Shield size={20} />}
                  label="Profiles"
                  active={isActive("/profiles")}
                />
              </SidebarGroup>
            )}

            {(role === UserRole.Admin || role === UserRole.Checker) && (
              <SidebarItem
                to="/pending-approvals"
                icon={<FileText size={20} />}
                label="Pending Approvals"
                active={isActive("/pending-approvals")}
              />
            )}

            {role === UserRole.Admin && (
              <SidebarGroup label="Administration">
                <SidebarItem
                  to="/audit-trail"
                  icon={<BarChart2 size={20} />}
                  label="Audit Trail"
                  active={isActive("/audit-trail")}
                />
                <SidebarItem
                  to="/settings"
                  icon={<Settings size={20} />}
                  label="Settings"
                  active={isActive("/settings")}
                />
              </SidebarGroup>
            )}
          </>
        ) : (
          <>
            <div className="flex flex-col items-center gap-4">
              <Link to="/dashboard">
                <Button
                  variant={isActive("/dashboard") ? "secondary" : "ghost"}
                  size="icon"
                  className={isActive("/dashboard") ? "bg-white/10" : ""}
                >
                  <Home size={20} />
                </Button>
              </Link>

              <Link to="/users">
                <Button
                  variant={isActive("/users") ? "secondary" : "ghost"}
                  size="icon"
                  className={isActive("/users") ? "bg-white/10" : ""}
                >
                  <Users size={20} />
                </Button>
              </Link>

              <Link to="/profiles">
                <Button
                  variant={isActive("/profiles") ? "secondary" : "ghost"}
                  size="icon"
                  className={isActive("/profiles") ? "bg-white/10" : ""}
                >
                  <Shield size={20} />
                </Button>
              </Link>

              {(role === UserRole.Admin || role === UserRole.Checker) && (
                <Link to="/pending-approvals">
                  <Button
                    variant={
                      isActive("/pending-approvals") ? "secondary" : "ghost"
                    }
                    size="icon"
                    className={
                      isActive("/pending-approvals") ? "bg-white/10" : ""
                    }
                  >
                    <FileText size={20} />
                  </Button>
                </Link>
              )}

              {role === UserRole.Admin && (
                <Link to="/audit-trail">
                  <Button
                    variant={isActive("/audit-trail") ? "secondary" : "ghost"}
                    size="icon"
                    className={isActive("/audit-trail") ? "bg-white/10" : ""}
                  >
                    <BarChart2 size={20} />
                  </Button>
                </Link>
              )}
            </div>
          </>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
