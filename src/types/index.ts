
export enum UserStatus {
  Inactive = 0,
  Active = 1,
  PendingApproval = 2,
  Locked = 3,
  Deleted = 4
}

export enum ProfileStatus {
  Inactive = 0,
  Active = 1,
  PendingApproval = 2,
  Deleted = 3
}

export interface User {
  id: number;
  userCode: number;
  userName: string;
  fullNames: string;
  phoneNo: string;
  email: string;
  userStat: UserStatus;
  profileCode: number;
  lastLogin: string;
  createDate: string;
  changePwd: boolean;
  lastPwdChangeDate: string;
  attempts: number;
  createdBy: number;
  profile?: Profile;
  nickName:string;
}

export interface UserResponse{
  user:User;
}

export interface Profile {
  id: number;
  profileCode: number;
  profileName: string;
  descr: string;
  groupMail: string | null;
  createDate: string;
  profileStat: ProfileStatus;
  createdBy: number | null;
}

export interface ProfileFormData {
  profileCode: number;
  profileName: string;
  descr: string;
  groupMail: string;
  profileStat: number;
  createdBy:number;
  createDate:string;
}

export interface AddProfileResponse {
  message: string;
  profile: Profile;
}


export interface AuditTrail {
  userCode: number;
  actionDescr: string;
  moduleId: number;
  mdlFunction: string;
  clntIP: string;
  location: string;
  browser: string | null;
  actionDate: string;
}

export interface Menu {
  id: number;
  menuCode: number;
  menuName: string;
  actionName: string;
  controller: string;
  iconName: string;
  menuLevel: number | null;
  parentId: number | null;
  orderBy: number | null;
  statusId: number | null;
}

export enum ApprovalStatus {
  Pending = 0,
  Approved = 1,
  Rejected = 2
}

export interface PendingApproval {
  id: number;
  entityType: 'user' | 'profile';
  entityId: number;
  action: 'create' | 'update' | 'delete';
  requestedBy: number;
  requestedOn: string;
  status: ApprovalStatus;
  approvedBy?: number;
  approvedOn?: string;
  rejectionReason?: string;
  entityData: string; // JSON stringified data
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
  role: UserRole;
}

export enum UserRole {
  Maker = 'maker',
  Checker = 'checker',
  Admin = 'admin'
}

export interface AuthUser {
  user: User;
  role: UserRole;
  token: string;
}
