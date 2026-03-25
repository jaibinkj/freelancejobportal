import { initializeDashboard } from '../dashboard-loader.js';
import { db, auth } from '../firebase-config.js';
import { doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { showToast, toggleLoader } from '../utils.js';

const renderProfile = async (user) => {
    const userData = await initializeDashboard(user);
    if (!userData) return;
    document.getElementById('dashboard-content').classList.remove('hidden');

    // Populate Fields
    document.getElementById('profName').value = userData.fullName;
    document.getElementById('profEmail').value = userData.email;
    document.getElementById('profRole').value = userData.role;

    if (userData.role === 'Freelancer') {
        document.getElementById('freelancerFields').classList.remove('hidden');
        if (userData.skills) {
            document.getElementById('profSkills').value = userData.skills;
        }
    }

    const form = document.getElementById('profileForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        toggleLoader('saveProfileBtn', true);

        const newName = document.getElementById('profName').value.trim();
        const updateData = { fullName: newName };

        if (userData.role === 'Freelancer') {
            updateData.skills = document.getElementById('profSkills').value.trim();
        }

        try {
            await updateDoc(doc(db, 'users', user.uid), updateData);
            document.getElementById('user-name').textContent = newName;
            document.getElementById('user-initial').textContent = newName.charAt(0).toUpperCase();
            showToast('Profile updated successfully!', 'success');
        } catch (error) {
            showToast('Failed to update profile', 'error');
        } finally {
            toggleLoader('saveProfileBtn', false);
        }
    });
};

onAuthStateChanged(auth, (user) => {
    if (user) renderProfile(user);
});
