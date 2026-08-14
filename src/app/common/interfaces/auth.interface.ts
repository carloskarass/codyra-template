export interface LoginRequest {
  email: string;
  password: string;
}

export interface PrivateCommunityRef {
  id: string;
  code: string;
  name: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  privateCommunity?: PrivateCommunityRef | null;
}

export interface RefreshResponse {
  accessToken?: string;
  privateCommunity?: PrivateCommunityRef | null;
}

export interface CurrentUser {
  sub: string;
  email: string;
  role: string;
}

export interface MeResponse {
  sub: string;
  email: string;
  role: string;
  privateCommunity?: PrivateCommunityRef | null;
}

export const PermissionAction = {
  Create: 'create',
  Read: 'read',
  Update: 'update',
  Delete: 'delete',
  Manage: 'manage',
  Execute: 'execute',
} as const;
export type PermissionAction = (typeof PermissionAction)[keyof typeof PermissionAction];

export const PermissionResource = {
  Users: 'users',
  Roles: 'roles',
  Permissions: 'permissions',
  Items: 'items',
  Settings: 'settings',
  Uploads: 'uploads',
} as const;
export type PermissionResource = (typeof PermissionResource)[keyof typeof PermissionResource];

export interface PermissionGrant {
  action: string;
  resource: string;
  active: boolean;
  fromOverride?: boolean;
  effect?: 'allow' | 'deny';
  condition?: string | null;
}

export interface MyPermissionsResponse {
  permissions: PermissionGrant[];
}
