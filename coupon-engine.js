// coupon-engine.js - Intelligent Coupon Filtering & Recommendation Engine

/**
 * Coupon Intelligence Engine
 * This engine provides intelligent filtering, ranking, and recommendation logic
 */

// Calculate effective discount for a given order amount
function calculateEffectiveDiscount(coupon, orderAmount = 1000) {
    if (!coupon.discountType || !coupon.discountValue) {
        // Legacy coupons without discount info - estimate from title
        return estimateDiscountFromTitle(coupon.title);
    }

    let effectiveDiscount = 0;

    if (coupon.discountType === 'percentage') {
        // Percentage discount: min(discount% of order, maxDiscount)
        effectiveDiscount = (coupon.discountValue / 100) * orderAmount;
        if (coupon.maxDiscount && effectiveDiscount > coupon.maxDiscount) {
            effectiveDiscount = coupon.maxDiscount;
        }
    } else if (coupon.discountType === 'flat') {
        // Flat discount
        effectiveDiscount = coupon.discountValue;
    } else if (coupon.discountType === 'free') {
        // Free delivery/item - estimate value at ₹50
        effectiveDiscount = 50;
    }

    // Check minimum order requirement
    if (coupon.minOrder && orderAmount < coupon.minOrder) {
        return 0; // Coupon not applicable if order is below minimum
    }

    return effectiveDiscount;
}

// Estimate discount from coupon title (for legacy coupons)
function estimateDiscountFromTitle(title) {
    const titleLower = title.toLowerCase();
    
    // Extract percentage
    const percentMatch = titleLower.match(/(\d+)%/);
    if (percentMatch) {
        return parseFloat(percentMatch[1]);
    }
    
    // Extract flat amount
    const flatMatch = titleLower.match(/₹?(\d+)/);
    if (flatMatch) {
        return parseFloat(flatMatch[1]);
    }
    
    return 0;
}

// Filter coupons by app/category
function filterCouponsByApp(coupons, appName) {
    const appLower = appName.toLowerCase();
    return coupons.filter(coupon => {
        const categoryLower = (coupon.category || '').toLowerCase();
        const titleLower = (coupon.title || '').toLowerCase();
        return categoryLower.includes(appLower) || titleLower.includes(appLower);
    });
}

// Filter coupons by category type (food, electronics, fashion, etc.)
function filterCouponsByCategory(coupons, categoryType) {
    const categoryLower = categoryType.toLowerCase();
    const categoryKeywords = {
        food: ['food', 'swiggy', 'zomato', 'uber eats', 'restaurant', 'dining', 'delivery', 'eat', 'eats'],
        electronics: ['electronics', 'amazon', 'flipkart', 'electronic', 'tech', 'gadget', 'mobile', 'laptop', 'phone'],
        fashion: ['fashion', 'clothing', 'myntra', 'ajio', 'apparel', 'wear', 'style', 'shopping', 'shop'],
        shopping: ['shopping', 'shop', 'amazon', 'flipkart', 'myntra', 'ajio', 'fashion', 'electronics'],
        entertainment: ['entertainment', 'movie', 'bookmyshow', 'netflix', 'prime', 'theater', 'cinema', 'streaming'],
        travel: ['travel', 'flight', 'hotel', 'booking', 'makemytrip', 'goibibo', 'oyo', 'trip']
    };

    const keywords = categoryKeywords[categoryLower] || [categoryLower];
    
    return coupons.filter(coupon => {
        const category = (coupon.category || '').toLowerCase();
        const title = (coupon.title || '').toLowerCase();
        return keywords.some(keyword => category.includes(keyword) || title.includes(keyword));
    });
}

// Filter active (non-expired, unused) coupons
function filterActiveCoupons(coupons) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return coupons.filter(coupon => {
        // Check if expired
        const expiryDate = new Date(coupon.expiry);
        expiryDate.setHours(0, 0, 0, 0);
        if (expiryDate < today) {
            return false;
        }

        // Check if used
        if (coupon.used === true) {
            return false;
        }

        return true;
    });
}

