/**
 * storage.ts — Internal types for localStorage models.
 * These extend the public types with passwordHash and other internal fields.
 */

import type { LawyerStatus, UserRole } from "./index";

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: UserRole;
  phone?: string;
  createdAt: number;
  isFirstLogin?: boolean;
  lawyerStatus?: LawyerStatus;
}

export interface Lawyer {
  id: string;
  userId: string;
  email: string;
  name: string;
  passwordHash: string;
  role: "Lawyer";
  specialization: string;
  barNumber: string;
  barCouncilId?: string;
  experience: string;
  status: LawyerStatus;
  phone?: string;
  isFirstLogin?: boolean;
  casesHandled: number;
  createdAt: number;
  bio?: string;
  rejectionReason?: string;
}

export interface StoredSession {
  userId: string;
  token: string;
  expiresAt: number;
  role: UserRole;
}
