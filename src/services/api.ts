import axios from "axios";
import {
  User,
  AddProfileResponse,
  Profile,
  AuditTrail,
  PendingApproval,
  ApprovalStatus,
  UserStatus,
  ProfileStatus,
  LoginResponse,
  ProfileFormData,
  UserResponse,
  UserRole,
} from "@/types";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const roleMapping: { [key: number]: UserRole } = {
  0: UserRole.Admin,
  1: UserRole.Maker,
  2: UserRole.Checker,
};

export const loginUser = async (
  username: string,
  password: string
): Promise<LoginResponse> => {
  try {
    const response = await axiosInstance.post<LoginResponse>("/Auth/login", {
      username,
      password,
    });
    const rawData = response.data;
    const mappedResponse: LoginResponse = {
      token: rawData.token,
      user: rawData.user,
      role: roleMapping[rawData.role] ?? UserRole.Maker,
    };

    console.log("Login was successful:", mappedResponse);
    return mappedResponse;
  } catch (error: any) {
    throw error.response?.data || { message: "Login failed" };
  }
};

export const logAuditTrail = async (data: AuditTrail) => {
  try {
    const response = await axiosInstance.post(
      "/Maintenance/add-audit-trail",
      data
    );
    console.log(response.data);
    return response.data;
  } catch (error: any) {
    console.error(
      "Failed to log audit trail:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const fetchAuditTrails = async (): Promise<AuditTrail[]> => {
  try {
    const response = await axiosInstance.get("/Maintenance/get-audit-trails");
    return response.data;
  } catch (error: any) {
    console.error(
      "Failed to fetch audit trails",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const fetchUsers = async (): Promise<User[]> => {
  try {
    const response = await axiosInstance.get("UserManagement/get-users");
    return response.data;
  } catch (error: any) {
    console.error(
      "Failed to fetch users",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const addProfile = async (
  data: ProfileFormData
): Promise<AddProfileResponse> => {
  try {
    const response = await axiosInstance.post<AddProfileResponse>(
      "UserManagement/add-profile",
      data
    );
    console.log("Profile successfully added:", response.data.message);
    return response.data;
  } catch (error: any) {
    console.error(
      "Failed to add profile",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const getUserById = async (userCode: number): Promise<User> => {
  try {
    const response = await axiosInstance.get<UserResponse>(
      `UserManagement/get-user/${userCode}`
    );
    console.log("User successfully retrieved");
    return response.data.user;
  } catch (error: any) {
    console.error(
      "Failed to fetch the user",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const updateUserz = async (
  userCode: number,
  data: Partial<User>
): Promise<User> => {
  try {
    console.log("Data 4 update", userCode, data);
    const response = await axiosInstance.put(
      `UserManagement/update-user/${userCode}`,
      data
    );
    console.log("User successfully updated");
    console.log(response.data);
    return response.data;
  } catch (error: any) {
    console.error(
      "Failed to update user",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const createUser = async(data:Partial<User>) => {
  try {
    const response = await axiosInstance.post("UserManagement/add-user",data)
    console.log("User created successfully");
    return response.data;
  } catch (error:any){
    console.error("Failed to create user;",error.response?.data || error.message);
  }
  
}

export const fetchProfiles = async(): Promise<Profile[]> => {
  try {
    const response = await axiosInstance.get("UserManagement/get-profiles");
    console.log("Profiles successfully fetched");
    return response.data;
  } catch(error:any){
    console.error("Failed to fetch profiles;",error.response?.data || error.message);
  }
};

export const fetchProfileById = async(profileCode:number): Promise<Profile> => {
  try {
    const response = await axiosInstance.get(`UserManagement/get-profile/${profileCode}`);
    console.log("Profile successfully fetched");
    return response.data
  } catch (error:any){
    console.error("Failed to fetch profile;",error.response?.data || error.message);
  }
};

export const updateProfile = async(profileCode:number,data:Partial<Profile>) => {
  try {
    const response = await axiosInstance.put(`UserManagement/update-profile/${profileCode}`,data);
    console.log("Profile successfully updated");
    return response.data
  } catch (error:any){
    console.error("Failed to update profile;",error.response?.data || error.message);
  }
};

export const createProfile = async(data:Partial<Profile>) => {
  try {
    const response = await axiosInstance.post("UserManagement/add-profile",data);
    console.log("Profile successfully created");
    return response.data
  } catch (error:any) {
    console.error("Failed to create profie;", error.response?.data || error.message);
  }
};

// Mock data
let users: User[] = [
  {
    id: 1,
    userCode: 1001,
    userName: "admin",
    fullNames: "System Administrator",
    phoneNo: "+1234567890",
    email: "admin@bankplus.com",
    userStat: UserStatus.Active,
    profileCode: 1,
    lastLogin: new Date().toISOString(),
    createDate: "2024-01-01T00:00:00Z",
    changePwd: false,
    lastPwdChangeDate: "2024-04-01T00:00:00Z",
    attempts: 0,
    createdBy: 1,
    nickName:"jambaz"
  },
  {
    id: 2,
    userCode: 1002,
    userName: "maker",
    fullNames: "John Maker",
    phoneNo: "+1987654321",
    email: "maker@bankplus.com",
    userStat: UserStatus.Active,
    profileCode: 2,
    lastLogin: new Date().toISOString(),
    createDate: "2024-01-02T00:00:00Z",
    changePwd: false,
    lastPwdChangeDate: "2024-04-02T00:00:00Z",
    attempts: 0,
    createdBy: 1,
    nickName:"jambaz"
  },
  {
    id: 3,
    userCode: 1003,
    userName: "checker",
    fullNames: "Jane Checker",
    phoneNo: "+1567890123",
    email: "checker@bankplus.com",
    userStat: UserStatus.Active,
    profileCode: 3,
    lastLogin: new Date().toISOString(),
    createDate: "2024-01-03T00:00:00Z",
    changePwd: false,
    lastPwdChangeDate: "2024-04-03T00:00:00Z",
    attempts: 0,
    createdBy: 1,
    nickName:"jambaz"
  },
];

let profiles: Profile[] = [
  {
    id: 1,
    profileCode: 1,
    profileName: "Administrator",
    descr: "System Administrator with full access",
    groupMail: "admin@bankplus.com",
    createDate: "2024-01-01T00:00:00Z",
    profileStat: ProfileStatus.Active,
    createdBy: 1,
  },
  {
    id: 2,
    profileCode: 2,
    profileName: "Maker",
    descr: "User who can create and update records",
    groupMail: "makers@bankplus.com",
    createDate: "2024-01-01T00:00:00Z",
    profileStat: ProfileStatus.Active,
    createdBy: 1,
  },
  {
    id: 3,
    profileCode: 3,
    profileName: "Checker",
    descr: "User who can approve or reject changes",
    groupMail: "checkers@bankplus.com",
    createDate: "2024-01-01T00:00:00Z",
    profileStat: ProfileStatus.Active,
    createdBy: 1,
  },
];

let auditTrail: AuditTrail[] = [
  {
    // id: 1,
    userCode: 1001,
    actionDescr: "User login",
    moduleId: 1,
    mdlFunction: "Authentication",
    // auditDate: new Date().toISOString(),
    clntIP: "192.168.1.1",
    location: "Web",
    browser: "Chrome",
    // createdDate: new Date().toISOString(),
    actionDate: new Date().toISOString(),
  },
];

let pendingApprovals: PendingApproval[] = [];
let nextId = { user: 4, profile: 4, audit: 2, approval: 1 };

// API configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
let useApiMode = false; // Set to true when API is configured

// Helper function to add audit trail entry
export const addAuditTrail = async (
  userCode: number,
  actionDescr: string,
  moduleId: number,
  mdlFunction: string,
  location = "Web",
  browser = navigator.userAgent
) => {
  const newAudit: AuditTrail = {
    // id: nextId.audit++,
    userCode,
    actionDescr,
    moduleId,
    mdlFunction,
    // auditDate: new Date().toISOString(),
    clntIP: "127.0.0.1", // Would be server-side in real implementation
    location,
    browser,
    // createdDate: new Date().toISOString(),
    actionDate: new Date().toISOString(),
  };

  auditTrail.push(newAudit);
  return newAudit;
};

// Database connection configuration
export const configureApiMode = (apiUrl: string) => {
  if (apiUrl) {
    useApiMode = true;
    // Configure axios or fetch here if needed
    console.log("API mode enabled with URL:", apiUrl);
  } else {
    useApiMode = false;
    console.log("Using mock data mode");
  }
};

// User related API functions
export const getUsers = async (): Promise<User[]> => {
  if (!useApiMode) {
    // Use mock data
    await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate API delay
    return users.map((user) => ({
      ...user,
      profile: profiles.find((p) => p.profileCode === user.profileCode),
    }));
  }

  try {
    // Replace with actual API call
    const response = await fetch(`${API_BASE_URL}/api/users`);
    if (!response.ok) throw new Error("Failed to fetch users");
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("API Error:", error);
    // Fallback to mock data if API fails
    return users.map((user) => ({
      ...user,
      profile: profiles.find((p) => p.profileCode === user.profileCode),
    }));
  }
};

export const createUserz = async (
  userData: Omit<User, "id" | "createDate">,
  requestedBy: number
): Promise<PendingApproval> => {
  if (!useApiMode) {
    await new Promise((resolve) => setTimeout(resolve, 700));

    // Check if username already exists
    if (
      users.some(
        (u) => u.userName.toLowerCase() === userData.userName.toLowerCase()
      )
    ) {
      throw new Error("Username already exists");
    }

    // Check if email already exists
    if (
      users.some((u) => u.email.toLowerCase() === userData.email.toLowerCase())
    ) {
      throw new Error("Email already in use");
    }

    // Create pending approval
    const pendingApproval: PendingApproval = {
      id: nextId.approval++,
      entityType: "user",
      entityId: -1, // Will be assigned if approved
      action: "create",
      requestedBy,
      requestedOn: new Date().toISOString(),
      status: ApprovalStatus.Pending,
      entityData: JSON.stringify({
        ...userData,
        createDate: new Date().toISOString(),
      }),
    };

    pendingApprovals.push(pendingApproval);

    // Add to audit trail
    await addAuditTrail(
      requestedBy,
      `Requested user creation: ${userData.userName}`,
      2, // User Management Module
      "CreateUser"
    );

    return pendingApproval;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userData, requestedBy }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to create user");
    }

    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

export const updateUser = async (
  id: number,
  userData: Partial<User>,
  requestedBy: number
): Promise<PendingApproval> => {
  if (!useApiMode) {
    await new Promise((resolve) => setTimeout(resolve, 700));

    const existingUser = users.find((u) => u.id === id);
    if (!existingUser) {
      throw new Error("User not found");
    }

    // Check if username is being changed and already exists
    if (
      userData.userName &&
      userData.userName !== existingUser.userName &&
      users.some(
        (u) => u.userName.toLowerCase() === userData.userName!.toLowerCase()
      )
    ) {
      throw new Error("Username already exists");
    }

    // Check if email is being changed and already exists
    if (
      userData.email &&
      userData.email !== existingUser.email &&
      users.some((u) => u.email.toLowerCase() === userData.email.toLowerCase())
    ) {
      throw new Error("Email already in use");
    }

    // Create pending approval
    const pendingApproval: PendingApproval = {
      id: nextId.approval++,
      entityType: "user",
      entityId: id,
      action: "update",
      requestedBy,
      requestedOn: new Date().toISOString(),
      status: ApprovalStatus.Pending,
      entityData: JSON.stringify({
        ...existingUser,
        ...userData,
      }),
    };

    pendingApprovals.push(pendingApproval);

    // Add to audit trail
    await addAuditTrail(
      requestedBy,
      `Requested user update: ${existingUser.userName}`,
      2, // User Management Module
      "UpdateUser"
    );

    return pendingApproval;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/users/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userData, requestedBy }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to update user");
    }

    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

// Profile related API functions
export const getProfiles = async (): Promise<Profile[]> => {
  if (!useApiMode) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return [...profiles];
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/profiles`);
    if (!response.ok) throw new Error("Failed to fetch profiles");
    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    // Fallback to mock data
    return [...profiles];
  }
};

export const getProfileById = async (
  id: number
): Promise<Profile | undefined> => {
  if (!useApiMode) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return profiles.find((p) => p.id === id);
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/profiles/${id}`);
    if (!response.ok) throw new Error("Failed to fetch profile");
    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    // Fallback to mock implementation
    return profiles.find((p) => p.id === id);
  }
};

export const createProfilee = async (
  profileData: Omit<Profile, "id" | "createDate">,
  requestedBy: number
): Promise<PendingApproval> => {
  if (!useApiMode) {
    await new Promise((resolve) => setTimeout(resolve, 700));

    // Check if profile name already exists
    if (
      profiles.some(
        (p) =>
          p.profileName.toLowerCase() === profileData.profileName.toLowerCase()
      )
    ) {
      throw new Error("Profile name already exists");
    }

    // Create pending approval
    const pendingApproval: PendingApproval = {
      id: nextId.approval++,
      entityType: "profile",
      entityId: -1, // Will be assigned if approved
      action: "create",
      requestedBy,
      requestedOn: new Date().toISOString(),
      status: ApprovalStatus.Pending,
      entityData: JSON.stringify({
        ...profileData,
        createDate: new Date().toISOString(),
      }),
    };

    pendingApprovals.push(pendingApproval);

    // Add to audit trail
    await addAuditTrail(
      requestedBy,
      `Requested profile creation: ${profileData.profileName}`,
      3, // Profile Management Module
      "CreateProfile"
    );

    return pendingApproval;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/profiles`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ profileData, requestedBy }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to create profile");
    }

    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

export const updateProfilez = async (
  id: number,
  profileData: Partial<Profile>,
  requestedBy: number
): Promise<PendingApproval> => {
  if (!useApiMode) {
    await new Promise((resolve) => setTimeout(resolve, 700));

    const existingProfile = profiles.find((p) => p.id === id);
    if (!existingProfile) {
      throw new Error("Profile not found");
    }

    // Check if profile name is being changed and already exists
    if (
      profileData.profileName &&
      profileData.profileName !== existingProfile.profileName &&
      profiles.some(
        (p) =>
          p.profileName.toLowerCase() === profileData.profileName!.toLowerCase()
      )
    ) {
      throw new Error("Profile name already exists");
    }

    // Create pending approval
    const pendingApproval: PendingApproval = {
      id: nextId.approval++,
      entityType: "profile",
      entityId: id,
      action: "update",
      requestedBy,
      requestedOn: new Date().toISOString(),
      status: ApprovalStatus.Pending,
      entityData: JSON.stringify({
        ...existingProfile,
        ...profileData,
      }),
    };

    pendingApprovals.push(pendingApproval);

    // Add to audit trail
    await addAuditTrail(
      requestedBy,
      `Requested profile update: ${existingProfile.profileName}`,
      3, // Profile Management Module
      "UpdateProfile"
    );

    return pendingApproval;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/profiles/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ profileData, requestedBy }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to update profile");
    }

    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

// Approval related API functions
export const getPendingApprovals = async (): Promise<PendingApproval[]> => {
  if (!useApiMode) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return pendingApprovals.filter(
      (pa) => pa.status === ApprovalStatus.Pending
    );
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/approvals`);
    if (!response.ok) throw new Error("Failed to fetch pending approvals");
    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    // Fallback to mock data
    return pendingApprovals.filter(
      (pa) => pa.status === ApprovalStatus.Pending
    );
  }
};

export const approveRequest = async (
  id: number,
  approvedBy: number
): Promise<void> => {
  if (!useApiMode) {
    await new Promise((resolve) => setTimeout(resolve, 700));

    const approval = pendingApprovals.find(
      (pa) => pa.id === id && pa.status === ApprovalStatus.Pending
    );
    if (!approval) {
      throw new Error("Pending approval not found or already processed");
    }

    // Check that approver is not the same as requester (maker-checker principle)
    if (approval.requestedBy === approvedBy) {
      throw new Error("You cannot approve your own request");
    }

    // Update approval status
    approval.status = ApprovalStatus.Approved;
    approval.approvedBy = approvedBy;
    approval.approvedOn = new Date().toISOString();

    const entityData = JSON.parse(approval.entityData);

    // Process the approval based on entity type and action
    if (approval.entityType === "user") {
      if (approval.action === "create") {
        // Create new user
        const newUser: User = {
          ...entityData,
          id: nextId.user++,
        };
        users.push(newUser);
      } else if (approval.action === "update") {
        // Update existing user
        const index = users.findIndex((u) => u.id === approval.entityId);
        if (index !== -1) {
          users[index] = { ...users[index], ...entityData };
        }
      }
    } else if (approval.entityType === "profile") {
      if (approval.action === "create") {
        // Create new profile
        const newProfile: Profile = {
          ...entityData,
          id: nextId.profile++,
        };
        profiles.push(newProfile);
      } else if (approval.action === "update") {
        // Update existing profile
        const index = profiles.findIndex((p) => p.id === approval.entityId);
        if (index !== -1) {
          profiles[index] = { ...profiles[index], ...entityData };
        }
      }
    }

    // Add to audit trail
    await addAuditTrail(
      approvedBy,
      `Approved ${approval.entityType} ${approval.action} request`,
      approval.entityType === "user" ? 2 : 3, // Module ID
      `Approve${approval.entityType === "user" ? "User" : "Profile"}${
        approval.action === "create" ? "Creation" : "Update"
      }`
    );
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/approvals/${id}/approve`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ approvedBy }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to approve request");
    }
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

export const rejectRequest = async (
  id: number,
  approvedBy: number,
  rejectionReason: string
): Promise<void> => {
  if (!useApiMode) {
    await new Promise((resolve) => setTimeout(resolve, 700));

    const approval = pendingApprovals.find(
      (pa) => pa.id === id && pa.status === ApprovalStatus.Pending
    );
    if (!approval) {
      throw new Error("Pending approval not found or already processed");
    }

    // Update approval status
    approval.status = ApprovalStatus.Rejected;
    approval.approvedBy = approvedBy;
    approval.approvedOn = new Date().toISOString();
    approval.rejectionReason = rejectionReason;

    // Add to audit trail
    await addAuditTrail(
      approvedBy,
      `Rejected ${approval.entityType} ${approval.action} request: ${rejectionReason}`,
      approval.entityType === "user" ? 2 : 3, // Module ID
      `Reject${approval.entityType === "user" ? "User" : "Profile"}${
        approval.action === "create" ? "Creation" : "Update"
      }`
    );
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/approvals/${id}/reject`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ approvedBy, rejectionReason }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to reject request");
    }
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

// Audit trail related API functions
export const getAuditTrail = async (filters?: {
  userCode?: number;
  moduleId?: number;
  fromDate?: string;
  toDate?: string;
}): Promise<AuditTrail[]> => {
  if (!useApiMode) {
    await new Promise((resolve) => setTimeout(resolve, 500));

    let filtered = [...auditTrail];

    if (filters) {
      if (filters.userCode !== undefined) {
        filtered = filtered.filter((a) => a.userCode === filters.userCode);
      }

      if (filters.moduleId !== undefined) {
        filtered = filtered.filter((a) => a.moduleId === filters.moduleId);
      }

      if (filters.fromDate) {
        const fromDate = new Date(filters.fromDate).getTime();
        filtered = filtered.filter(
          (a) => new Date(a.actionDate || "").getTime() >= fromDate
        );
      }

      if (filters.toDate) {
        const toDate = new Date(filters.toDate).getTime();
        filtered = filtered.filter(
          (a) => new Date(a.actionDate || "").getTime() <= toDate
        );
      }
    }

    // Sort by date descending (newest first)
    return filtered.sort(
      (a, b) =>
        new Date(b.actionDate || "").getTime() -
        new Date(a.actionDate || "").getTime()
    );
  }

  try {
    const queryParams = new URLSearchParams(filters as Record<string, string>);
    const response = await fetch(
      `${API_BASE_URL}/api/audit-trail?${queryParams.toString()}`
    );
    if (!response.ok) throw new Error("Failed to fetch audit trail");
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("API Error:", error);
    return [];
  }
};
