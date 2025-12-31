// nlp-client.js - Enhanced Flask NLP Backend Integration
// Advanced NLP processing with fallback to frontend

const NLP_API_URL = 'http://localhost:5000/api/chat';
const ANALYZE_API_URL = 'http://localhost:5000/api/analyze';
let useFlaskBackend = false;
let flaskConnectionAttempted = false;

/**
 * Check if Flask backend is available
 */
async function checkFlaskBackend() {
    if (flaskConnectionAttempted) return useFlaskBackend;
    
    try {
        const response = await fetch('http://localhost:5000/api/health', {
            method: 'GET',
            signal: AbortSignal.timeout(2000) // 2 second timeout
        });
        
        if (response.ok) {
            const data = await response.json();
            useFlaskBackend = true;
            flaskConnectionAttempted = true;
            console.log('✅ Enhanced Flask NLP backend connected:', data.version);
            return true;
        }
    } catch (error) {
        console.log('ℹ️ Flask backend not available, using frontend NLP');
        useFlaskBackend = false;
        flaskConnectionAttempted = true;
        return false;
    }
    return false;
}

/**
 * Process query using Enhanced Flask NLP backend
 */
async function processQueryWithFlask(query, coupons = []) {
    try {
        const response = await fetch(NLP_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                query: query,
                coupons: coupons
            }),
            signal: AbortSignal.timeout(5000) // 5 second timeout
        });

        if (!response.ok) {
            throw new Error(`Flask API error: ${response.status}`);
        }

        const data = await response.json();
        return data.understanding;
    } catch (error) {
        console.error('Flask backend error:', error);
        useFlaskBackend = false; // Disable for this session
        return null; // Fallback to frontend
    }
}

/**
 * Analyze coupon collection using Flask backend
 */
async function analyzeCouponsWithFlask(coupons) {
    try {
        const response = await fetch(ANALYZE_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                coupons: coupons
            }),
            signal: AbortSignal.timeout(3000)
        });

        if (!response.ok) {
            throw new Error(`Flask API error: ${response.status}`);
        }

        const data = await response.json();
        return data.analysis;
    } catch (error) {
        console.error('Flask analysis error:', error);
        return null;
    }
}

/**
 * Enhanced query processor with Flask backend support
 */
async function processChatbotQueryEnhanced(query, coupons) {
    // Try Flask backend first if enabled
    if (useFlaskBackend) {
        const understanding = await processQueryWithFlask(query, coupons);
        if (understanding) {
            // Use Flask understanding to improve response
            return processQueryWithUnderstanding(query, coupons, understanding);
        }
    }
    
    // Fallback to frontend processing
    return processChatbotQuery(query);
}

/**
 * Process query using Flask understanding with enhanced responses
 */
function processQueryWithUnderstanding(query, coupons, understanding) {
    const intent = understanding.intent;
    const entities = understanding.entities;
    const confidence = understanding.confidence || 0;
    const context = understanding.context || {};
    
    // Add confidence indicator to responses for high-confidence intents
    const confidenceIndicator = confidence > 0.8 ? '🎯 ' : confidence > 0.5 ? '🤔 ' : '';
    
    // Route to appropriate handler based on Flask's intent classification
    switch (intent) {
        case 'GREETING':
            return `${confidenceIndicator}Hello! 👋 I'm your AI Coupon Assistant with advanced NLP understanding. I can help you find the best coupons, track expiry dates, and maximize your savings with intelligent recommendations. How can I help you today?`;
        
        case 'BEST_COUPON':
            return handleBestCouponWithEntities(coupons, entities, context, confidenceIndicator);
        
        case 'EXPIRY_QUERY':
            return handleExpiryWithEntities(coupons, entities, context, confidenceIndicator);
        
        case 'SEARCH_COUPON':
            return handleSearchWithEntities(coupons, entities, context, confidenceIndicator);
        
        case 'COUNT_COUPONS':
            return handleCountCoupons(coupons, confidenceIndicator);
        
        case 'UNUSED_COUPONS':
            return handleUnusedCouponsEnhanced(coupons, context, confidenceIndicator);
        
        case 'COUPON_CODES':
            return handleCouponCodesEnhanced(coupons, context, confidenceIndicator);
        
        case 'SAVINGS_QUERY':
            return handleSavingsWithEntities(coupons, entities, context, confidenceIndicator);
        
        case 'COMPARISON_QUERY':
            return handleComparisonQuery(coupons, entities, context, confidenceIndicator);
        
        case 'HELP':
            return `${confidenceIndicator}🤖 AI-Powered Coupon Assistant Help\n\n` +
                   `I use advanced NLP to understand your natural language queries!\n\n` +
                   `🎯 **Smart Recommendations**\n` +
                   `"Best coupon for Swiggy today?"\n` +
                   `"Which gives maximum discount for ₹2000 order?"\n\n` +
                   `📅 **Intelligent Expiry Tracking**\n` +
                   `"Any coupons expiring soon?"\n` +
                   `"When does my Zomato coupon expire?"\n\n` +
                   `🔍 **Context-Aware Search**\n` +
                   `"Show me all food coupons"\n` +
                   `"Any ride coupons available?"\n\n` +
                   `💰 **Advanced Savings Analysis**\n` +
                   `"How can I save more on shopping?"\n` +
                   `"Compare discounts for electronics"\n\n` +
                   `Just ask me naturally - I understand context and intent! 😊`;
        
        default:
            return processChatbotQuery(query); // Fallback
    }
}

