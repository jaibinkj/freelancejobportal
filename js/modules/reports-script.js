import { initializeDashboard } from '../dashboard-loader.js';
import { db, auth } from '../firebase-config.js';
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { showToast } from '../utils.js';

const renderReports = async (user) => {
    const userData = await initializeDashboard(user);
    if (!userData || userData.role !== 'Admin') return;
    document.getElementById('dashboard-content').classList.remove('hidden');

    try {
        // Fetch all necessary collections simultaneously for performance
        const [usersSnap, jobsSnap, projectsSnap, invoicesSnap] = await Promise.all([
            getDocs(collection(db, 'users')),
            getDocs(collection(db, 'jobs')),
            getDocs(collection(db, 'projects')),
            getDocs(collection(db, 'invoices'))
        ]);

        const users = usersSnap.docs.map(d => d.data());
        const projects = projectsSnap.docs.map(d => d.data());
        const invoices = invoicesSnap.docs.map(d => d.data());

        // Overview Stats
        document.getElementById('rep-jobs').textContent = jobsSnap.size;
        document.getElementById('rep-projects').textContent = projectsSnap.size;
        
        const totalVol = invoices.reduce((sum, curr) => sum + curr.amount, 0);
        document.getElementById('rep-volume').textContent = `$${totalVol.toFixed(2)}`;

        // User Demographics
        document.getElementById('count-clients').textContent = users.filter(u => u.role === 'Client').length;
        document.getElementById('count-freelancers').textContent = users.filter(u => u.role === 'Freelancer').length;
        document.getElementById('count-admins').textContent = users.filter(u => u.role === 'Admin').length;

        // Project Statuses
        document.getElementById('count-prog').textContent = projects.filter(p => p.status === 'In Progress').length;
        document.getElementById('count-rev').textContent = projects.filter(p => p.status === 'Under Review').length;
        document.getElementById('count-comp').textContent = projects.filter(p => p.status === 'Completed').length;

    } catch (error) {
        showToast('Failed to compile reports', 'error');
    }
};

onAuthStateChanged(auth, (user) => {
    if (user) renderReports(user);
});
