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

    // Initialize Chatbot
    initializeChatbot();
    
    // Initialize Enhanced NLP Processor
    initializeNLPProcessor();
});

// Chatbot functionality
function initializeChatbot() {
    const chatbotToggle = document.getElementById('chatbotToggle');
    const chatbotModal = document.getElementById('chatbotModal');
    const chatbotClose = document.getElementById('chatbotClose');
    const chatbotInput = document.getElementById('chatbotInput');
    const chatbotSend = document.getElementById('chatbotSend');
    const chatbotMessages = document.getElementById('chatbotMessages');

    if (!chatbotToggle || !chatbotModal || !chatbotClose || !chatbotInput || !chatbotSend || !chatbotMessages) {
        return; // Chatbot elements not found
    }

    // Toggle chatbot
    chatbotToggle.addEventListener('click', function() {
        chatbotModal.classList.toggle('active');
        if (chatbotModal.classList.contains('active')) {
            chatbotInput.focus();
        }
    });

    // Close chatbot
    chatbotClose.addEventListener('click', function() {
        chatbotModal.classList.remove('active');
    });

    // Send message function
    function sendMessage() {
        const message = chatbotInput.value.trim();
        if (!message) return;

        // Add user message to chat
        addMessage(message, 'user');
        chatbotInput.value = '';

        // Process message and get response
        setTimeout(() => {
            const response = processChatbotQuery(message);
            addMessage(response, 'bot');
        }, 500);
    }

    // Send on button click
    chatbotSend.addEventListener('click', sendMessage);

    // Send on Enter key
    chatbotInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
}

