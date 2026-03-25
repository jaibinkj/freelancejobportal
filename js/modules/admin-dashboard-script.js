import { initializeDashboard } from '../dashboard-loader.js';
import { db, auth } from '../firebase-config.js';
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const renderAdminDashboard = async (user) => {
    const userData = await initializeDashboard(user);
    if (!userData || userData.role !== 'Admin') return;
    document.getElementById('dashboard-content').classList.remove('hidden');

    try {
        const [usersSnap, jobsSnap, projectsSnap] = await Promise.all([
            getDocs(collection(db, 'users')),
            getDocs(collection(db, 'jobs')),
            getDocs(collection(db, 'projects'))
        ]);

        document.getElementById('stat-total-users').textContent = usersSnap.size;
        document.getElementById('stat-total-jobs').textContent = jobsSnap.size;
        
        const activeProjects = projectsSnap.docs.filter(d => d.data().status === 'In Progress' || d.data().status === 'Under Review').length;
        document.getElementById('stat-active-projects').textContent = activeProjects;

    } catch (error) {
        console.error("Admin dash error:", error);
    }
};

onAuthStateChanged(auth, (user) => {
    if (user) renderAdminDashboard(user);
});