// Get coupons expiring soon
function getExpiringCoupons(coupons, days = 7) {
    const activeCoupons = filterActiveCoupons(coupons);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return activeCoupons.filter(coupon => {
        const expiryDate = new Date(coupon.expiry);
        expiryDate.setHours(0, 0, 0, 0);
        const daysUntil = Math.round((expiryDate - today) / (1000 * 60 * 60 * 24));
        return daysUntil >= 0 && daysUntil <= days;
    }).sort((a, b) => new Date(a.expiry) - new Date(b.expiry));
}

// Get unused coupons
function getUnusedCoupons(coupons) {
    return filterActiveCoupons(coupons).filter(coupon => !coupon.used);
}

// Rank coupons by maximum savings potential
function rankCouponsBySavings(coupons, orderAmount = 1000) {
    const activeCoupons = filterActiveCoupons(coupons);
    
    return activeCoupons.map(coupon => ({
        ...coupon,
        effectiveDiscount: calculateEffectiveDiscount(coupon, orderAmount),
        savingsScore: calculateEffectiveDiscount(coupon, orderAmount)
    })).sort((a, b) => b.savingsScore - a.savingsScore);
}

// Get best coupon for a specific app/category
function getBestCoupon(coupons, appOrCategory = null, orderAmount = 1000) {
    let filteredCoupons = filterActiveCoupons(coupons);

    if (appOrCategory) {
        // Try app filter first
        const appFiltered = filterCouponsByApp(filteredCoupons, appOrCategory);
        if (appFiltered.length > 0) {
            filteredCoupons = appFiltered;
        } else {
            // Try category filter
            const categoryFiltered = filterCouponsByCategory(filteredCoupons, appOrCategory);
            if (categoryFiltered.length > 0) {
                filteredCoupons = categoryFiltered;
            }
        }
    }

    if (filteredCoupons.length === 0) {
        return null;
    }

    const ranked = rankCouponsBySavings(filteredCoupons, orderAmount);
    return ranked[0];
}

// Format coupon for display
function formatCouponInfo(coupon, includeExplanation = true) {
    const days = daysUntil(coupon.expiry);
    let expiryStatus = '';
    
    if (days < 0) {
        expiryStatus = ' (Expired)';
    } else if (days === 0) {
        expiryStatus = ' (Expires today!)';
    } else if (days <= 2) {
        expiryStatus = ` (Expires in ${days} day${days > 1 ? 's' : ''}!)`;
    } else {
        expiryStatus = ` (Expires in ${days} days)`;
    }

    let discountInfo = '';
    if (coupon.discountType && coupon.discountValue) {
        if (coupon.discountType === 'percentage') {
            discountInfo = `${coupon.discountValue}% off`;
            if (coupon.maxDiscount) {
                discountInfo += ` up to ₹${coupon.maxDiscount}`;
            }
            if (coupon.minOrder) {
                discountInfo += ` on orders above ₹${coupon.minOrder}`;
            }
        } else if (coupon.discountType === 'flat') {
            discountInfo = `Flat ₹${coupon.discountValue} off`;
            if (coupon.minOrder) {
                discountInfo += ` on orders above ₹${coupon.minOrder}`;
            }
        } else if (coupon.discountType === 'free') {
            discountInfo = 'Free delivery/item';
        }
    } else {
        // Legacy coupon - try to extract from title or show "See details"
        discountInfo = 'See coupon details';
    }

    let result = `"${coupon.title}"\n`;
    result += `Code: ${coupon.code}\n`;
    if (coupon.discountType && coupon.discountValue) {
        result += `Discount: ${discountInfo}\n`;
    }
    result += `App: ${coupon.category}\n`;
    result += `Expires: ${coupon.expiry}${expiryStatus}`;

    if (includeExplanation && coupon.effectiveDiscount) {
        result += `\n💡 Maximum savings: ₹${coupon.effectiveDiscount.toFixed(2)}`;
    }

    return result;
}

// Helper function (should be available from utility.js or dashboard.js)
function daysUntil(dateStr) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const d = new Date(dateStr);
    d.setHours(0, 0, 0, 0);
    return Math.round((d - today) / (1000 * 60 * 60 * 24));
}