// Add message to chat
function addMessage(text, sender) {
    const chatbotMessages = document.getElementById('chatbotMessages');
    if (!chatbotMessages) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    // Use textContent for safety (white-space: pre-wrap in CSS handles newlines)
    contentDiv.textContent = text;
    
    messageDiv.appendChild(contentDiv);
    chatbotMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

// ============================================
// ENHANCED AI COUPON ASSISTANT
// Advanced NLP-powered Intelligent Assistant for Coupons & Discounts
// ============================================

// Initialize enhanced NLP processor
let nlpProcessor = null;

// Initialize NLP processor when DOM is ready
function initializeNLPProcessor() {
    if (typeof EnhancedNLPProcessor !== 'undefined') {
        nlpProcessor = new EnhancedNLPProcessor();
        console.log('✅ Enhanced NLP Processor initialized');
    } else {
        console.log('⚠️ Enhanced NLP not available, using fallback');
    }
}

// Process chatbot queries with enhanced NLP understanding
function processChatbotQuery(query) {
    // Get user coupons from database
    const userId = "defaultUser";
    const userCoupons = JSON.parse(localStorage.getItem('userCoupons') || '{}');
    const coupons = userCoupons[userId] || [];

    // Use enhanced NLP processor if available
    if (nlpProcessor) {
        try {
            return nlpProcessor.processQuery(query, coupons);
        } catch (error) {
            console.error('NLP processing error:', error);
            // Fall back to basic processing
        }
    }

    // Fallback to basic processing if enhanced NLP fails
    return processChatbotQueryBasic(query, coupons);
}

// Basic fallback processing (simplified version of original)
function processChatbotQueryBasic(query, coupons) {
    const lowerQuery = query.toLowerCase().trim();
    
    // Basic intent matching
    if (lowerQuery.match(/\b(hi|hello|hey|good morning|good afternoon|good evening|greetings)\b/)) {
        return "Hello! 👋 I'm your AI Coupon Assistant. I help you maximize savings with intelligent coupon recommendations.\n\nI can help you with:\n• Best discount coupons\n• Coupon expiry tracking\n• Category-based recommendations\n• App-specific offers\n• Maximum savings calculations\n\nWhat would you like to know?";
    }

    if (lowerQuery.match(/\b(help|what can you do|how can you help|commands|capabilities|features)\b/)) {
        return "I'm an Intelligent Coupon Assistant! 🎯\n\n✅ Best Discount Finder\n   Ask: 'Best coupon for food delivery today?'\n\n✅ Expiry Tracker\n   Ask: 'Any Swiggy coupons expiring soon?'\n\n✅ Category Recommendations\n   Ask: 'Best discount for Amazon?'\n\n✅ Maximum Savings Calculator\n   Ask: 'Which coupon gives maximum discount for fashion?'\n\n✅ Unused Coupon Finder\n   Ask: 'Do I have any unused coupons?'\n\n✅ General Queries\n   Just ask naturally!";
    }

    if (lowerQuery.match(/\b(how many|count|total|number of)\s*(coupons|codes)?\b/)) {
        const activeCoupons = filterActiveCoupons(coupons);
        const unusedCoupons = getUnusedCoupons(coupons);
        
        if (coupons.length === 0) {
            return "You currently have 0 coupons. Add coupons from the 'Add Coupon' page to get started!";
        }
        
        return `📊 Your Coupon Stats:\n\n• Total Coupons: ${coupons.length}\n• Active Coupons: ${activeCoupons.length}\n• Unused Coupons: ${unusedCoupons.length}\n\nWould you like to know about best discounts or expiring coupons?`;
    }

    if (lowerQuery.match(/\b(expir|expires|expiry|when does|valid until|valid till|until when|expiring|expire)\b/)) {
        return handleExpiryQuery(lowerQuery, coupons);
    }

    if (lowerQuery.match(/\b(best|good|top|recommended|suggest|maximum|highest|greatest|any|show|list|give me|find|search)\s*(discount|coupon|coupons|deal|deals|offer|offers|savings)?\s*(for|in|on)?\s*([a-z\s]+)?\b/)) {
        return handleBestCouponQuery(lowerQuery, coupons);
    }

    if (lowerQuery.match(/\b(unused|not used|available|not redeemed|active)\s*(coupon|coupons)?\b/)) {
        return handleUnusedCoupons(coupons);
    }

    if (lowerQuery.match(/\b(code|codes|coupon code|show codes|list codes|all codes|give me codes)\b/)) {
        return handleCouponCodes(coupons);
    }

    if (lowerQuery.match(/\b(save|saving|savings|maximum|max|discount|how can i save|how to save more)\b/)) {
        return handleSavingsQuery(lowerQuery, coupons);
    }

    const searchResult = handleSearchQuery(lowerQuery, coupons);
    if (searchResult) {
        return searchResult;
    }

    return "I'm here to help you with coupons! 🤖\n\nTry asking me:\n• 'Best coupon for food delivery today?'\n• 'Any coupons expiring soon?'\n• 'How can I save more on Amazon?'\n• 'Show me all unused coupons'\n• Or say 'help' for more options!";
}

// ============================================
// LAYER 2: COUPON FILTERING ENGINE
// ============================================

// Handle expiry-related queries
function handleExpiryQuery(query, coupons) {
    // Extract app name or coupon name from query - expanded list
    const appNames = ['swiggy', 'zomato', 'amazon', 'flipkart', 'myntra', 'ajio', 'bookmyshow', 'uber', 'makemytrip', 'paytm'];
    let mentionedApp = null;
    for (let app of appNames) {
        if (query.includes(app)) {
            mentionedApp = app;
            break;
        }
    }

    // Check for "today" or "soon"
    const expiringToday = query.match(/\b(today|now)\b/);
    const expiringSoon = query.match(/\b(soon|in (few|some) days|this week)\b/);
    const allExpiring = query.match(/\b(all|list|show|any)\s*(expiring|expir)\b/);

    if (allExpiring || expiringSoon || expiringToday) {
        const days = expiringToday ? 0 : 7;
        let expiringCoupons = getExpiringCoupons(coupons, days);

        if (mentionedApp) {
            expiringCoupons = filterCouponsByApp(expiringCoupons, mentionedApp);
        }

        if (expiringCoupons.length === 0) {
            return mentionedApp 
                ? `Great! No ${mentionedApp} coupons are expiring ${expiringToday ? 'today' : 'soon'}.`
                : `Great! None of your coupons are expiring ${expiringToday ? 'today' : 'in the next 7 days'}.`;
        }

        let response = `📅 Coupons expiring ${expiringToday ? 'today' : 'soon'}${mentionedApp ? ` (${mentionedApp})` : ''}:\n\n`;
        expiringCoupons.forEach(coupon => {
            response += formatCouponInfo(coupon, true) + '\n\n';
        });
        return response.trim();
    }

    // Search for specific coupon expiry - improved matching
    const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'when', 'does', 'expire', 'expires', 'expiry', 'expiring', 'any', 'all', 'show', 'list'];
    const words = query.split(/\s+/).filter(w => w.length > 2 && !stopWords.includes(w.toLowerCase()));
    const foundCoupons = coupons.filter(coupon => {
        const titleLower = (coupon.title || '').toLowerCase();
        const codeLower = (coupon.code || '').toLowerCase();
        const categoryLower = (coupon.category || '').toLowerCase();
        return words.some(word => {
            const wordLower = word.toLowerCase();
            return titleLower.includes(wordLower) || 
                   codeLower.includes(wordLower) || 
                   categoryLower.includes(wordLower);
        });
    });

    if (foundCoupons.length > 0) {
        let response = `📅 Expiry Information:\n\n`;
        foundCoupons.forEach(coupon => {
            response += formatCouponInfo(coupon, true) + '\n\n';
        });
        return response.trim();
    }

    // If no specific match, show all coupons with expiry dates
    if (coupons.length > 0) {
        let response = `📅 All Coupons with Expiry Dates:\n\n`;
        coupons.slice(0, 10).forEach(coupon => {
            response += formatCouponInfo(coupon, true) + '\n\n';
        });
        if (coupons.length > 10) {
            response += `... and ${coupons.length - 10} more coupons. Ask about a specific app or category for more details.`;
        }
        return response.trim();
    }

    return "You don't have any coupons yet. Add some coupons to track their expiry dates!";
}

