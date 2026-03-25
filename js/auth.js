import { auth, db } from './firebase-config.js';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { showToast, toggleLoader } from './utils.js';

// Route users to their respective dashboards
export const navigateToDashboard = (role) => {
    const roleSlug = role.toLowerCase();
    window.location.href = `dashboard/${roleSlug}.html`;
};

// Handle Registration
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const fullName = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const role = document.getElementById('role').value;

        if (!fullName || !email || !password || !role) {
            showToast('Please fill in all fields', 'error');
            return;
        }

        toggleLoader('registerBtn', true);

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Save user role and data to Firestore
            await setDoc(doc(db, "users", user.uid), {
                userId: user.uid,
                fullName: fullName,
                email: email,
                role: role,
                status: 'Active',
                createdAt: new Date().toISOString()
            });

            showToast('Account created successfully!', 'success');
            setTimeout(() => {
                navigateToDashboard(role);
            }, 1000);

        } catch (error) {
            console.error(error);
            showToast(error.message, 'error');
            toggleLoader('registerBtn', false);
        }
    });
}

// Handle Login
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        if (!email || !password) {
            showToast('Please enter email and password', 'error');
            return;
        }

        toggleLoader('loginBtn', true);

        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Fetch role from Firestore
            const docRef = doc(db, "users", user.uid);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const userData = docSnap.data();
                if(userData.status === 'Blocked') {
                    await signOut(auth);
                    showToast('This account has been blocked by an Administrator.', 'error');
                    toggleLoader('loginBtn', false);
                    return;
                }
                showToast(`Welcome back, ${userData.fullName}!`, 'success');
                setTimeout(() => {
                    navigateToDashboard(userData.role);
                }, 1000);
            } else {
                throw new Error("User data not found in database.");
            }

        } catch (error) {
            console.error(error);
            showToast('Invalid email or password', 'error');
            toggleLoader('loginBtn', false);
        }
    });
}

// Logout Utility
export const logout = async () => {
    try {
        await signOut(auth);
        window.location.href = '../index.html';
    } catch (error) {
        showToast('Error logging out', 'error');
    }
};

// Global Auth State Protection (for non-auth pages)
const currentPath = window.location.pathname;
const isAuthPage = currentPath.includes('index.html') || currentPath.includes('register.html') || currentPath.endsWith('/');

if (isAuthPage) {
    onAuthStateChanged(auth, async (user) => {
        if (user) {
            // If already logged in, fetch role and redirect to dashboard
            const docSnap = await getDoc(doc(db, "users", user.uid));
            if (docSnap.exists()) {
                navigateToDashboard(docSnap.data().role);
            }
        }
    });
}
