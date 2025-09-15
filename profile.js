// profile.js - Profile functionality
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }
    
    // Load user data
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.id === currentUser.id);
    
    if (user) {
        document.getElementById('profileFullName').value = user.fullName || '';
        document.getElementById('profileEmail').value = user.email || '';
        document.getElementById('profileUsername').value = user.username || '';
        document.getElementById('profilePhone').value = user.phone || '';
    }
    
    // Load statistics
    loadStatistics();
    
    // Update profile form
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const fullName = document.getElementById('profileFullName').value;
            const email = document.getElementById('profileEmail').value;
            const phone = document.getElementById('profilePhone').value;
            
            // Update user data
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const userIndex = users.findIndex(u => u.id === currentUser.id);
            
            if (userIndex !== -1) {
                users[userIndex].fullName = fullName;
                users[userIndex].email = email;
                users[userIndex].phone = phone;
                
                localStorage.setItem('users', JSON.stringify(users));
                
                // Update current user
                const updatedUser = {...currentUser, fullName, email};
                localStorage.setItem('currentUser', JSON.stringify(updatedUser));
                
                showToast('Profile updated successfully!');
            }
        });
    }
});

// Load user statistics
function loadStatistics() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return;
    
    const userCoupons = JSON.parse(localStorage.getItem('userCoupons') || '{}');
    const userCouponList = userCoupons[currentUser.id] || [];
    
    // Calculate statistics
    const totalCoupons = userCouponList.length;
    const today = new Date().toISOString().split('T')[0];
    const activeCoupons = userCoupons[currentUser.id]?.filter(c => c.expiry >= today).length || 0;
    const forSaleCoupons = userCoupons[currentUser.id]?.filter(c => c.isForSale).length || 0;
    
    // Calculate money saved (simplified - assume each coupon saves at least ₹50)
    const moneySaved = totalCoupons * 50;
    
    // Update statistics
    document.getElementById('statTotal').textContent = totalCoupons;
    document.getElementById('statActive').textContent = activeCoupons;
    document.getElementById('statForSale').textContent = forSaleCoupons;
    document.getElementById('statSaved').textContent = `₹${moneySaved}`;
}