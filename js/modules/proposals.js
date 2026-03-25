import { db, auth } from '../firebase-config.js';
import { collection, addDoc, query, where, getDocs, updateDoc, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

export const submitProposal = async (proposalData) => {
    // Check if freelancer already applied
    const propsRef = collection(db, 'proposals');
    const q = query(propsRef, 
        where("jobId", "==", proposalData.jobId),
        where("freelancerId", "==", auth.currentUser.uid)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
        throw new Error("You have already submitted a proposal for this job.");
    }

    const docRef = await addDoc(propsRef, {
        ...proposalData,
        freelancerId: auth.currentUser.uid,
        status: 'Pending',
        createdAt: new Date().toISOString()
    });
    return docRef.id;
};

export const getFreelancerProposals = async (freelancerId) => {
    const propsRef = collection(db, 'proposals');
    const q = query(propsRef, where("freelancerId", "==", freelancerId));
    const snap = await getDocs(q);
    
    // We need job titles too, so we map them
    const proposals = [];
    for (const d of snap.docs) {
        const prop = { id: d.id, ...d.data() };
        // Fetch job title
        const jobRef = doc(db, 'jobs', prop.jobId);
        const jobSnap = await getDoc(jobRef);
        prop.jobTitle = jobSnap.exists() ? jobSnap.data().title : 'Deleted Job';
        proposals.push(prop);
    }
    return proposals;
};

// Function for Client to view proposals on their jobs
export const getProposalsForJob = async (jobId) => {
    const propsRef = collection(db, 'proposals');
    const q = query(propsRef, where("jobId", "==", jobId));
    const snap = await getDocs(q);
    
    const proposals = [];
    for (const d of snap.docs) {
        const prop = { id: d.id, ...d.data() };
        const userRef = doc(db, 'users', prop.freelancerId);
        const userSnap = await getDoc(userRef);
        prop.freelancerName = userSnap.exists() ? userSnap.data().fullName : 'Unknown Freelancer';
        proposals.push(prop);
    }
    return proposals;
};

export const updateProposalStatus = async (proposalId, status) => {
    const propRef = doc(db, 'proposals', proposalId);
    await updateDoc(propRef, { status });
};
