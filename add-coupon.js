// add-coupon.js - Add coupon functionality without authentication
document.addEventListener('DOMContentLoaded', function() {
    // Use a default user ID since we're not authenticating
    const userId = "defaultUser";
    
    // Toggle sale price field
    const isForSaleCheckbox = document.getElementById('isForSale');
    const salePriceContainer = document.getElementById('salePriceContainer');
    
    if (isForSaleCheckbox && salePriceContainer) {
        isForSaleCheckbox.addEventListener('change', function() {
            salePriceContainer.style.display = this.checked ? 'block' : 'none';
        });
    }
    
    // Add coupon functionality
    const addCouponBtn = document.getElementById('addCouponBtn');
    if (addCouponBtn) {
        addCouponBtn.addEventListener('click', function() {
            const title = document.getElementById('title').value.trim();
            const code = document.getElementById('code').value.trim();
            const expiry = document.getElementById('expiry').value;
            const category = document.getElementById('category').value.trim();
            const discountType = document.getElementById('discountType').value;
            const discountValue = parseFloat(document.getElementById('discountValue').value);
            const maxDiscount = document.getElementById('maxDiscount').value ? parseFloat(document.getElementById('maxDiscount').value) : null;
            const minOrder = document.getElementById('minOrder').value ? parseFloat(document.getElementById('minOrder').value) : null;
            const isForSale = document.getElementById('isForSale').checked;
            const salePrice = document.getElementById('salePrice').value;
            
            if (!title || !code || !expiry || !category || !discountType || isNaN(discountValue)) {
                alert('Please fill all required fields!');
                return;
            }
            
            // Get existing coupons
            const userCoupons = JSON.parse(localStorage.getItem('userCoupons') || '{}');
            const userCouponList = userCoupons[userId] || [];
            
            // Add new coupon with enhanced structure
            const newCoupon = {
                id: Date.now(),
                title,
                code,
                expiry,
                category,
                discountType,
                discountValue,
                maxDiscount,
                minOrder,
                used: false,
                isForSale,
                salePrice: isForSale ? salePrice : null,
                userId: userId,
                createdAt: new Date().toISOString()
            };
            
            userCouponList.push(newCoupon);
            userCoupons[userId] = userCouponList;
            localStorage.setItem('userCoupons', JSON.stringify(userCoupons));
            
            showToast('Coupon added successfully!');
            
            // Clear form
            document.getElementById('title').value = '';
            document.getElementById('code').value = '';
            document.getElementById('expiry').value = '';
            document.getElementById('category').value = '';
            document.getElementById('discountType').value = 'percentage';
            document.getElementById('discountValue').value = '';
            document.getElementById('maxDiscount').value = '';
            document.getElementById('minOrder').value = '';
            document.getElementById('isForSale').checked = false;
            document.getElementById('salePriceContainer').style.display = 'none';
            document.getElementById('salePrice').value = '';
            
            // Refresh coupon list
            renderCoupons();
        });
    }
    
    // Import buttons functionality
    const importButtons = document.querySelectorAll('.importBtn');
    importButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            try {
                const res = await fetch('coupons.json');
                if (!res.ok) throw new Error("Failed to load coupons.json");
                const data = await res.json();
                
                // Get existing coupons
                const userCoupons = JSON.parse(localStorage.getItem('userCoupons') || '{}');
                const userCouponList = userCoupons[userId] || [];
                
                // Add imported coupons
                data.forEach(c => {
                    userCouponList.push({
                        id: Date.now() + Math.random(), // Unique ID
                        title: c.title || c.name || "Untitled",
                        code: c.code || c.discount || "N/A",
                        expiry: c.expiry || c.expiryDate || new Date().toISOString().split("T")[0],
                        category: c.category || c.appName || "General",
                        isForSale: false,
                        userId: userId,
                        createdAt: new Date().toISOString()
                    });
                });
                
                userCoupons[userId] = userCouponList;
                localStorage.setItem('userCoupons', JSON.stringify(userCoupons));
                
                showToast("Coupons imported successfully!");
                
                // Refresh coupon list
                renderCoupons();
            } catch (err) {
                console.error(err);
                alert("Failed to import coupons. Make sure you're running a local server and coupons.json is in the same folder.");
            }
        });
    });
    
    // Initialize coupon list
    renderCoupons();
    
    // Search functionality
    const searchInput = document.getElementById('search');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            renderCoupons();
        });
    }
    
    // Sort functionality
    const sortSelect = document.getElementById('sortBy');
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            renderCoupons();
        });
    }
});

// Render coupons list
function renderCoupons() {
    // Use a default user ID since we're not authenticating
    const userId = "defaultUser";
    
    const userCoupons = JSON.parse(localStorage.getItem('userCoupons') || '{}');
    let coupons = userCoupons[userId] || [];
    
    // Apply search filter
    const searchInput = document.getElementById('search');
    if (searchInput && searchInput.value) {
        const searchTerm = searchInput.value.toLowerCase();
        coupons = coupons.filter(c => 
            c.title.toLowerCase().includes(searchTerm) ||
            c.code.toLowerCase().includes(searchTerm) ||
            c.category.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply sorting
    const sortSelect = document.getElementById('sortBy');
    if (sortSelect && sortSelect.value) {
        const sortBy = sortSelect.value;
        if (sortBy === 'expiry') {
            coupons.sort((a, b) => new Date(a.expiry) - new Date(b.expiry));
        } else {
            coupons.sort((a, b) => (a[sortBy] || "").toLowerCase().localeCompare((b[sortBy] || "").toLowerCase()));
        }
    }
    
    // Display coupons
    const couponList = document.getElementById('couponList');
    
    if (coupons.length === 0) {
        couponList.innerHTML = '<p class="empty-state">No coupons found.</p>';
        return;
    }
    
    couponList.innerHTML = coupons.map(coupon => {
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
                ${coupon.isForSale ? `<br><span style="color: #3498db;">For Sale: ₹${coupon.salePrice}</span>` : ''}
            </div>
            <div class="coupon-actions">
                <button class="copy-btn" data-code="${coupon.code}">Copy</button>
                <button class="delete-btn" data-id="${coupon.id}">Delete</button>
            </div>
        </div>
        `;
    }).join('');
    
    // Add copy functionality
    couponList.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const code = this.getAttribute('data-code');
            copyToClipboard(code);
        });
    });
    
    // Add delete functionality
    couponList.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = Number(this.getAttribute('data-id'));
            deleteCoupon(id);
        });
    });
}

// Delete coupon function
function deleteCoupon(id) {
    if (!confirm('Are you sure you want to delete this coupon?')) return;
    
    // Use a default user ID since we're not authenticating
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
        renderCoupons();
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