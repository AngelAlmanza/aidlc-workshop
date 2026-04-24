import { Role } from '@prisma/client';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  requiresPasswordChange: boolean;
  createdAt: Date;
}

export interface SessionResponse {
  token: string;
  expiresAt: string;
  user: UserProfile;
  requiresPasswordChange: boolean;
}

export function toUserProfile(user: {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  requiresPasswordChange: boolean;
  createdAt: Date;
}): UserProfile {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    active: user.active,
    requiresPasswordChange: user.requiresPasswordChange,
    createdAt: user.createdAt,
  };
}
