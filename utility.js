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

// ============================================
// ENHANCED AI CHATBOT HELPER FUNCTIONS
// ============================================

// Filter active (non-expired) coupons
function filterActiveCoupons(coupons) {
    return coupons.filter(coupon => !isExpired(coupon.expiry));
}

// Get unused coupons (active and not used)
function getUnusedCoupons(coupons) {
    return coupons.filter(coupon => !isExpired(coupon.expiry) && !coupon.used);
}

// Get coupons expiring within specified days
function getExpiringCoupons(coupons, days) {
    return coupons.filter(coupon => {
        const daysLeft = daysUntil(coupon.expiry);
        return daysLeft >= 0 && daysLeft <= days;
    });
}

// Filter coupons by app/platform
function filterCouponsByApp(coupons, appName) {
    const appLower = appName.toLowerCase();
    return coupons.filter(coupon => {
        const categoryLower = (coupon.category || '').toLowerCase();
        const titleLower = (coupon.title || '').toLowerCase();
        return categoryLower.includes(appLower) || titleLower.includes(appLower);
    });
}

// Filter coupons by category
function filterCouponsByCategory(coupons, category) {
    const categoryMap = {
        'food': ['food', 'restaurant', 'dining', 'delivery', 'swiggy', 'zomato', 'eat', 'meal'],
        'electronics': ['electronics', 'electronic', 'tech', 'gadget', 'mobile', 'laptop', 'phone', 'amazon', 'flipkart'],
        'fashion': ['fashion', 'clothing', 'apparel', 'wear', 'style', 'myntra', 'ajio'],
        'shopping': ['shopping', 'shop', 'buy', 'purchase', 'amazon', 'flipkart'],
        'entertainment': ['entertainment', 'movie', 'cinema', 'theater', 'streaming', 'bookmyshow'],
        'travel': ['travel', 'flight', 'hotel', 'booking', 'trip', 'makemytrip', 'uber'],
        'ride': ['ride', 'cab', 'taxi', 'uber', 'ola'],
        'payment': ['payment', 'wallet', 'paytm', 'phonepe', 'gpay']
    };

    const keywords = categoryMap[category.toLowerCase()] || [category.toLowerCase()];
    
    return coupons.filter(coupon => {
        const categoryLower = (coupon.category || '').toLowerCase();
        const titleLower = (coupon.title || '').toLowerCase();
        return keywords.some(keyword => 
            categoryLower.includes(keyword) || titleLower.includes(keyword)
        );
    });
}

// Calculate effective discount for a coupon
function calculateEffectiveDiscount(coupon, orderAmount) {
    if (!coupon.discountType || !coupon.discountValue) {
        // Try to extract from title if not explicitly set
        const title = coupon.title || '';
        const percentMatch = title.match(/(\d+)%/);
        const amountMatch = title.match(/₹(\d+)|(\d+)\s*off/i);
        
        if (percentMatch) {
            const percent = parseFloat(percentMatch[1]);
            const discount = (orderAmount * percent) / 100;
            return coupon.maxDiscount ? Math.min(discount, coupon.maxDiscount) : discount;
        } else if (amountMatch) {
            const amount = parseFloat(amountMatch[1] || amountMatch[2]);
            return amount;
        }
        return 0;
    }

    if (coupon.minOrder && orderAmount < coupon.minOrder) {
        return 0; // Not applicable
    }

    if (coupon.discountType === 'percentage') {
        const discount = (orderAmount * coupon.discountValue) / 100;
        return coupon.maxDiscount ? Math.min(discount, coupon.maxDiscount) : discount;
    } else {
        return coupon.discountValue;
    }
}

// Get best coupon for a specific app/category
function getBestCoupon(coupons, target, orderAmount = 1000) {
    let filteredCoupons = filterActiveCoupons(coupons);
    
    if (target) {
        // Try app filter first, then category
        let appFiltered = filterCouponsByApp(filteredCoupons, target);
        if (appFiltered.length === 0) {
            appFiltered = filterCouponsByCategory(filteredCoupons, target);
        }
        filteredCoupons = appFiltered;
    }

    if (filteredCoupons.length === 0) {
        return null;
    }

    // Rank by effective discount
    const ranked = rankCouponsBySavings(filteredCoupons, orderAmount);
    return ranked[0];
}

// Rank coupons by savings potential
function rankCouponsBySavings(coupons, orderAmount = 1000) {
    return coupons
        .map(coupon => ({
            ...coupon,
            effectiveDiscount: calculateEffectiveDiscount(coupon, orderAmount)
        }))
        .filter(coupon => coupon.effectiveDiscount > 0)
        .sort((a, b) => b.effectiveDiscount - a.effectiveDiscount);
}

// Format coupon information for display
function formatCouponInfo(coupon, includeExpiry = false) {
    const days = daysUntil(coupon.expiry);
    let expiryText = '';
    
    if (includeExpiry) {
        if (days === 0) {
            expiryText = ' ⚠️ (Expires today!)';
        } else if (days === 1) {
            expiryText = ' ⚠️ (Expires tomorrow!)';
        } else if (days > 0 && days <= 3) {
            expiryText = ` ⚠️ (Expires in ${days} days)`;
        } else if (days > 0) {
            expiryText = ` (Expires: ${coupon.expiry})`;
        } else {
            expiryText = ' ❌ (Expired)';
        }
    }

    // Extract discount info from title if available
    let discountInfo = '';
    const title = coupon.title || '';
    const percentMatch = title.match(/(\d+)%/);
    const amountMatch = title.match(/₹(\d+)|(\d+)\s*off/i);
    
    if (percentMatch) {
        discountInfo = ` (${percentMatch[1]}% off)`;
    } else if (amountMatch) {
        const amount = amountMatch[1] || amountMatch[2];
        discountInfo = ` (₹${amount} off)`;
    }

    return `🎟️ ${coupon.code}${discountInfo}\n📝 ${coupon.title}\n🏪 ${coupon.category}${expiryText}`;
}