import { db } from '../firebase-config.js';
import { collection, addDoc, query, where, getDocs, updateDoc, doc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

export const createInvoice = async (project) => {
    const invRef = collection(db, 'invoices');
    await addDoc(invRef, {
        projectId: project.id,
        clientId: project.clientId,
        freelancerId: project.freelancerId,
        projectTitle: project.jobTitle,
        amount: project.bidAmount,
        status: 'Unpaid',
        createdAt: new Date().toISOString()
    });
};

export const getClientInvoices = async (clientId) => {
    const invRef = collection(db, 'invoices');
    const q = query(invRef, where("clientId", "==", clientId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const getFreelancerEarnings = async (freelancerId) => {
    const invRef = collection(db, 'invoices');
    const q = query(invRef, where("freelancerId", "==", freelancerId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const markInvoicePaid = async (invoiceId) => {
    const invRef = doc(db, 'invoices', invoiceId);
    await updateDoc(invRef, { status: 'Paid' });
};

// Admin func
export const getAllInvoices = async () => {
    const snap = await getDocs(collection(db, 'invoices'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};
