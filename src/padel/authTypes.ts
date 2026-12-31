export type AccessStatus = 'pending' | 'approved' | 'revoked';
export type UserRole = 'super_admin' | 'member';

export interface UserAccessRecord {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: UserRole;
  status: AccessStatus;
  createdAtMs: number;
  updatedAtMs: number;
  lastLoginAtMs: number;
}

export interface PreauthorizedEmailRecord {
  id: string;
  email: string;
  addedBy: string;
  note: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export type AccessGateState =
  | 'initializing'
  | 'unauthenticated'
  | 'guest'
  | 'checking_profile'
  | 'pending'
  | 'revoked'
  | 'authorized';

export interface AuthUserSummary {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  emailVerified: boolean;
}