// Enhanced helper functions that use Flask-extracted entities
function handleBestCouponWithEntities(coupons, entities, context, indicator) {
    const targetApp = entities.app;
    const targetCategory = entities.category;
    const orderAmount = entities.order_amount || 1000;
    const urgency = entities.urgency;
    
    let filteredCoupons = filterActiveCoupons(coupons);
    
    if (targetApp) {
        filteredCoupons = filterCouponsByApp(filteredCoupons, targetApp);
    } else if (targetCategory) {
        filteredCoupons = filterCouponsByCategory(filteredCoupons, targetCategory);
    }
    
    if (filteredCoupons.length === 0) {
        const target = targetApp || targetCategory;
        return `${indicator}I couldn't find any active coupons${target ? ` for ${target}` : ''}. Would you like to see coupons from other categories?`;
    }
    
    const bestCoupon = getBestCoupon(filteredCoupons, targetApp || targetCategory, orderAmount);
    
    if (!bestCoupon) {
        return `${indicator}No suitable coupons found for your criteria. Try adjusting your order amount or category.`;
    }
    
    let response = `${indicator}🎯 Best Coupon Recommendation:\n\n${formatCouponInfo(bestCoupon, true)}`;
    
    // Add savings analysis
    const savings = calculateEffectiveDiscount(bestCoupon, orderAmount);
    if (savings > 0) {
        response += `\n\n💰 Savings Analysis:\nFor an order of ₹${orderAmount}, you'll save ₹${savings.toFixed(2)}`;
        
        // Add urgency note if detected
        if (urgency) {
            const daysLeft = daysUntil(bestCoupon.expiry);
            if (daysLeft <= 3) {
                response += `\n⚡ Urgent: This coupon expires in ${daysLeft} day${daysLeft !== 1 ? 's' : ''}!`;
            }
        }
    }
    
    // Show alternatives
    const alternatives = rankCouponsBySavings(filteredCoupons, orderAmount).slice(1, 3);
    if (alternatives.length > 0) {
        response += `\n\n📋 Other great options:`;
        alternatives.forEach((coupon, idx) => {
            const altSavings = calculateEffectiveDiscount(coupon, orderAmount);
            response += `\n${idx + 2}. ${coupon.code} - Save ₹${altSavings.toFixed(2)}`;
        });
    }
    
    return response;
}

function handleExpiryWithEntities(coupons, entities, context, indicator) {
    const targetApp = entities.app;
    const timeRef = entities.time_reference;
    const urgency = entities.urgency;
    
    let filtered = coupons;
    if (targetApp) {
        filtered = filterCouponsByApp(filtered, targetApp);
    }
    
    if (timeRef === 'today') {
        filtered = getExpiringCoupons(filtered, 0);
    } else if (timeRef === 'tomorrow') {
        filtered = getExpiringCoupons(filtered, 1);
    } else if (timeRef === 'soon' || urgency) {
        filtered = getExpiringCoupons(filtered, 7);
    }
    
    if (filtered.length === 0) {
        const timeText = timeRef ? ` ${timeRef}` : '';
        const appText = targetApp ? ` for ${targetApp}` : '';
        return `${indicator}Great news! No coupons are expiring${timeText}${appText}. Your coupons are safe for now! 🎉`;
    }
    
    let response = `${indicator}📅 Expiry Information${targetApp ? ` (${targetApp})` : ''}:\n\n`;
    
    // Sort by expiry date (closest first)
    filtered
        .sort((a, b) => new Date(a.expiry) - new Date(b.expiry))
        .forEach(coupon => {
            response += formatCouponInfo(coupon, true) + '\n\n';
        });
    
    // Add urgency advice
    if (timeRef === 'today' || urgency) {
        response += "⚡ Urgent: Use these coupons immediately to avoid missing out!";
    } else if (timeRef === 'soon') {
        response += "💡 Tip: Plan your purchases to use these coupons before they expire.";
    }
    
    return response.trim();
}

