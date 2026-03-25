import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { showToast } from './utils.js';

// Configuration for role-based navigation loops
const navConfig = {
    Client: [
        { name: 'Dashboard', path: 'client.html', icon: 'fa-chart-pie' },
        { name: 'Post Job', path: 'post-job.html', icon: 'fa-plus-circle' },
        { name: 'Manage Jobs', path: 'manage-jobs.html', icon: 'fa-briefcase' },
        { name: 'My Projects', path: 'client-projects.html', icon: 'fa-list-check' },
        { name: 'Invoices', path: 'invoices.html', icon: 'fa-file-invoice-dollar' },
        { name: 'Profile', path: 'profile.html', icon: 'fa-id-badge' }
    ],
    Freelancer: [
        { name: 'Dashboard', path: 'freelancer.html', icon: 'fa-house' },
        { name: 'Browse Jobs', path: 'browse-jobs.html', icon: 'fa-magnifying-glass' },
        { name: 'My Proposals', path: 'proposals.html', icon: 'fa-paper-plane' },
        { name: 'My Projects', path: 'freelancer-projects.html', icon: 'fa-laptop-code' },
        { name: 'Earnings', path: 'earnings.html', icon: 'fa-wallet' },
        { name: 'Profile', path: 'profile.html', icon: 'fa-id-badge' }
    ],
    Admin: [
        { name: 'Dashboard', path: 'admin.html', icon: 'fa-gauge-high' },
        { name: 'Manage Users', path: 'manage-users.html', icon: 'fa-users-gear' },
        { name: 'Manage Categories', path: 'manage-categories.html', icon: 'fa-tags' },
        { name: 'Reports', path: 'reports.html', icon: 'fa-chart-column' },
        { name: 'Profile', path: 'profile.html', icon: 'fa-id-badge' }
    ]
};

export const initializeDashboard = async (user) => {
    try {
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (!userDoc.exists()) {
            await signOut(auth);
            window.location.href = '../index.html';
            return null;
        }

        const userData = userDoc.data();

        if (userData.status === 'Blocked') {
            await signOut(auth);
            window.location.href = '../index.html';
            return null;
        }

        // Apply UI Elements
        document.getElementById('user-name').textContent = userData.fullName;
        document.getElementById('user-role').textContent = userData.role;
        document.getElementById('user-initial').textContent = userData.fullName.charAt(0).toUpperCase();

        const contentParams = document.getElementById('content-area');
        if (contentParams) contentParams.classList.add('fade-in');

        // Render Nav Links dynamically
        const navContainer = document.getElementById('sidebar-nav');
        if (navContainer) {
            navContainer.innerHTML = ''; // Keep it clean
            const currPath = window.location.pathname.split('/').pop();

            navConfig[userData.role].forEach(link => {
                const isActive = currPath === link.path;
                const a = document.createElement('a');
                a.href = link.path;
                a.className = `nav-item ${isActive ? 'active' : ''}`;
                
                a.innerHTML = `
                    <i class="fa-solid ${link.icon}"></i>
                    <span>${link.name}</span>
                `;
                navContainer.appendChild(a);

                if (isActive) {
                    const topTitle = document.getElementById('page-title');
                    if (topTitle) topTitle.textContent = link.name;
                }
            });
        }

        // Handle Logout Button
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                await signOut(auth);
                window.location.href = '../index.html';
            });
        }

        // Remove Page Loader
        const loader = document.getElementById('page-loader');
        if (loader) loader.classList.add('hidden');

        return userData;

    } catch (error) {
        console.error("Dashboard Config Error Data:", error);
    }
};
