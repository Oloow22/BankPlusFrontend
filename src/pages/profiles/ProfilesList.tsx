
import React, { useState,useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Profile, ProfileStatus } from '@/types';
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
import { useToast } from "@/hooks/use-toast";
import { useAuth } from '@/context/AuthContext';
import { Loader2, Plus, Search, UserCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useQuery } from '@tanstack/react-query';
import { getProfiles } from '@/services/api';
import { fetchProfiles } from '@/services/api';

const ProfileStatusBadge = ({ status }: { status: ProfileStatus }) => {
  switch (status) {
    case ProfileStatus.Active:
      return <Badge className="bg-green-500">Active</Badge>;
    case ProfileStatus.Inactive:
      return <Badge variant="outline">Inactive</Badge>;
    case ProfileStatus.PendingApproval:
      return <Badge className="bg-yellow-500">Pending</Badge>;
    case ProfileStatus.Deleted:
      return <Badge variant="destructive">Deleted</Badge>;
    default:
      return <Badge variant="outline">Unknown</Badge>;
  }
};

const ProfilesList: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const { currentUser } = useAuth();
  const [profiles,setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  
  // const { data: profiles = [], isLoading } = useQuery({
  //   queryKey: ['profiles'],
  //   queryFn: async () => {
  //     try {
  //       return await getProfiles();
  //     } catch (error) {
  //       console.error('Failed to load profiles:', error);
  //       toast({
  //         title: 'Error',
  //         description: 'Failed to load profiles. Please try again.',
  //         variant: 'destructive',
  //       });
  //       return [];
  //     }
  //   }
  // });

   useEffect(() => {
      const loadProfiles = async () => {
        try {
          setLoading(true);
          const fetchedProfiles = await fetchProfiles();
          setProfiles(fetchedProfiles);
        } catch (error) {
          console.error('Failed to load users:', error);
          toast({
            title: 'Error',
            description: 'Failed to load users. Please try again.',
            variant: 'destructive',
          });
        } finally {
          setLoading(false);
        }
      };
  
      loadProfiles();
    }, [toast]);

  const filteredProfiles = profiles.filter(profile => 
    profile.profileName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    profile.descr.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Profiles Management</h1>
        
        {currentUser?.role !== 'checker' && (
          <Link to="/profiles/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Profile
            </Button>
          </Link>
        )}
      </div>
      
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>User Profiles</CardTitle>
              <CardDescription>Manage system profiles and permissions</CardDescription>
            </div>
            <div className="relative w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search profiles..."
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
                    <TableHead>Profile Code</TableHead>
                    <TableHead>Profile Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Group Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created Date</TableHead>
                    <TableHead className="w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProfiles.length > 0 ? (
                    filteredProfiles.map((profile) => (
                      <TableRow key={profile.id}>
                        <TableCell>{profile.profileCode}</TableCell>
                        <TableCell>{profile.profileName}</TableCell>
                        <TableCell>{profile.descr}</TableCell>
                        <TableCell>{profile.groupMail || '-'}</TableCell>
                        <TableCell>
                          <ProfileStatusBadge status={profile.profileStat} />
                        </TableCell>
                        <TableCell>
                          {new Date(profile.createDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Link to={`/profiles/${profile.profileCode}`}>
                            <Button variant="ghost" size="sm">
                              <UserCircle className="h-4 w-4" />
                              <span className="sr-only">View</span>
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        No profiles found.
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

export default ProfilesList;