// Handle best coupon queries
function handleBestCouponQuery(query, coupons) {
    // Extract order amount if mentioned
    const amountMatch = query.match(/₹?(\d+)/);
    const orderAmount = amountMatch ? parseFloat(amountMatch[1]) : 1000; // Default ₹1000

    // Extract app/category - improved matching with more keywords
    const apps = ['swiggy', 'zomato', 'amazon', 'flipkart', 'myntra', 'ajio', 'bookmyshow', 'uber', 'makemytrip', 'paytm'];
    const categoryMap = {
        'food': ['food', 'restaurant', 'dining', 'delivery', 'eat', 'order'],
        'electronics': ['electronics', 'electronic', 'tech', 'gadget', 'mobile', 'laptop', 'phone'],
        'fashion': ['fashion', 'clothing', 'apparel', 'wear', 'style', 'shopping', 'shop'],
        'entertainment': ['entertainment', 'movie', 'theater', 'cinema', 'streaming'],
        'travel': ['travel', 'flight', 'hotel', 'booking', 'trip']
    };
    
    let targetApp = null;
    let targetCategory = null;

    // Check for apps first
    for (let app of apps) {
        if (query.includes(app)) {
            targetApp = app;
            break;
        }
    }

    // Check for categories if no app found
    if (!targetApp) {
        for (let [category, keywords] of Object.entries(categoryMap)) {
            for (let keyword of keywords) {
                if (query.includes(keyword)) {
                    targetCategory = category;
                    break;
                }
            }
            if (targetCategory) break;
        }
    }

    // For "any X coupons" or "show X coupons" queries, show all matching coupons
    const isShowAllQuery = query.match(/\b(any|show|list|give me|find|search|all)\s*(coupon|coupons)/);
    
    // Get matching coupons - don't filter active only for "show" queries
    let matchingCoupons = [];
    if (targetApp) {
        matchingCoupons = filterCouponsByApp(coupons, targetApp);
    } else if (targetCategory) {
        matchingCoupons = filterCouponsByCategory(coupons, targetCategory);
    } else {
        // If no specific target, try to extract from query
        const words = query.split(/\s+/).filter(w => w.length > 2 && !['any', 'show', 'list', 'give', 'me', 'find', 'search', 'all', 'coupon', 'coupons', 'best', 'good', 'top'].includes(w));
        matchingCoupons = coupons.filter(coupon => {
            const titleLower = (coupon.title || '').toLowerCase();
            const categoryLower = (coupon.category || '').toLowerCase();
            return words.some(word => titleLower.includes(word) || categoryLower.includes(word));
        });
    }

    // Filter active only if specifically asking for "best" or "top"
    const isBestQuery = query.match(/\b(best|top|maximum|highest|greatest)/);
    if (isBestQuery && matchingCoupons.length > 0) {
        matchingCoupons = filterActiveCoupons(matchingCoupons);
    }

    if (matchingCoupons.length === 0) {
        const target = targetApp || targetCategory || 'requested category';
        // Show all coupons if no matches to help user
        return `I couldn't find any coupons for "${target}".\n\nYou have ${coupons.length} total coupon${coupons.length !== 1 ? 's' : ''} in your collection. Try asking about a specific app or category, or say "show me all coupons" to see everything.`;
    }

    // For "show all" queries, display all matching coupons
    if (isShowAllQuery || matchingCoupons.length <= 3) {
        let response = `${targetApp || targetCategory || 'Matching'} Coupons (${matchingCoupons.length}):\n\n`;
        matchingCoupons.forEach(coupon => {
            response += formatCouponInfo(coupon, true) + '\n\n';
        });
        return response.trim();
    }

    // For "best" queries, show best coupon with alternatives
    const bestCoupon = getBestCoupon(matchingCoupons, targetApp || targetCategory, orderAmount);
    if (!bestCoupon) {
        let response = `${targetApp || targetCategory || 'Matching'} Coupons:\n\n`;
        matchingCoupons.slice(0, 5).forEach(coupon => {
            response += formatCouponInfo(coupon, true) + '\n\n';
        });
        return response.trim();
    }

    // Format intelligent response
    let response = `🎯 Best Coupon Recommendation:\n\n`;
    response += formatCouponInfo(bestCoupon, true);
    
    // Calculate and explain savings
    const effectiveDiscount = calculateEffectiveDiscount(bestCoupon, orderAmount);
    if (effectiveDiscount > 0) {
        response += `\n\n💡 Savings Analysis:\n`;
        response += `For an order of ₹${orderAmount}:\n`;
        response += `• Effective Discount: ₹${effectiveDiscount.toFixed(2)}\n`;
        if (bestCoupon.minOrder && orderAmount < bestCoupon.minOrder) {
            response += `⚠️ Note: This coupon requires minimum order of ₹${bestCoupon.minOrder}`;
        }
    }

    // Show alternatives
    const ranked = rankCouponsBySavings(matchingCoupons, orderAmount).slice(1, 4);
    if (ranked.length > 0) {
        response += `\n\n📋 Other options:\n`;
        ranked.forEach((coupon, idx) => {
            const savings = coupon.effectiveDiscount || calculateEffectiveDiscount(coupon, orderAmount);
            response += `${idx + 1}. ${coupon.code} - ${coupon.title} - Save ₹${savings.toFixed(2)}\n`;
        });
    }

    return response;
}

