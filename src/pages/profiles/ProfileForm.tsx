import React, { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  fetchProfileById,
  createProfile,
  updateProfile,
  getProfileById,
} from "@/services/api";
// new api imports
import { addProfile } from "@/services/api";
import { Profile, ProfileStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { useForm, Controller } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ProfileFormData } from "@/types";

const ProfileForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();
  const { currentUser } = useAuth();
  const queryClient = useQueryClient();
  const isNewProfile = id === "new";
  const [profile, setProfile] = useState<Profile | "">("");
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(!isNewProfile);
  const [formData, setFormData] = useState({
    profileCode: 0,
    profileName: "",
    descr: "",
    groupMail: "",
    profileStat: 0,
  });

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProfileFormData>();

  // Query to fetch profile data if editing
  // const { data: profile, isLoading } = useQuery({
  //   queryKey: ["profile", id],
  //   queryFn: () => getProfileById(parseInt(id!)),
  //   enabled: !isNewProfile && !!id,
  // });

  // Set form values when profile data is loaded
  // React.useEffect(() => {
  //   if (profile) {
  //     setValue("profileCode", profile.profileCode);
  //     setValue("profileName", profile.profileName);
  //     setValue("descr", profile.descr);
  //     setValue("groupMail", profile.groupMail || "");
  //     setValue("profileStat", profile.profileStat);
  //   }
  // }, [profile, setValue]);

  // Mutation for creating a profile
  const createMutation = useMutation({
    mutationFn: (data: ProfileFormData) => addProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profiles"] });
      toast({
        title: "Success",
        description: "Profile creation request submitted for approval",
      });
      navigate("/profiles");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create profile",
        variant: "destructive",
      });
    },
  });

  // Mutation for updating a profile
  // const updateMutation = useMutation({
  //   mutationFn: ({ id, data }: { id: number; data: Partial<Profile> }) =>
  //     updateProfile(id, data, currentUser?.user?.userCode || 1),
  //   onSuccess: () => {
  //     queryClient.invalidateQueries({ queryKey: ["profiles"] });
  //     toast({
  //       title: "Success",
  //       description: "Profile update request submitted for approval",
  //     });
  //     navigate("/profiles");
  //   },
  //   onError: (error: Error) => {
  //     toast({
  //       title: "Error",
  //       description: error.message || "Failed to update profile",
  //       variant: "destructive",
  //     });
  //   },
  // });

  useEffect(() => {
    if (profile && formData.profileName === "") {
      setFormData({
        profileCode: profile.profileCode,
        profileName: profile.profileName,
        descr: profile.descr,
        groupMail: profile.groupMail,
        profileStat: profile.profileStat,
      });
    }
  }, [profile]);

  useEffect(() => {
    const loadProfile = async () => {
      if (!isNewProfile && id) {
        try {
          const profileData = await fetchProfileById(parseInt(id));
          console.log("Loaded profile data", profileData);
          setProfile(profileData);
          console.log("profile", profile);
        } catch (error) {
          toast({
            title: "Error",
            description: "Failed to load user data",
            variant: "destructive",
          });
        } finally {
          setFormLoading(false);
        }
      } else {
        setFormLoading(false);
      }
    };

    loadProfile();
  }, [id, isNewProfile, setValue, toast]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;

    const newValue =
      type === "checkbox" && "checked" in e.target
        ? (e.target as HTMLInputElement).checked
        : value;

    setFormData((prev) => ({
      ...prev,
      [name]: newValue,
    }));
  };

  const handleSelectChange = (
    name: string,
    value: string | number | boolean // include boolean here
  ) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const onSubmit = async () => {
    setSubmitting(true);
    try {
      if (isNewProfile) {
        const updatedFormData = {
          ...formData,
          createdBy: currentUser?.user?.userCode || 0,
        };
        console.log("New profile data:", updatedFormData);
        await createProfile(updatedFormData);
        toast({
          title: "Success",
          description: "Profile creation request submitted for approval",
        });
      } else if (id) {
        console.log("Id");
        const updateData = {
          profileName: formData.profileName,
          descr: formData.descr,
          groupMail: formData.groupMail,
          profileStat: formData.profileStat,
        };
        console.log("Profile data for update", updateData);
        if (typeof profile === "object" && profile !== null) {
          await updateProfile(profile.profileCode, updateData);
        }
        toast({
          title: "Success",
          description: "Profile update request submitted for approval",
        });
      }
      navigate("/profiles");
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (formLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2 text-lg">Loading...</span>
      </div>
    );
  }

  const statusOptions = [
    { value: ProfileStatus.Inactive, label: "Inactive" },
    { value: ProfileStatus.Active, label: "Active" },
    { value: ProfileStatus.PendingApproval, label: "Pending Approval" },
    { value: ProfileStatus.Deleted, label: "Deleted" },
  ];

  return (
    <div className="container mx-auto py-10">
      <Link to="/profiles" className="inline-block mb-4">
        <Button variant="ghost">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Profiles
        </Button>
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>
            {isNewProfile ? "Create Profile" : "Edit Profile"}
          </CardTitle>
          <CardDescription>
            {isNewProfile
              ? "Create a new profile."
              : "Edit an existing profile."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4">
              {!isNewProfile && profile !== "" && (
                <div>
                  <Label htmlFor="profileCode">Profile Code</Label>
                  <Input
                    id="profileCode"
                    value={profile?.profileCode}
                    readOnly
                    className="bg-gray-100 cursor-not-allowed"
                  />
                </div>
              )}

              {isNewProfile && (
                <div>
                  <Label htmlFor="profileCode">Profile Code</Label>
                  <Input
                    id="profileCode"
                    name="profileCode"
                    type="number"
                    value={formData.profileCode}
                    onChange={handleChange}
                    className={errors.profileCode ? "border-red-500" : ""}
                  />
                  {errors.profileCode && (
                    <p className="text-sm text-red-500">
                      {errors.profileCode.message}
                    </p>
                  )}
                </div>
              )}

              <div>
                <Label htmlFor="profileName">Profile Name</Label>
                <Input
                  id="profileName"
                  name="profileName"
                  value={formData.profileName}
                  placeholder="Enter profile name"
                  onChange={handleChange}
                  className={errors.profileName ? "border-red-500" : ""}
                />
                {errors.profileName && (
                  <p className="text-sm text-red-500">
                    {errors.profileName.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="descr">Description</Label>
                <Textarea
                  id="descr"
                  name="descr"
                  value={formData.descr}
                  onChange={handleChange}
                  placeholder="Enter description"
                  className={errors.descr ? "border-red-500" : ""}
                />
                {errors.descr && (
                  <p className="text-sm text-red-500">{errors.descr.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="groupMail">Group Email</Label>
                <Input
                  id="groupMail"
                  name="groupMail"
                  value={formData.groupMail}
                  onChange={handleChange}
                  type="email"
                  placeholder="Enter Group Email"
                />
              </div>

              <div>
                <Label htmlFor="profileStat">Status</Label>

                <Select
                  name="profileStat"
                  value={formData.profileStat.toString() || ""}
                  onValueChange={(value) =>
                    handleSelectChange("profileStat", Number(value))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue
                      placeholder={
                        typeof profile !== "string"
                          ? statusOptions.find(
                              (status) => status.value === profile?.profileStat
                            )?.label || "Select status"
                          : "Select status"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ProfileStatus.Active.toString()}>
                      Active
                    </SelectItem>
                    <SelectItem value={ProfileStatus.Inactive.toString()}>
                      Inactive
                    </SelectItem>
                  </SelectContent>
                </Select>

                {errors.profileStat && (
                  <p className="text-sm text-red-500">
                    {errors.profileStat.message}
                  </p>
                )}
              </div>
            </div>

            <CardFooter className="flex justify-end p-0 pt-4">
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Profile
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfileForm;
