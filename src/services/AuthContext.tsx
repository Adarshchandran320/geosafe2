// src/services/AuthContext.tsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import { auth, db } from './firebaseConfig';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut, // 1. Alias this to avoid naming conflict
  onAuthStateChanged
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { UserProfile, UserRole } from '../types';

interface AuthContextData {
  user: UserProfile | null;
  loading: boolean;
  signIn: (email: string, pass: string) => Promise<void>;
  signUp: (
    email: string,
    pass: string,
    name: string,
    role: UserRole,
    studentId?: string,
    gender?: string,
    dob?: string
  ) => Promise<void>;
  signOut: () => Promise<void>; // 2. FIXED: Renamed 'logout' to 'signOut'
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Listen for Auth Changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        console.log("✅ Auth Detected User:", firebaseUser.uid);

        try {
          // Attempt to fetch profile from Firestore
          const docRef = doc(db, "users", firebaseUser.uid);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            console.log("✅ Profile Loaded from DB");
            setUser(docSnap.data() as UserProfile);
          } else {
            console.warn("⚠️ User has no profile in DB. Using Fallback.");
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email || "",
              role: 'STUDENT',
              fullName: "Student",
              createdAt: Date.now()
            });
          }
        } catch (error) {
          console.error("DB Error (Client Offline). Forcing Login anyway.");
          // Fallback for offline usage
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email || "",
            role: 'STUDENT',
            fullName: "Student (Offline)",
            createdAt: Date.now()
          });
        }
      } else {
        console.log("No User Logged In");
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const signIn = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const signUp = async (
    email: string,
    pass: string,
    name: string,
    role: UserRole,
    studentId?: string,
    gender?: string,
    dob?: string
  ) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    const uid = userCredential.user.uid;

    const newProfile: UserProfile = {
      uid,
      email,
      fullName: name,
      role,
      createdAt: Date.now(),
    };

    if (studentId) newProfile.studentId = studentId;
    if (gender) newProfile.gender = gender;
    if (dob) newProfile.dob = dob;

    setUser(newProfile);
    try {
      await setDoc(doc(db, "users", uid), newProfile);
    } catch (e) {
      console.warn("Could not save profile to DB (Offline?), but continuing locally.");
    }
    // 4. Force update state to ensure correct role is set (overriding any race conditions from onAuthStateChange)
    setUser(newProfile);
    setLoading(false);
  };

  // 3. FIXED: implementation uses 'signOut'
  const signOut = async () => {
    await firebaseSignOut(auth);
    setUser(null);
  };

  return (
    // 4. FIXED: value exposes 'signOut'
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);