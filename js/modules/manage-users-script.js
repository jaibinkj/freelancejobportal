import { initializeDashboard } from '../dashboard-loader.js';
import { db, auth } from '../firebase-config.js';
import { collection, getDocs, doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { showToast } from '../utils.js';

let allUsers = [];

const renderUsers = (searchTerm = '') => {
    const tbody = document.getElementById('users-table');
    const filtered = allUsers.filter(u => 
        u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6"><div class="empty-state"><p>No users found.</p></div></td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(u => `
        <tr>
            <td class="font-bold">${u.fullName} ${u.userId === auth.currentUser.uid ? ' (You)' : ''}</td>
            <td>${u.email}</td>
            <td><span class="badge ${u.role === 'Admin' ? 'closed' : u.role === 'Client' ? 'open' : 'in-progress'}">${u.role}</span></td>
            <td>${new Date(u.createdAt).toLocaleDateString()}</td>
            <td><span class="badge ${u.status === 'Blocked' ? 'rejected' : 'success'}">${u.status || 'Active'}</span></td>
            <td>
                ${u.userId !== auth.currentUser.uid && u.role !== 'Admin' ? `
                    <button class="btn btn-outline" style="padding: 0.25rem 0.5rem; font-size: 0.75rem; color: ${u.status === 'Blocked' ? 'var(--success)' : 'var(--danger)'}; border-color: currentColor;" 
                        onclick="window.toggleUserStatus('${u.userId}', '${u.status}')">
                        ${u.status === 'Blocked' ? '<i class="fa-solid fa-unlock"></i> Unblock' : '<i class="fa-solid fa-ban"></i> Block'}
                    </button>
                ` : '<span class="text-muted text-sm italic">N/A</span>'}
            </td>
        </tr>
    `).join('');
};

const renderManageUsers = async (user) => {
    const userData = await initializeDashboard(user);
    if (!userData || userData.role !== 'Admin') return;
    document.getElementById('dashboard-content').classList.remove('hidden');

    try {
        const snap = await getDocs(collection(db, 'users'));
        allUsers = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        renderUsers();
    } catch (error) {
        showToast('Failed to load users', 'error');
    }

    document.getElementById('searchUsers').addEventListener('input', (e) => renderUsers(e.target.value));
};

window.toggleUserStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'Blocked' ? 'Active' : 'Blocked';
    try {
        await updateDoc(doc(db, 'users', userId), { status: newStatus });
        const u = allUsers.find(x => x.userId === userId);
        if(u) u.status = newStatus;
        renderUsers(document.getElementById('searchUsers').value);
        showToast(`User ${newStatus.toLowerCase()} successfully`, 'success');
    } catch (error) {
        showToast('Failed to update status', 'error');
    }
};

onAuthStateChanged(auth, (user) => {
    if (user) renderManageUsers(user);
});
