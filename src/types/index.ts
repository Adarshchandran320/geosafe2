// src/types/index.ts

export type UserRole = 'STUDENT' | 'TEACHER' | 'PARENT' | 'MANAGEMENT';

export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  role: UserRole;
  createdAt?: number;
  studentId?: string;
  gender?: string;
  dob?: string;
  classId?: string;
  caseHistory?: string;
  linkedStudentEmail?: string;
  linkedParentEmail?: string;
  photoURL?: string;
  editingEnabled?: boolean; // New field for controlling edit permissions
  demographics?: {
    disabilityCategory?: string;
    disabilityPercentage?: string;
    disabilityCertIssueDate?: string;
    disabilityCertValidityDate?: string;
    iqScore?: string;
    hasUdid?: boolean;
    udidNumber?: string;
    hasPension?: boolean;
    hasNiramaya?: boolean;
    legalGuardianship?: string;
  };
}

export interface PendingChange {
  id?: string;
  studentId: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: any; // Firestore Timestamp
  reviewedAt?: any; // Firestore Timestamp
  reviewedBy?: string; // Admin/Teacher ID
  changes: Partial<UserProfile>; // The proposed changes
}

export interface AttendanceRecord {
  id?: string;
  studentId?: string;
  email?: string;
  studentName?: string;
  timestamp: any;
  dateString?: string;
  status: 'PRESENT' | 'ABSENT';
  method?: 'GEOFENCE' | 'MANUAL_BUTTON' | 'MANUAL_VERIFIED';
  location?: {
    latitude: number;
    longitude: number;
  };
}

export interface CampusConfig {
  campusName: string;
  latitude: number;
  longitude: number;
  radius: number;
}