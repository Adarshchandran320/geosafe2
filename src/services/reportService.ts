// src/services/reportService.ts
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from './firebaseConfig';
import { getTodayDateString } from '../utils/timeUtils';

export interface DashboardStats {
  totalStudents: number;
  presentToday: number;
  attendanceRate: number; // e.g., 0.85 for 85%
  totalIncidents: number;
  recentIncidents: IncidentReport[];
}

export interface IncidentReport {
  id: string;
  title: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  date: string;
  status: 'OPEN' | 'RESOLVED';
}

export const getManagementReport = async (): Promise<DashboardStats> => {
  try {
    // 0. Fetch Total Students Count
    const usersQ = query(collection(db, "users"), where("role", "==", "STUDENT"));
    const usersSnap = await getDocs(usersQ);
    const totalStudents = usersSnap.size || 25; // Default to 25 if DB empty

    // 1. Calculate Attendance Stats (Real Data)
    const todayStr = getTodayDateString();
    const q = query(collection(db, "attendance"), where("dateString", "==", todayStr));
    const querySnapshot = await getDocs(q);

    const presentCount = querySnapshot.size;
    const rate = totalStudents > 0 ? presentCount / totalStudents : 0;

    // 2. Safety Incidents (Cleared based on user feedback)
    const mockIncidents: IncidentReport[] = [];

    return {
      totalStudents,
      presentToday: presentCount,
      attendanceRate: rate,
      totalIncidents: mockIncidents.length,
      recentIncidents: mockIncidents
    };

  } catch (error) {
    console.error("Error generating report:", error);
    throw error;
  }
};