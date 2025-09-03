
import React, { useEffect, useState } from 'react';
import { getAuditTrail, getUsers } from '@/services/api';
import { AuditTrail, User } from '@/types';
import { useToast } from "@/hooks/use-toast";
import { Button } from '@/components/ui/button';
import { fetchAuditTrails } from '@/services/api';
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
import { Loader2, Search, Filter, Download } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectGroup, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { format } from 'date-fns';

const AuditTrailPage: React.FC = () => {
  const [auditTrail, setAuditTrail] = useState<AuditTrail[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<{
    userCode?: number;
    moduleId?: number;
    fromDate?: string;
    toDate?: string;
  }>({});
  const [users, setUsers] = useState<User[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [auditEntries, usersList] = await Promise.all([
          fetchAuditTrails(),
          getUsers(),
        ]);
        setAuditTrail(auditEntries);
        setUsers(usersList);
      } catch (error) {
        console.error('Failed to fetch audit trail:', error);
        toast({
          title: 'Error',
          description: 'Failed to load audit trail data.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [filters, toast]);

  const handleApplyFilters = () => {
    const newFilters = { ...filters };
    
    // Remove empty filters
    Object.keys(newFilters).forEach(key => {
      // @ts-ignore
      if (newFilters[key] === undefined || newFilters[key] === '') {
        // @ts-ignore
        delete newFilters[key];
      }
    });
    
    setFilters(newFilters);
  };

  const handleResetFilters = () => {
    setFilters({});
  };

  const handleExportCsv = () => {
    // Convert audit trail to CSV
    const headers = ['ID', 'User', 'Action', 'Module', 'Function', 'Date', 'IP', 'Location', 'Browser'];
    const rows = auditTrail.map(entry => [
      // entry.id,
      getUserName(entry.userCode),
      entry.actionDescr,
      entry.moduleId,
      entry.mdlFunction,
      // entry.auditDate ? new Date(entry.auditDate).toLocaleString() : '',
      entry.clntIP,
      entry.location,
      entry.browser
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
    
    // Create and download CSV file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `audit_trail_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const getUserName = (userCode: number | null) => {
    if (!userCode) return 'System';
    const user = users.find(u => u.userCode === userCode);
    return user ? user.userName : `User ${userCode}`;
  };

  const getModuleName = (moduleId: number | null) => {
    if (!moduleId) return 'Unknown';
    const modules: Record<number, string> = {
      1: 'Authentication',
      2: 'User Management',
      3: 'Profile Management',
      4: 'Approvals',
      5: 'Settings',
    };
    return modules[moduleId] || `Module ${moduleId}`;
  };

  const filteredAuditTrail = auditTrail.filter(entry => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      (entry.actionDescr && entry.actionDescr.toLowerCase().includes(searchLower)) ||
      (entry.mdlFunction && entry.mdlFunction.toLowerCase().includes(searchLower)) ||
      (getUserName(entry.userCode).toLowerCase().includes(searchLower))
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Audit Trail</h1>
        
        <div className="flex items-center space-x-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" align="end">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="user">User</Label>
                  <Select
                    value={filters.userCode?.toString()}
                    onValueChange={(value) => 
                      setFilters(prev => ({ ...prev, userCode: value ? parseInt(value) : undefined }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a user" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {users.map(user => (
                          <SelectItem 
                            key={user.id} 
                            value={user.userCode.toString()}
                          >
                            {user.userName}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="module">Module</Label>
                  <Select
                    value={filters.moduleId?.toString()}
                    onValueChange={(value) => 
                      setFilters(prev => ({ ...prev, moduleId: value ? parseInt(value) : undefined }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a module" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="1">Authentication</SelectItem>
                        <SelectItem value="2">User Management</SelectItem>
                        <SelectItem value="3">Profile Management</SelectItem>
                        <SelectItem value="4">Approvals</SelectItem>
                        <SelectItem value="5">Settings</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="fromDate">From Date</Label>
                  <Input
                    id="fromDate"
                    type="date"
                    value={filters.fromDate || ''}
                    onChange={(e) => 
                      setFilters(prev => ({ ...prev, fromDate: e.target.value || undefined }))
                    }
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="toDate">To Date</Label>
                  <Input
                    id="toDate"
                    type="date"
                    value={filters.toDate || ''}
                    onChange={(e) => 
                      setFilters(prev => ({ ...prev, toDate: e.target.value || undefined }))
                    }
                  />
                </div>
                
                <div className="flex justify-between pt-2">
                  <Button variant="outline" onClick={handleResetFilters}>Reset</Button>
                  <Button onClick={handleApplyFilters}>Apply Filters</Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
          
          <Button variant="outline" onClick={handleExportCsv}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>System Audit Trail</CardTitle>
              <CardDescription>
                Track all actions performed in the system
              </CardDescription>
            </div>
            <div className="relative w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search audit logs..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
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
                    <TableHead>User</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Module</TableHead>
                    <TableHead>Function</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>IP Address</TableHead>
                    <TableHead>Browser</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAuditTrail.length > 0 ? (
                    filteredAuditTrail.map((entry) => (
                      <TableRow key={entry.userCode}>
                        <TableCell>{getUserName(entry.userCode)}</TableCell>
                        <TableCell>{entry.actionDescr}</TableCell>
                        <TableCell>{getModuleName(entry.moduleId)}</TableCell>
                        <TableCell>{entry.mdlFunction}</TableCell>
                        <TableCell>
                          {entry.actionDate ? new Date(entry.actionDate).toLocaleString() : '-'}
                        </TableCell>
                        <TableCell>{entry.clntIP || '-'}</TableCell>
                        <TableCell className="truncate max-w-[200px]">
                          {entry.browser || '-'}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        No audit trail entries found.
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

export default AuditTrailPage;
