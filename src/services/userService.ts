// src/services/userService.ts
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebaseConfig';
import { UserProfile } from '../types';

// 1. Fetch all users with role 'STUDENT'
export const getAllStudents = async (): Promise<UserProfile[]> => {
  try {
    const q = query(collection(db, "users"), where("role", "==", "STUDENT"));
    const querySnapshot = await getDocs(q);
    
    const students: UserProfile[] = [];
    querySnapshot.forEach((doc) => {
      students.push(doc.data() as UserProfile);
    });
    
    return students;
  } catch (error) {
    console.error("Error fetching students:", error);
    throw error;
  }
};

// 2. Update specific fields (e.g., Case History)
export const updateStudentProfile = async (uid: string, data: Partial<UserProfile>) => {
  try {
    const userRef = doc(db, "users", uid);
    await updateDoc(userRef, data);
  } catch (error) {
    console.error("Error updating student:", error);
    throw error;
  }
};

// 3. Fetch all Teachers
export const getAllTeachers = async (): Promise<UserProfile[]> => {
  try {
    const q = query(collection(db, "users"), where("role", "==", "TEACHER"));
    const querySnapshot = await getDocs(q);
    
    const teachers: UserProfile[] = [];
    querySnapshot.forEach((doc) => {
      teachers.push(doc.data() as UserProfile);
    });
    return teachers;
  } catch (error) {
    console.error("Error fetching teachers:", error);
    throw error;
  }
};

// 4. Fetch all Parents (We will assume role is 'PARENT' - you might need to add this to types)
export const getAllParents = async (): Promise<UserProfile[]> => {
  try {
    // Note: Ensure you have 'PARENT' in your UserRole type or use string check
    const q = query(collection(db, "users"), where("role", "==", "PARENT")); 
    // If you haven't added PARENT to UserRole yet, this query simply looks for the string "PARENT"
    const querySnapshot = await getDocs(q);
    
    const parents: UserProfile[] = [];
    querySnapshot.forEach((doc) => {
      parents.push(doc.data() as UserProfile);
    });
    return parents;
  } catch (error) {
    console.error("Error fetching parents:", error);
    throw error;
  }
};