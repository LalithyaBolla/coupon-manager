// dashboard.js - Dashboard functionality without authentication
document.addEventListener('DOMContentLoaded', function() {
    console.log('Dashboard.js loaded');
    
    // Load user's coupons
    let userCoupons = {};
    try {
        userCoupons = JSON.parse(localStorage.getItem('userCoupons') || '{}');
    } catch (e) {
        console.error('Error parsing userCoupons:', e);
        userCoupons = {};
    }
    
    // Use a default user ID since we're not authenticating
    const userId = "defaultUser";
    const userCouponList = userCoupons[userId] || [];
    
    // Update coupon count
    if (document.getElementById('couponCount')) {
        document.getElementById('couponCount').textContent = userCouponList.length;
    }
    
    // Display recent coupons
    const recentCouponsList = document.getElementById('recentCouponsList');
    
    if (recentCouponsList) {
        if (userCouponList.length === 0) {
            recentCouponsList.innerHTML = '<p class="empty-state">No coupons yet. <a href="add-coupon.html">Add your first coupon</a></p>';
        } else {
            // Show last 3 coupons added
            const recentCoupons = userCouponList.slice(-3).reverse();
            
            recentCouponsList.innerHTML = recentCoupons.map(coupon => {
                // Check if coupon is expiring soon
                const daysUntilExpiry = daysUntil(coupon.expiry);
                let expiryClass = '';
                if (daysUntilExpiry === 0) {
                    expiryClass = 'expiring-today';
                } else if (daysUntilExpiry > 0 && daysUntilExpiry <= 2) {
                    expiryClass = 'expiring-soon';
                }
                
                return `
                <div class="coupon ${expiryClass}">
                    <div class="coupon-content">
                        <strong>${coupon.title}</strong><br>
                        Code: <b>${coupon.code}</b><br>
                        Expires: ${coupon.expiry}<br>
                        App: ${coupon.category}
                    </div>
                    <div class="coupon-actions">
                        <button class="copy-btn" data-code="${coupon.code}">Copy</button>
                    </div>
                </div>
                `;
            }).join('');
            
            // Add copy functionality
            recentCouponsList.querySelectorAll('.copy-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const code = this.getAttribute('data-code');
                    copyToClipboard(code);
                });
            });
        }
    }
    
    // Add click events to action cards
    document.querySelectorAll('.action-card').forEach(card => {
        card.addEventListener('click', function() {
            const text = this.querySelector('h3').textContent;
            if (text.includes('Add Coupon')) {
                window.location.href = 'add-coupon.html';
            } else if (text.includes('View My Coupons')) {
                window.location.href = 'my-coupons.html';
            } else if (text.includes('Marketplace')) {
                window.location.href = 'marketplace.html';
            }
        });
    });
});

// Helper function to calculate days until expiry
function daysUntil(dateStr) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const d = new Date(dateStr);
    d.setHours(0, 0, 0, 0);
    return Math.round((d - today) / 86400000);
}