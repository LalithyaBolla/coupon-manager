// utility.js - Common utility functions

// Copy to clipboard function
function copyToClipboard(text) {
    // Check if clipboard API is available
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('Coupon code copied!');
        }).catch(err => {
            console.error('Failed to copy: ', err);
            useFallbackCopy(text);
        });
    } else {
        // Use fallback method
        useFallbackCopy(text);
    }
}

// Fallback copy method for older browsers
function useFallbackCopy(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.select();
    
    try {
        const successful = document.execCommand('copy');
        if (successful) {
            showToast('Coupon code copied!');
        } else {
            showToast('Failed to copy code. Please try again.');
        }
    } catch (err) {
        console.error('Fallback copy failed: ', err);
        showToast('Failed to copy code. Please try again.');
    }
    
    document.body.removeChild(textArea);
}

// Toast notification function
function showToast(message) {
    // Create toast element if it doesn't exist
    let toast = document.querySelector('.toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    
    toast.textContent = message;
    toast.classList.add('show');
    
    // Hide after 2 seconds
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

// Check authentication status
function checkAuth() {
    try {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        return !!currentUser;
    } catch (e) {
        return false;
    }
}

// Get current user
function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem('currentUser'));
    } catch (e) {
        return null;
    }
}

// Get user coupons
function getUserCoupons() {
    const currentUser = getCurrentUser();
    if (!currentUser) return [];
    
    try {
        const userCoupons = JSON.parse(localStorage.getItem('userCoupons') || '{}');
        return userCoupons[currentUser.id] || [];
    } catch (e) {
        return [];
    }
}

// Helper function to calculate days until expiry
function daysUntil(dateStr) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const d = new Date(dateStr);
    d.setHours(0, 0, 0, 0);
    return Math.round((d - today) / 86400000);
}

// Format date to readable format
function formatDate(dateStr) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
}

// Check if coupon is expired
function isExpired(dateStr) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiryDate = new Date(dateStr);
    expiryDate.setHours(0, 0, 0, 0);
    return expiryDate < today;
}