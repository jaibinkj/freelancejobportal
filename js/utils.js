// Create global toast container if it doesn't exist
let toastContainer;
window.addEventListener('DOMContentLoaded', () => {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
});

export const showToast = (message, type = 'success') => {
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container';
        document.body.appendChild(toastContainer);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconClass = 'fa-check-circle';
    if (type === 'error') iconClass = 'fa-circle-exclamation';
    if (type === 'info') iconClass = 'fa-circle-info';

    toast.innerHTML = `
        <i class="fa-solid ${iconClass} toast-icon"></i>
        <span class="toast-message">${message}</span>
    `;

    toastContainer.appendChild(toast);

    // Remove animation and dom node
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};

export const toggleLoader = (btnId, show) => {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    const loader = btn.querySelector('.loader-spinner');
    const span = btn.querySelector('span');
    
    if (show) {
        if(loader) loader.classList.remove('hidden');
        if(span) span.style.display = 'none';
        btn.disabled = true;
        btn.style.opacity = '0.8';
        btn.style.cursor = 'not-allowed';
    } else {
        if(loader) loader.classList.add('hidden');
        if(span) span.style.display = 'inline';
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.style.cursor = 'pointer';
    }
};