// Handle unused coupons query
function handleUnusedCoupons(coupons) {
    const unusedCoupons = getUnusedCoupons(coupons);

    if (unusedCoupons.length === 0) {
        return "All your coupons have been used or expired. Add new coupons to continue saving!";
    }

    let response = `✅ You have ${unusedCoupons.length} unused active coupon${unusedCoupons.length > 1 ? 's' : ''}:\n\n`;
    
    // Rank by savings potential
    const ranked = rankCouponsBySavings(unusedCoupons, 1000);
    ranked.slice(0, 10).forEach((coupon, idx) => {
        response += `${idx + 1}. ${formatCouponInfo(coupon, false)}\n\n`;
    });

    return response.trim();
}

// Handle coupon codes query
function handleCouponCodes(coupons) {
    const activeCoupons = filterActiveCoupons(coupons);

    if (activeCoupons.length === 0) {
        return "You don't have any active coupon codes. Add some coupons to get started!";
    }

    let response = `🎟️ Your Active Coupon Codes (${activeCoupons.length}):\n\n`;
    
    activeCoupons.forEach(coupon => {
        const days = daysUntil(coupon.expiry);
        let discountInfo = '';
        if (coupon.discountType && coupon.discountValue) {
            if (coupon.discountType === 'percentage') {
                discountInfo = `${coupon.discountValue}%`;
            } else {
                discountInfo = `₹${coupon.discountValue}`;
            }
        }
        response += `• ${coupon.code} ${discountInfo ? `(${discountInfo} off)` : ''} - ${coupon.category}\n`;
        response += `  "${coupon.title}" - Expires: ${coupon.expiry} (${days} day${days > 1 ? 's' : ''} left)\n\n`;
    });

    return response.trim();
}

