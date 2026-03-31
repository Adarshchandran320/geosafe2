import { collection, doc, addDoc, updateDoc, getDocs, query, where, orderBy, getDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from './firebaseConfig';
import { UserProfile, PendingChange } from '../types';

// ==========================================
// STUDENT ACTIONS
// ==========================================

/**
 * Uploads a profile photo to Firebase Storage and returns the download URL.
 */
export const uploadProfilePhoto = async (studentId: string, imageUri: string): Promise<string> => {
  try {
    const response = await fetch(imageUri);
    const blob = await response.blob();
    
    // Store in profilePhotos directory
    const photoRef = ref(storage, `profilePhotos/${studentId}.jpg`);
    await uploadBytes(photoRef, blob);
    
    const downloadURL = await getDownloadURL(photoRef);
    return downloadURL;
  } catch (error) {
    console.error("Error uploading profile photo:", error);
    throw error;
  }
};

/**
 * Submits a change request to the pendingChanges collection.
 */
export const requestProfileUpdate = async (studentId: string, changes: Partial<UserProfile>): Promise<void> => {
  try {
    const pendingChangesRef = collection(db, 'pendingChanges');
    
    const newChange: PendingChange = {
      studentId,
      status: 'pending',
      requestedAt: new Date(),
      changes
    };
    
    await addDoc(pendingChangesRef, newChange);
  } catch (error) {
    console.error("Error requesting profile update:", error);
    throw error;
  }
};

// ==========================================
// ADMIN / TEACHER ACTIONS
// ==========================================

/**
 * Fetches all pending change requests.
 */
export const getPendingChanges = async (): Promise<PendingChange[]> => {
  try {
    const q = query(
      collection(db, 'pendingChanges'),
      where('status', '==', 'pending'),
      orderBy('requestedAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PendingChange));
  } catch (error) {
    console.error("Error fetching pending changes:", error);
    throw error;
  }
};

/**
 * Approves a pending change request.
 * Updates the user's profile and marks the request as approved.
 */
export const approveChangeRequest = async (requestId: string, studentId: string, changes: Partial<UserProfile>, reviewerId: string): Promise<void> => {
  try {
    // 1. Update the actual user doc
    const userRef = doc(db, 'users', studentId);
    await updateDoc(userRef, changes);
    
    // 2. Mark the request as approved
    const requestRef = doc(db, 'pendingChanges', requestId);
    await updateDoc(requestRef, {
      status: 'approved',
      reviewedAt: new Date(),
      reviewedBy: reviewerId
    });
  } catch (error) {
    console.error("Error approving change request:", error);
    throw error;
  }
};

/**
 * Rejects a pending change request.
 */
export const rejectChangeRequest = async (requestId: string, reviewerId: string): Promise<void> => {
  try {
    const requestRef = doc(db, 'pendingChanges', requestId);
    await updateDoc(requestRef, {
      status: 'rejected',
      reviewedAt: new Date(),
      reviewedBy: reviewerId
    });
  } catch (error) {
    console.error("Error rejecting change request:", error);
    throw error;
  }
};

/**
 * Toggles a student's ability to edit their profile.
 */
export const toggleStudentEditingPermission = async (studentId: string, editingEnabled: boolean): Promise<void> => {
  try {
    const userRef = doc(db, 'users', studentId);
    await updateDoc(userRef, { editingEnabled });
  } catch (error) {
    console.error("Error toggling edit permission:", error);
    throw error;
  }
};

/**
 * Removes a student's profile photo from storage and clears the URL from their doc.
 */
export const removeStudentPhoto = async (studentId: string): Promise<void> => {
  try {
    // 1. Remove from Storage
    const photoRef = ref(storage, `profilePhotos/${studentId}.jpg`);
    try {
      await deleteObject(photoRef);
    } catch (storageError: any) {
      // Ignore object-not-found, maybe it was already deleted or doesn't exist
      if (storageError.code !== 'storage/object-not-found') {
        throw storageError;
      }
    }

    // 2. Clear photoURL from User doc
    const userRef = doc(db, 'users', studentId);
    await updateDoc(userRef, { photoURL: null });
  } catch (error) {
    console.error("Error removing student photo:", error);
    throw error;
  }
};
