// marketplace.js - Marketplace functionality
document.addEventListener('DOMContentLoaded', function() {
    // Use a default user ID since we're not authenticating
    const userId = "defaultUser";
    
    // Load marketplace coupons
    renderMarketplace();
    
    // Load sell coupons list
    renderSellCoupons();
    
    // Search functionality
    const searchInput = document.getElementById('searchMarketplace');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            renderMarketplace();
        });
    }
    
    // Filter functionality
    const filterSelect = document.getElementById('filterMarketplace');
    if (filterSelect) {
        filterSelect.addEventListener('change', function() {
            renderMarketplace();
        });
    }
});

// Render marketplace coupons
function renderMarketplace() {
    // Get all coupons from all users that are for sale
    const userCoupons = JSON.parse(localStorage.getItem('userCoupons') || '{}');
    const currentUserId = "defaultUser";
    
    let allCoupons = [];
    for (const userId in userCoupons) {
        if (userId !== currentUserId) { // Exclude current user's coupons
            const coupons = userCoupons[userId]
                .filter(c => c.isForSale)
                .map(c => ({...c, sellerId: userId}));
            allCoupons = allCoupons.concat(coupons);
        }
    }
    
    // Apply search filter
    const searchInput = document.getElementById('searchMarketplace');
    if (searchInput && searchInput.value) {
        const searchTerm = searchInput.value.toLowerCase();
        allCoupons = allCoupons.filter(c => 
            c.title.toLowerCase().includes(searchTerm) ||
            c.category.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply category filter
    const filterSelect = document.getElementById('filterMarketplace');
    if (filterSelect && filterSelect.value !== 'all') {
        const category = filterSelect.value;
        allCoupons = allCoupons.filter(c => 
            c.category.toLowerCase().includes(category)
        );
    }
    
    // Display coupons
    const marketplaceList = document.getElementById('marketplaceList');
    
    if (allCoupons.length === 0) {
        marketplaceList.innerHTML = '<p class="empty-state">No coupons available for purchase at the moment.</p>';
        return;
    }
    
    marketplaceList.innerHTML = allCoupons.map(coupon => {
        // Get seller info
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const seller = users.find(u => u.id.toString() === coupon.sellerId);
        const sellerName = seller ? seller.username : 'Unknown';
        
        return `
        <div class="coupon">
            <div class="coupon-content">
                <strong>${coupon.title}</strong><br>
                Code: <b>${coupon.code}</b><br>
                Expires: ${coupon.expiry}<br>
                App: ${coupon.category}<br>
                <span style="color: #3498db; font-weight: bold;">Price: ₹${coupon.salePrice}</span><br>
                <small>Sold by: ${sellerName}</small>
            </div>
            <div class="coupon-actions">
                <button class="buy-btn" data-id="${coupon.id}" data-seller="${coupon.sellerId}" data-price="${coupon.salePrice}">Buy Now</button>
            </div>
        </div>
        `;
    }).join('');
    
    // Add buy functionality
    marketplaceList.querySelectorAll('.buy-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = Number(this.getAttribute('data-id'));
            const sellerId = this.getAttribute('data-seller');
            const price = this.getAttribute('data-price');
            
            buyCoupon(id, sellerId, price);
        });
    });
}

// Render sell coupons list
function renderSellCoupons() {
    const userId = "defaultUser";
    
    const userCoupons = JSON.parse(localStorage.getItem('userCoupons') || '{}');
    const userCouponList = userCoupons[userId] || [];
    
    // Get coupons that are not for sale
    const couponsNotForSale = userCouponList.filter(c => !c.isForSale);
    
    // Display coupons
    const sellCouponsList = document.getElementById('sellCouponsList');
    
    if (couponsNotForSale.length === 0) {
        sellCouponsList.innerHTML = '<p class="empty-state">You don\'t have any coupons that can be sold yet.</p>';
        return;
    }
    
    sellCouponsList.innerHTML = couponsNotForSale.map(coupon => {
        return `
        <div class="coupon">
            <div class="coupon-content">
                <strong>${coupon.title}</strong><br>
                Code: <b>${coupon.code}</b><br>
                Expires: ${coupon.expiry}<br>
                App: ${coupon.category}
            </div>
            <div class="coupon-actions">
                <button class="sell-btn" data-id="${coupon.id}">Sell This Coupon</button>
            </div>
        </div>
        `;
    }).join('');
    
    // Add sell functionality
    sellCouponsList.querySelectorAll('.sell-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = Number(this.getAttribute('data-id'));
            sellCoupon(id);
        });
    });
}

// Buy coupon function
function buyCoupon(id, sellerId, price) {
    if (!confirm(`Are you sure you want to buy this coupon for ₹${price}?`)) return;
    
    const userId = "defaultUser";
    
    // Get seller's coupons
    const userCoupons = JSON.parse(localStorage.getItem('userCoupons') || '{}');
    const sellerCoupons = userCoupons[sellerId] || [];
    
    // Find the coupon to buy
    const couponIndex = sellerCoupons.findIndex(c => c.id === id);
    if (couponIndex === -1) {
        alert('Coupon no longer available.');
        return;
    }
    
    const coupon = sellerCoupons[couponIndex];
    
    // Remove from seller's list
    sellerCoupons.splice(couponIndex, 1);
    userCoupons[sellerId] = sellerCoupons;
    
    // Add to buyer's list (remove sale info)
    const buyerCoupons = userCoupons[userId] || [];
    const boughtCoupon = {...coupon};
    delete boughtCoupon.isForSale;
    delete boughtCoupon.salePrice;
    delete boughtCoupon.sellerId;
    
    buyerCoupons.push(boughtCoupon);
    userCoupons[userId] = buyerCoupons;
    
    // Save changes
    localStorage.setItem('userCoupons', JSON.stringify(userCoupons));
    
    // Record transaction (simplified)
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    transactions.push({
        id: Date.now(),
        buyerId: userId,
        sellerId: sellerId,
        couponId: id,
        price: price,
        date: new Date().toISOString()
    });
    localStorage.setItem('transactions', JSON.stringify(transactions));
    
    showToast('Coupon purchased successfully!');
    renderMarketplace();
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
        renderSellCoupons();
        renderMarketplace();
    }
}