// Handle savings/maximum discount queries
function handleSavingsQuery(query, coupons) {
    // Extract category/app if mentioned
    let target = null;
    const apps = ['swiggy', 'zomato', 'amazon', 'flipkart', 'myntra'];
    const categories = ['food', 'electronics', 'fashion'];
    
    for (let app of apps) {
        if (query.includes(app)) {
            target = app;
            break;
        }
    }
    if (!target) {
        for (let category of categories) {
            if (query.includes(category)) {
                target = category;
                break;
            }
        }
    }

    // Get best coupon with maximum savings
    const bestCoupon = getBestCoupon(coupons, target, 1000);

    if (!bestCoupon) {
        return target 
            ? `I couldn't find any active coupons for ${target}. Add some coupons to save more!`
            : "To maximize savings, I need to know which category you're interested in. Try:\n• 'How can I save more on Amazon?'\n• 'Maximum discount for food?'";
    }

    let response = `💰 Maximum Savings Recommendation:\n\n`;
    response += formatCouponInfo(bestCoupon, true);
    
    const maxSavings = calculateEffectiveDiscount(bestCoupon, 5000); // Assume higher order for max savings
    response += `\n\n💡 Maximum Savings Potential:\n`;
    response += `For larger orders, you can save up to ₹${maxSavings.toFixed(2)} with this coupon.`;

    return response;
}

// Handle search queries
function handleSearchQuery(query, coupons) {
    // Remove common stop words but keep important ones
    const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'show', 'list', 'find', 'search', 'get', 'give', 'me', 'my', 'i', 'have', 'has', 'is', 'are', 'do', 'does', 'what', 'where', 'when', 'how'];
    const words = query.split(/\s+/).filter(w => w.length > 2 && !stopWords.includes(w.toLowerCase()));
    
    if (words.length === 0) {
        return null;
    }

    // Also check for common coupon-related terms
    const hasCouponTerm = query.match(/\b(coupon|coupons|code|codes|discount|deal|offer)\b/);
    
    const foundCoupons = coupons.filter(coupon => {
        const titleLower = (coupon.title || '').toLowerCase();
        const codeLower = (coupon.code || '').toLowerCase();
        const categoryLower = (coupon.category || '').toLowerCase();
        
        return words.some(word => {
            const wordLower = word.toLowerCase();
            return titleLower.includes(wordLower) || 
                   codeLower.includes(wordLower) || 
                   categoryLower.includes(wordLower);
        });
    });

    if (foundCoupons.length > 0 || hasCouponTerm) {
        if (foundCoupons.length > 0) {
            let response = `🔍 Found ${foundCoupons.length} coupon${foundCoupons.length > 1 ? 's' : ''}:\n\n`;
            foundCoupons.forEach(coupon => {
                response += formatCouponInfo(coupon, true) + '\n\n';
            });
            return response.trim();
        }
        // If has coupon term but no matches, show all coupons
        if (hasCouponTerm && coupons.length > 0) {
            let response = `📋 All Your Coupons (${coupons.length}):\n\n`;
            coupons.forEach(coupon => {
                response += formatCouponInfo(coupon, true) + '\n\n';
            });
            return response.trim();
        }
    }

    return null;
}

// Helper function to calculate days until expiry
function daysUntil(dateStr) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const d = new Date(dateStr);
    d.setHours(0, 0, 0, 0);
    return Math.round((d - today) / 86400000);
}