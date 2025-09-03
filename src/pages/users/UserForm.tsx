import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { useAuth } from "@/context/AuthContext";
import { getUserById, createUser, updateUser } from "@/services/api";
import { getProfiles } from "@/services/api";
import { User, UserStatus, Profile, UserRole } from "@/types";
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
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { updateUserz } from "@/services/api";

const UserForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isNewUser = id === "new";
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(!isNewUser);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    userCode: 0,
    userName: "",
    fullNames: "",
    phoneNo: "",
    email: "",
    userStat: UserStatus.Active,
    profileCode: 0,
    changePwd: false,
    password: "",
    createdBy: 0,
    nickName: ""
  });
  console.log(isNewUser);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
    watch,
  } = useForm<Omit<User, "id" | "createDate">>({
    defaultValues: {
      userStat: UserStatus.Active,
      changePwd: true,
      lastLogin: new Date().toISOString(),
      lastPwdChangeDate: new Date().toISOString(),
      attempts: 0,
      createdBy: currentUser?.user.id || 1,
    },
  });

  useEffect(() => {
    if (user && formData.userName === "") {
      setFormData({
        userCode: user.userCode,
        userName: user.userName,
        fullNames: user.fullNames,
        phoneNo: user.phoneNo,
        email: user.email,
        userStat: user.userStat,
        profileCode: user.profileCode,
        changePwd: user.changePwd,
        password: "",
        createdBy: user.createdBy,
        nickName:user.nickName
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleStatusChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      userStat: Number(value),
    }));
  };

  // Get profiles for dropdown
  useEffect(() => {
    const loadProfiles = async () => {
      try {
        const profileData = await getProfiles();
        setProfiles(profileData);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load profiles",
          variant: "destructive",
        });
      }
    };

    loadProfiles();
  }, [toast]);

  // Load user data if editing existing user
  useEffect(() => {
    const loadUser = async () => {
      if (!isNewUser && id) {
        try {
          const userData = await getUserById(parseInt(id));
          console.log("Loaded user data", userData);
          setUser(userData);
          console.log("user", user);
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

    loadUser();
  }, [id, isNewUser, setValue, toast]);

  const onSubmit = async () => {
    console.log("formData:", formData);

    setSubmitting(true);
    try {
      if (isNewUser) {
        const updatedFormData = {
          ...formData,
          createdBy: currentUser?.user?.id || 0,
        };
        console.log("New user data:", updatedFormData);
        await createUser(updatedFormData);
        toast({
          title: "Success",
          description: "User creation request submitted for approval",
        });
      } else if (id) {
        const updateData = {
          userName: formData.userName,
          fullNames: formData.fullNames,
          phoneNo: formData.phoneNo,
          email: formData.email,
          userStat: formData.userStat,
          profileCode: formData.profileCode,
          changePwd: formData.changePwd,
        };
        await updateUserz(user.userCode, updateData);
        toast({
          title: "Success",
          description: "User update request submitted for approval",
        });
      }
      navigate("/users");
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

  const handleSelectChange = (
    name: string,
    value: string | number | boolean // include boolean here
  ) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const statusOptions = [
    { value: UserStatus.Inactive, label: "Inactive" },
    { value: UserStatus.Active, label: "Active" },
    // { value: UserStatus.PendingApproval, label: "Pending Approval" },
    // { value: UserStatus.Locked, label: "Locked" },
    // { value: UserStatus.Deleted, label: "Deleted" },
  ];

  const roleMapping: { [key: number]: UserRole } = {
    0: UserRole.Admin,
    1: UserRole.Maker,
    2: UserRole.Checker,
  };

  if (formLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/users"
          className="inline-flex items-center text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Users
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isNewUser ? "Create User" : "Edit User"}</CardTitle>
          <CardDescription>
            {isNewUser
              ? "Create a new user account"
              : "Edit an existing user account"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {!isNewUser && (
                <div className="space-y-2">
                  <Label htmlFor="userCode">User Code</Label>
                  <Input
                    id="userCode"
                    value={user.userCode || "User not found"}
                    readOnly
                    className="bg-gray-100 cursor-not-allowed"
                  />
                </div>
              )}
              {isNewUser && (
                <div className="space-y-2">
                  <Label htmlFor="userCode">User Code </Label>
                  <Input
                    id="userCode"
                    name="userCode"
                    type="number"
                    placeholder="Enter user code"
                    value={formData.userCode}
                    onChange={handleChange}
                    className={errors.userCode ? "border-red-500" : ""}
                  />
                  {errors.userCode && (
                    <p className="text-sm text-red-500">
                      {errors.userCode.message}
                    </p>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="userName">User Name</Label>
                <Input
                  name="userName"
                  placeholder="Enter user name"
                  value={formData.userName}
                  onChange={handleChange}
                  className={errors.userName ? "border-red-500" : ""}
                />
                {errors.userName && (
                  <p className="text-sm text-red-500">
                    {errors.userName.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="fullNames">Full Names</Label>
                <Input
                  name="fullNames"
                  placeholder="Enter full names"
                  value={formData.fullNames}
                  onChange={handleChange}
                  className={errors.fullNames ? "border-red-500" : ""}
                />
                {errors.fullNames && (
                  <p className="text-sm text-red-500">
                    {errors.fullNames.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phoneNo">Phone Number</Label>
                <Input
                  name="phoneNo"
                  placeholder="Enter phone number"
                  value={formData.phoneNo}
                  onChange={handleChange}
                  className={errors.phoneNo ? "border-red-500" : ""}
                />
                {errors.phoneNo && (
                  <p className="text-sm text-red-500">
                    {errors.phoneNo.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  name="email"
                  type="email"
                  placeholder="Enter email"
                  onChange={handleChange}
                  value={formData.email}
                  className={errors.email ? "border-red-500" : ""}
                />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Password</Label>
                <Input
                  name="password"
                  type="password"
                  placeholder="Enter password"
                  onChange={handleChange}
                  value={formData.password}
                  // className={errors.password ? "border-red-500" : ""}
                />
                {/* {errors.email && (
                  <p className="text-sm text-red-500">{errors.email.message}</p>
                )} */}
              </div>

              <div className="space-y-2">
                <Label htmlFor="userStat">Status</Label>

                <Select
                  name="userStat"
                  value={formData.userStat?.toString() || ""}
                  onValueChange={(value) =>
                    handleSelectChange("userStat", Number(value))
                  }
                >
                  <SelectTrigger
                    className={errors.userStat ? "border-red-500" : ""}
                  >
                    <SelectValue
                      placeholder={
                        statusOptions.find(
                          (status) => status.value === user?.userStat
                        )?.label || "Select status"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={UserStatus.Active.toString()}>
                      Active
                    </SelectItem>
                    <SelectItem value={UserStatus.Inactive.toString()}>
                      Inactive
                    </SelectItem>
                    {/* <SelectItem value={UserStatus.PendingApproval.toString()}>
                      Pending Approval
                    </SelectItem>
                    <SelectItem value={UserStatus.Locked.toString()}>
                      Locked
                    </SelectItem>
                    <SelectItem value={UserStatus.Deleted.toString()}>
                      Deleted
                    </SelectItem> */}
                  </SelectContent>
                </Select>

                {errors.userStat && (
                  <p className="text-sm text-red-500">
                    {errors.userStat.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="profileCode">Profile</Label>
                <Controller
                  name="profileCode"
                  control={control}
                  defaultValue={user?.profileCode}
                  rules={{ required: "Profile is required" }}
                  render={({ field }) => (
                    <Select
                      onValueChange={(val) => {
                        const parsed = parseInt(val);
                        field.onChange(parsed);
                        handleSelectChange("profileCode", parsed);
                      }}
                      defaultValue={field.value?.toString() ?? ""}
                    >
                      <SelectTrigger
                        className={errors.profileCode ? "border-red-500" : ""}
                      >
                        <SelectValue
                          placeholder={
                            roleMapping[Number(field.value)]
                              ? roleMapping[Number(field.value)]
                                  .charAt(0)
                                  .toUpperCase() +
                                roleMapping[Number(field.value)].slice(1)
                              : "Select role"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(roleMapping).map(([key, label]) => (
                          <SelectItem key={key} value={key}>
                            {label.charAt(0).toUpperCase() + label.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />

                {errors.profileCode && (
                  <p className="text-sm text-red-500">
                    {errors.profileCode.message}
                  </p>
                )}
              </div>

              {/* Add new nickname field here */}
              <div className="space-y-2">
                <Label htmlFor="fullNames">Nick Name</Label>
                <Input
                  name="nickName"
                  placeholder="Enter Nick Name"
                  value={formData.nickName}
                  onChange={handleChange}
                  className={errors.nickName ? "border-red-500" : ""}
                />
                {errors.fullNames && (
                  <p className="text-sm text-red-500">
                    {errors.nickName.message}
                  </p>
                )}
              </div>
              {/* end */}

              {!isNewUser && (
                <div className="space-y-2">
                  <Label htmlFor="changePwd">Change Password on Login</Label>

                  <Select
                    name="changePwd"
                    value={formData.changePwd?.toString() || ""}
                    onValueChange={(value) =>
                      handleSelectChange("changePwd", value === "true")
                    }
                  >
                    <SelectTrigger
                      className={errors.changePwd ? "border-red-500" : ""}
                    >
                      <SelectValue
                        placeholder={
                          formData.changePwd === true
                            ? "Yes"
                            : formData.changePwd === false
                            ? "No"
                            : "Select option"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Yes</SelectItem>
                      <SelectItem value="false">No</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save
                  </>
                )}
              </Button>
            </form>
          )}
        </CardContent>
        <CardFooter className="flex justify-between items-center">
          <p className="text-sm text-muted-foreground">
            {isNewUser ? "Creating a new user" : "Editing an existing user"}
          </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default UserForm;
