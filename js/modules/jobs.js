import { db, auth } from '../firebase-config.js';
import { collection, addDoc, query, where, getDocs, doc, deleteDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Jobs Services
export const createJob = async (jobData) => {
    try {
        const jobsRef = collection(db, 'jobs');
        const docRef = await addDoc(jobsRef, {
            ...jobData,
            clientId: auth.currentUser.uid,
            status: 'Open',
            createdAt: new Date().toISOString()
        });
        return docRef.id;
    } catch (error) {
        throw error;
    }
};

export const getClientJobs = async (clientId) => {
    const jobsRef = collection(db, 'jobs');
    const q = query(jobsRef, where("clientId", "==", clientId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const deleteJob = async (jobId) => {
    const jobRef = doc(db, 'jobs', jobId);
    await deleteDoc(jobRef);
};

export const updateJobStatus = async (jobId, status) => {
    const jobRef = doc(db, 'jobs', jobId);
    await updateDoc(jobRef, { status });
};

export const getAllOpenJobs = async () => {
    const jobsRef = collection(db, 'jobs');
    const q = query(jobsRef, where("status", "==", "Open"));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};