function handleSearchWithEntities(coupons, entities, context, indicator) {
    const targetApp = entities.app;
    const targetCategory = entities.category;
    const qualityModifier = entities.quality_modifier;
    
    let filtered = coupons;
    if (targetApp) {
        filtered = filterCouponsByApp(filtered, targetApp);
    } else if (targetCategory) {
        filtered = filterCouponsByCategory(filtered, targetCategory);
    }
    
    if (filtered.length === 0) {
        const target = targetApp || targetCategory || 'your search criteria';
        return `${indicator}I couldn't find any coupons matching ${target}. Try searching for a different app or category!`;
    }
    
    // Apply quality filter if specified
    if (qualityModifier === 'best' || qualityModifier === 'top') {
        filtered = rankCouponsBySavings(filtered, 1000).slice(0, 3);
    }
    
    const target = targetApp || targetCategory || 'matching';
    let response = `${indicator}🔍 Found ${filtered.length} ${target} coupon${filtered.length > 1 ? 's' : ''}:\n\n`;
    
    // Show active coupons first
    const activeCoupons = filterActiveCoupons(filtered);
    const expiredCoupons = filtered.filter(c => isExpired(c.expiry));
    
    activeCoupons.forEach(coupon => {
        response += formatCouponInfo(coupon, true) + '\n\n';
    });
    
    if (expiredCoupons.length > 0 && activeCoupons.length < 5) {
        response += `\n❌ Expired coupons (${expiredCoupons.length}):\n`;
        expiredCoupons.slice(0, 2).forEach(coupon => {
            response += `• ${coupon.code} - ${coupon.title} (Expired)\n`;
        });
    }
    
    return response.trim();
}

function handleSavingsWithEntities(coupons, entities, context, indicator) {
    const targetApp = entities.app;
    const targetCategory = entities.category;
    const orderAmount = entities.order_amount || 5000; // Higher amount for max savings
    
    let targetCoupons = filterActiveCoupons(coupons);
    
    if (targetApp) {
        targetCoupons = filterCouponsByApp(targetCoupons, targetApp);
    } else if (targetCategory) {
        targetCoupons = filterCouponsByCategory(targetCoupons, targetCategory);
    }
    
    if (targetCoupons.length === 0) {
        return `${indicator}Add some coupons to get personalized savings recommendations! 💰`;
    }
    
    const bestCoupon = getBestCoupon(targetCoupons, targetApp || targetCategory, orderAmount);
    const maxSavings = calculateEffectiveDiscount(bestCoupon, orderAmount);
    
    let response = `${indicator}💰 Maximum Savings Strategy:\n\n`;
    response += formatCouponInfo(bestCoupon, true);
    response += `\n\n🎯 Savings Potential:\n`;
    response += `For orders of ₹${orderAmount}, you can save up to ₹${maxSavings.toFixed(2)}`;
    
    // Add intelligent savings tips
    response += `\n\n💡 Smart Savings Tips:\n`;
    if (bestCoupon.minOrder && orderAmount < bestCoupon.minOrder) {
        response += `• Increase order to ₹${bestCoupon.minOrder} to use this coupon\n`;
    }
    response += `• Combine with cashback offers for extra savings\n`;
    response += `• Check for bank-specific additional discounts\n`;
    response += `• Use before expiry for maximum benefit`;
    
    return response;
}

function handleComparisonQuery(coupons, entities, context, indicator) {
    const targetApp = entities.app;
    const targetCategory = entities.category;
    const orderAmount = entities.order_amount || 1000;
    
    let filteredCoupons = filterActiveCoupons(coupons);
    
    if (targetApp) {
        filteredCoupons = filterCouponsByApp(filteredCoupons, targetApp);
    } else if (targetCategory) {
        filteredCoupons = filterCouponsByCategory(filteredCoupons, targetCategory);
    }
    
    if (filteredCoupons.length < 2) {
        return `${indicator}I need at least 2 coupons to compare. Add more coupons or try a different category.`;
    }
    
    const ranked = rankCouponsBySavings(filteredCoupons, orderAmount).slice(0, 3);
    
    let response = `${indicator}📊 Coupon Comparison (for ₹${orderAmount} order):\n\n`;
    
    ranked.forEach((coupon, idx) => {
        const savings = calculateEffectiveDiscount(coupon, orderAmount);
        const rank = idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉';
        response += `${rank} ${coupon.code} - ${coupon.title}\n`;
        response += `   💰 Saves: ₹${savings.toFixed(2)}\n`;
        response += `   📅 Expires: ${coupon.expiry}\n\n`;
    });
    
    response += `💡 Recommendation: Use ${ranked[0].code} for maximum savings!`;
    
    return response;
}

