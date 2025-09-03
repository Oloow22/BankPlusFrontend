
import React, { useEffect, useState } from 'react';
import { getPendingApprovals, approveRequest, rejectRequest, getUsers, getProfiles } from '@/services/api';
import { PendingApproval, User, Profile } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useToast } from "@/hooks/use-toast";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, CheckCircle, XCircle, Eye } from 'lucide-react';
import { formatDistance } from 'date-fns';

const PendingApprovals: React.FC = () => {
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const [pendingApprovals, setPendingApprovals] = useState<PendingApproval[]>([]);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [approvals, fetchedUsers, fetchedProfiles] = await Promise.all([
          getPendingApprovals(),
          getUsers(),
          getProfiles()
        ]);
        setPendingApprovals(approvals);
        setUsers(fetchedUsers);
        setProfiles(fetchedProfiles);
      } catch (error) {
        console.error('Failed to fetch approvals:', error);
        toast({
          title: 'Error',
          description: 'Failed to load pending approvals.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [toast]);

  const handleApprove = async (id: number) => {
    if (!currentUser) return;
    
    setProcessingId(id);
    try {
      await approveRequest(id, currentUser.user.userCode);
      
      // Remove from list
      setPendingApprovals(prev => prev.filter(pa => pa.id !== id));
      
      toast({
        title: 'Approved',
        description: 'The request has been approved successfully.',
      });
    } catch (error) {
      console.error('Error approving request:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to approve the request.',
        variant: 'destructive',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id: number) => {
    if (!currentUser || !rejectionReason.trim()) return;
    
    setProcessingId(id);
    try {
      await rejectRequest(id, currentUser.user.userCode, rejectionReason);
      
      // Remove from list
      setPendingApprovals(prev => prev.filter(pa => pa.id !== id));
      
      toast({
        title: 'Rejected',
        description: 'The request has been rejected.',
      });
    } catch (error) {
      console.error('Error rejecting request:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to reject the request.',
        variant: 'destructive',
      });
    } finally {
      setProcessingId(null);
      setRejectionReason('');
    }
  };

  const getUserName = (userCode: number) => {
    const user = users.find(u => u.userCode === userCode);
    return user ? user.userName : `User ${userCode}`;
  };

  const getEntityDetails = (approval: PendingApproval) => {
    const data = JSON.parse(approval.entityData);
    
    if (approval.entityType === 'user') {
      return `${data.userName} (${data.fullNames})`;
    } else if (approval.entityType === 'profile') {
      return `${data.profileName}: ${data.descr}`;
    }
    
    return 'Unknown entity';
  };

  const filteredApprovals = activeTab === 'all' 
    ? pendingApprovals
    : pendingApprovals.filter(a => a.entityType === activeTab);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Pending Approvals</h1>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Pending Approvals</CardTitle>
          <CardDescription>
            Review and approve or reject pending changes
          </CardDescription>
          <Tabs defaultValue="all" className="mt-4" onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="all">
                All ({pendingApprovals.length})
              </TabsTrigger>
              <TabsTrigger value="user">
                Users ({pendingApprovals.filter(a => a.entityType === 'user').length})
              </TabsTrigger>
              <TabsTrigger value="profile">
                Profiles ({pendingApprovals.filter(a => a.entityType === 'profile').length})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Entity</TableHead>
                    <TableHead>Requested By</TableHead>
                    <TableHead>Requested On</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApprovals.length > 0 ? (
                    filteredApprovals.map((approval) => (
                      <TableRow key={approval.id}>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {approval.entityType}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              approval.action === 'create' 
                                ? 'bg-green-500' 
                                : approval.action === 'update'
                                ? 'bg-yellow-500'
                                : 'bg-red-500'
                            }
                          >
                            {approval.action}
                          </Badge>
                        </TableCell>
                        <TableCell>{getEntityDetails(approval)}</TableCell>
                        <TableCell>{getUserName(approval.requestedBy)}</TableCell>
                        <TableCell>
                          {formatDistance(new Date(approval.requestedOn), new Date(), { addSuffix: true })}
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm">
                                <Eye className="h-4 w-4" />
                                <span className="ml-1">View</span>
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>Request Details</DialogTitle>
                                <DialogDescription>
                                  Review the changes requested
                                </DialogDescription>
                              </DialogHeader>
                              
                              <div className="space-y-4 py-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <h4 className="font-medium mb-1">Entity Type</h4>
                                    <p className="capitalize">{approval.entityType}</p>
                                  </div>
                                  <div>
                                    <h4 className="font-medium mb-1">Action</h4>
                                    <p className="capitalize">{approval.action}</p>
                                  </div>
                                  <div>
                                    <h4 className="font-medium mb-1">Requested By</h4>
                                    <p>{getUserName(approval.requestedBy)}</p>
                                  </div>
                                  <div>
                                    <h4 className="font-medium mb-1">Requested On</h4>
                                    <p>{new Date(approval.requestedOn).toLocaleString()}</p>
                                  </div>
                                </div>
                                
                                <div>
                                  <h4 className="font-medium mb-1">Data</h4>
                                  <pre className="bg-slate-100 p-4 rounded-md text-xs overflow-auto max-h-60">
                                    {JSON.stringify(JSON.parse(approval.entityData), null, 2)}
                                  </pre>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="outline" className="bg-green-50 text-green-600 hover:bg-green-100">
                                <CheckCircle className="h-4 w-4" />
                                <span className="ml-1">Approve</span>
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Approve Request</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to approve this request? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleApprove(approval.id)}
                                  className="bg-green-600 hover:bg-green-700"
                                  disabled={processingId === approval.id}
                                >
                                  {processingId === approval.id ? (
                                    <>
                                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                      Processing...
                                    </>
                                  ) : (
                                    'Approve'
                                  )}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                          
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button size="sm" variant="outline" className="bg-red-50 text-red-600 hover:bg-red-100">
                                <XCircle className="h-4 w-4" />
                                <span className="ml-1">Reject</span>
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Reject Request</DialogTitle>
                                <DialogDescription>
                                  Please provide a reason for rejecting this request.
                                </DialogDescription>
                              </DialogHeader>
                              <div className="py-4">
                                <Textarea
                                  placeholder="Enter rejection reason..."
                                  value={rejectionReason}
                                  onChange={(e) => setRejectionReason(e.target.value)}
                                  className="min-h-[100px]"
                                />
                              </div>
                              <DialogFooter>
                                <Button
                                  variant="destructive"
                                  onClick={() => handleReject(approval.id)}
                                  disabled={!rejectionReason.trim() || processingId === approval.id}
                                >
                                  {processingId === approval.id ? (
                                    <>
                                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                      Processing...
                                    </>
                                  ) : (
                                    'Reject Request'
                                  )}
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center">
                        No pending approvals found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PendingApprovals;
