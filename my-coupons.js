// my-coupons.js - My coupons functionality
document.addEventListener('DOMContentLoaded', function() {
    // Use a default user ID since we're not authenticating
    const userId = "defaultUser";
    
    // Load user's coupons
    renderMyCoupons();
    
    // Search functionality
    const searchInput = document.getElementById('searchMyCoupons');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            renderMyCoupons();
        });
    }
    
    // Filter functionality
    const filterSelect = document.getElementById('filterMyCoupons');
    if (filterSelect) {
        filterSelect.addEventListener('change', function() {
            renderMyCoupons();
        });
    }
});

// Render my coupons
function renderMyCoupons() {
    const userId = "defaultUser";
    
    const userCoupons = JSON.parse(localStorage.getItem('userCoupons') || '{}');
    let coupons = userCoupons[userId] || [];
    
    // Apply search filter
    const searchInput = document.getElementById('searchMyCoupons');
    if (searchInput && searchInput.value) {
        const searchTerm = searchInput.value.toLowerCase();
        coupons = coupons.filter(c => 
            c.title.toLowerCase().includes(searchTerm) ||
            c.code.toLowerCase().includes(searchTerm) ||
            c.category.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply filter
    const filterSelect = document.getElementById('filterMyCoupons');
    if (filterSelect && filterSelect.value) {
        const filter = filterSelect.value;
        const today = new Date().toISOString().split('T')[0];
        
        switch(filter) {
            case 'active':
                coupons = coupons.filter(c => c.expiry >= today);
                break;
            case 'expired':
                coupons = coupons.filter(c => c.expiry < today);
                break;
            case 'forsale':
                coupons = coupons.filter(c => c.isForSale);
                break;
            // 'all' shows all coupons
        }
    }
    
    // Display coupons
    const myCouponsList = document.getElementById('myCouponsList');
    
    if (coupons.length === 0) {
        myCouponsList.innerHTML = '<p class="empty-state">No coupons found.</p>';
        return;
    }
    
    myCouponsList.innerHTML = coupons.map(coupon => {
        // Check if coupon is expired or expiring soon
        const today = new Date().toISOString().split('T')[0];
        const daysUntilExpiry = daysUntil(coupon.expiry);
        let expiryStatus = '';
        
        if (coupon.expiry < today) {
            expiryStatus = '<span style="color: #e74c3c;">(Expired)</span>';
        } else if (daysUntilExpiry === 0) {
            expiryStatus = '<span style="color: #e74c3c;">(Expires today!)</span>';
        } else if (daysUntilExpiry <= 2) {
            expiryStatus = `<span style="color: #f39c12;">(Expires in ${daysUntilExpiry} days)</span>`;
        }
        
        return `
        <div class="coupon">
            <div class="coupon-content">
                <strong>${coupon.title}</strong> ${expiryStatus}<br>
                Code: <b>${coupon.code}</b><br>
                Expires: ${coupon.expiry}<br>
                App: ${coupon.category}
                ${coupon.isForSale ? `<br><span style="color: #3498db;">For Sale: ₹${coupon.salePrice}</span>` : ''}
            </div>
            <div class="coupon-actions">
                <button class="copy-btn" data-code="${coupon.code}">Copy</button>
                ${!coupon.isForSale ? `<button class="sell-btn" data-id="${coupon.id}">Sell</button>` : ''}
                <button class="delete-btn" data-id="${coupon.id}">Delete</button>
            </div>
        </div>
        `;
    }).join('');
    
    // Add copy functionality
    myCouponsList.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const code = this.getAttribute('data-code');
            copyToClipboard(code);
        });
    });
    
    // Add sell functionality
    myCouponsList.querySelectorAll('.sell-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = Number(this.getAttribute('data-id'));
            sellCoupon(id);
        });
    });
    
    // Add delete functionality
    myCouponsList.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = Number(this.getAttribute('data-id'));
            deleteCoupon(id);
        });
    });
}

// Sell coupon function
function sellCoupon(id) {
    const salePrice = prompt('Enter selling price for this coupon:');
    if (!salePrice || isNaN(salePrice) || salePrice <= 0) {
        alert('Please enter a valid price.');
        return;
    }
    
    const userId = "defaultUser";
    
    const userCoupons = JSON.parse(localStorage.getItem('userCoupons') || '{}');
    const userCouponList = userCoupons[userId] || [];
    
    // Find and update coupon
    const coupon = userCouponList.find(c => c.id === id);
    if (coupon) {
        coupon.isForSale = true;
        coupon.salePrice = salePrice;
        userCoupons[userId] = userCouponList;
        localStorage.setItem('userCoupons', JSON.stringify(userCoupons));
        
        showToast('Coupon put up for sale!');
        renderMyCoupons();
    }
}

// Delete coupon function
function deleteCoupon(id) {
    if (!confirm('Are you sure you want to delete this coupon?')) return;
    
    const userId = "defaultUser";
    
    const userCoupons = JSON.parse(localStorage.getItem('userCoupons') || '{}');
    const userCouponList = userCoupons[userId] || [];
    
    // Find and remove coupon
    const index = userCouponList.findIndex(c => c.id === id);
    if (index !== -1) {
        userCouponList.splice(index, 1);
        userCoupons[userId] = userCouponList;
        localStorage.setItem('userCoupons', JSON.stringify(userCoupons));
        
        showToast('Coupon deleted successfully!');
        renderMyCoupons();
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