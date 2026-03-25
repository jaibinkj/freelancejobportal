import { db, auth } from '../firebase-config.js';
import { collection, addDoc, query, where, getDocs, updateDoc, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { updateProposalStatus } from './proposals.js';
import { updateJobStatus } from './jobs.js';

// Convert a successful proposal into an active project
export const createProjectFromProposal = async (proposalId) => {
    // 1. Get the proposal
    const propRef = doc(db, 'proposals', proposalId);
    const propSnap = await getDoc(propRef);
    if (!propSnap.exists()) throw new Error("Proposal not found");
    const proposal = propSnap.data();

    // 2. Get the job to verify client
    const jobRef = doc(db, 'jobs', proposal.jobId);
    const jobSnap = await getDoc(jobRef);
    if (!jobSnap.exists()) throw new Error("Job not found");
    const job = jobSnap.data();

    if (job.clientId !== auth.currentUser.uid) {
        throw new Error("Unauthorized");
    }

    // 3. Create the project
    const projectsRef = collection(db, 'projects');
    const docRef = await addDoc(projectsRef, {
        jobId: proposal.jobId,
        clientId: job.clientId,
        freelancerId: proposal.freelancerId,
        proposalId: proposalId,
        bidAmount: proposal.bidAmount,
        status: 'In Progress',
        submissionUrl: null,
        notes: null,
        createdAt: new Date().toISOString()
    });

    // 4. Update Proposal and Job status
    await updateProposalStatus(proposalId, 'Accepted');
    await updateJobStatus(proposal.jobId, 'Closed');

    return docRef.id;
};

// Reject a proposal
export const rejectProposal = async (proposalId) => {
    await updateProposalStatus(proposalId, 'Rejected');
};

// Fetch client projects
export const getClientProjects = async (clientId) => {
    const projRef = collection(db, 'projects');
    const q = query(projRef, where("clientId", "==", clientId));
    const snap = await getDocs(q);
    
    return await enrichProjects(snap.docs);
};

// Fetch freelancer projects
export const getFreelancerProjects = async (freelancerId) => {
    const projRef = collection(db, 'projects');
    const q = query(projRef, where("freelancerId", "==", freelancerId));
    const snap = await getDocs(q);
    
    return await enrichProjects(snap.docs);
};

// Helper: attach job titles and user names
const enrichProjects = async (docs) => {
    const projects = [];
    for (const d of docs) {
        const p = { id: d.id, ...d.data() };
        
        // Fetch relations
        const jobDoc = await getDoc(doc(db, 'jobs', p.jobId));
        p.jobTitle = jobDoc.exists() ? jobDoc.data().title : 'Unknown Job';

        const clientDoc = await getDoc(doc(db, 'users', p.clientId));
        p.clientName = clientDoc.exists() ? clientDoc.data().fullName : 'Unknown';

        const freeDoc = await getDoc(doc(db, 'users', p.freelancerId));
        p.freelancerName = freeDoc.exists() ? freeDoc.data().fullName : 'Unknown';
        
        projects.push(p);
    }
    return projects;
};

export const updateProjectStatus = async (projectId, status, extraData = {}) => {
    const pRef = doc(db, 'projects', projectId);
    await updateDoc(pRef, { status, ...extraData });
};
