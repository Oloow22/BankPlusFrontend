import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  fetchProfiles,
  fetchUsers,
  fetchAuditTrails,
  getUsers,
  getProfiles,
  getPendingApprovals,
  getAuditTrail,
} from "@/services/api";
import { User, Profile, PendingApproval, AuditTrail, UserRole } from "@/types";
import { Shield, Users, FileText, Clock, BarChart2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const Dashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProfiles: 0,
    pendingApprovals: 0,
    recentAuditTrail: [] as AuditTrail[],
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [users, profiles, pendingApprovals, auditTrail] =
          await Promise.all([
            fetchUsers(),
            fetchProfiles(),
            getPendingApprovals(),
            fetchAuditTrails(),
          ]);

        console.log("Audit trail",auditTrail);

        const sevenDaysAgo = new Date(Date.now() - 20 * 24 * 60 * 60 * 1000);
        const now = new Date();
        const filteredAuditTrail = auditTrail.filter((trail) => {
          const actionDate = new Date(trail.actionDate);
          return actionDate >= sevenDaysAgo && actionDate <= now;
        });
        
        filteredAuditTrail.sort(
          (a, b) =>
            new Date(b.actionDate).getTime() - new Date(a.actionDate).getTime()
        );
        console.log("Filtered trail:",filteredAuditTrail);

        setStats({
          totalUsers: users.length,
          totalProfiles: profiles.length,
          pendingApprovals: pendingApprovals.length,
          recentAuditTrail:  filteredAuditTrail.slice(0, 5), // Get the 5 most recent entries
        });

        console.log("Recent trail:",stats.recentAuditTrail)
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (!currentUser) return null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="text-sm text-muted-foreground">
          Welcome back, {currentUser.user.fullNames}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats.totalUsers}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Registered system users
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">User Profiles</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats.totalProfiles}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Different user roles
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Approvals
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {stats.pendingApprovals}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Awaiting authorization
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Recent Activity
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {stats.recentAuditTrail.length}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Actions in the last 7 days
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest audit trail entries</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
              </div>
            ) : stats.recentAuditTrail.length > 0 ? (
              <div className="space-y-4">
                {stats.recentAuditTrail.map((entry) => (
                  <div
                    key={entry.userCode}
                    className="flex items-start space-x-3 text-sm"
                  >
                    <BarChart2 className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <div className="font-medium">{entry.actionDescr}</div>
                      <div className="text-xs text-muted-foreground">
                        User: {entry.userCode} •{" "}
                        {new Date(entry.actionDate || "").toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No recent activity found.
              </p>
            )}

            {!loading && stats.recentAuditTrail.length > 0 && (
              <div className="mt-4">
                <Link to="/audit-trail">
                  <Button variant="outline" size="sm">
                    View All Activity
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks based on your role</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {[UserRole.Admin, UserRole.Maker].includes(currentUser.role) && (
                <>
                  <Link to="/users/new">
                    <Button variant="outline" className="w-full justify-start">
                      <Users className="mr-2 h-4 w-4" />
                      Create New User
                    </Button>
                  </Link>

                  <Link to="/profiles/new">
                    <Button variant="outline" className="w-full justify-start">
                      <Shield className="mr-2 h-4 w-4" />
                      Create New Profile
                    </Button>
                  </Link>
                </>
              )}

              {[UserRole.Admin, UserRole.Checker].includes(
                currentUser.role
              ) && (
                <Link to="/pending-approvals">
                  <Button variant="outline" className="w-full justify-start">
                    <FileText className="mr-2 h-4 w-4" />
                    Review Pending Approvals{" "}
                    {stats.pendingApprovals > 0 && (
                      <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-xs text-white">
                        {stats.pendingApprovals}
                      </span>
                    )}
                  </Button>
                </Link>
              )}

              {currentUser.role === UserRole.Admin && (
                <Link to="/audit-trail">
                  <Button variant="outline" className="w-full justify-start">
                    <BarChart2 className="mr-2 h-4 w-4" />
                    View Audit Trail
                  </Button>
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