function handleUnusedCouponsEnhanced(coupons, context, indicator) {
    const unusedCoupons = getUnusedCoupons(coupons);
    
    if (unusedCoupons.length === 0) {
        return `${indicator}All your active coupons have been used! 🎉 Add new coupons to continue saving.`;
    }
    
    let response = `${indicator}✅ You have ${unusedCoupons.length} unused coupon${unusedCoupons.length > 1 ? 's' : ''}:\n\n`;
    
    // Rank by potential savings and urgency
    const ranked = rankCouponsBySavings(unusedCoupons, 1000);
    const urgent = ranked.filter(c => daysUntil(c.expiry) <= 3);
    
    if (urgent.length > 0) {
        response += `⚡ URGENT - Expiring Soon:\n`;
        urgent.forEach(coupon => {
            response += formatCouponInfo(coupon, true) + '\n\n';
        });
    }
    
    const nonUrgent = ranked.filter(c => daysUntil(c.expiry) > 3).slice(0, 5);
    if (nonUrgent.length > 0) {
        response += `📋 Other Available Coupons:\n`;
        nonUrgent.forEach(coupon => {
            response += formatCouponInfo(coupon, true) + '\n\n';
        });
    }
    
    response += "💡 Pro tip: Use urgent coupons first, then highest value ones!";
    
    return response.trim();
}

function handleCouponCodesEnhanced(coupons, context, indicator) {
    const activeCoupons = filterActiveCoupons(coupons);
    
    if (activeCoupons.length === 0) {
        return `${indicator}You don't have any active coupon codes right now. Add some coupons to get started! 🎟️`;
    }
    
    let response = `${indicator}🎟️ Your Active Coupon Codes (${activeCoupons.length}):\n\n`;
    
    // Group by urgency
    const urgent = activeCoupons.filter(c => daysUntil(c.expiry) <= 3);
    const normal = activeCoupons.filter(c => daysUntil(c.expiry) > 3);
    
    if (urgent.length > 0) {
        response += `⚡ EXPIRING SOON:\n`;
        urgent.forEach((coupon, idx) => {
            const days = daysUntil(coupon.expiry);
            response += `${idx + 1}. **${coupon.code}** - ${coupon.category}\n`;
            response += `   "${coupon.title}" - ${days} day${days !== 1 ? 's' : ''} left!\n\n`;
        });
    }
    
    if (normal.length > 0) {
        response += `📋 ACTIVE CODES:\n`;
        normal.forEach((coupon, idx) => {
            const days = daysUntil(coupon.expiry);
            response += `${idx + 1}. **${coupon.code}** - ${coupon.category}\n`;
            response += `   "${coupon.title}" - ${days} days left\n\n`;
        });
    }
    
    response += "💡 Tap any code to copy it instantly!";
    
    return response.trim();
}

function handleCountCoupons(coupons, indicator) {
    const active = filterActiveCoupons(coupons);
    const unused = getUnusedCoupons(coupons);
    const expiring = getExpiringCoupons(coupons, 7);
    
    let response = `${indicator}📊 Your Coupon Statistics:\n\n`;
    response += `• Total Coupons: ${coupons.length}\n`;
    response += `• Active Coupons: ${active.length}\n`;
    response += `• Unused Coupons: ${unused.length}\n`;
    response += `• Expiring Soon (7 days): ${expiring.length}`;
    
    if (expiring.length > 0) {
        response += `\n\n⚠️ ${expiring.length} coupon${expiring.length > 1 ? 's' : ''} expiring in the next 7 days!`;
    }
    
    if (unused.length > 0) {
        response += `\n\n💡 You have ${unused.length} unused coupon${unused.length > 1 ? 's' : ''} ready to save you money!`;
    }
    
    // Add category breakdown if there are many coupons
    if (coupons.length > 5) {
        const categories = {};
        coupons.forEach(coupon => {
            const cat = coupon.category || 'Other';
            categories[cat] = (categories[cat] || 0) + 1;
        });
        
        response += `\n\n📂 By Category:`;
        Object.entries(categories)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 3)
            .forEach(([cat, count]) => {
                response += `\n• ${cat}: ${count}`;
            });
    }
    
    return response;
}

// Initialize on page load
if (typeof window !== 'undefined') {
    // Check Flask backend availability on load
    checkFlaskBackend();
    
    // Periodically check backend availability (every 5 minutes)
    setInterval(checkFlaskBackend, 300000);
}

