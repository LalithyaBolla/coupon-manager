// enhanced-nlp.js - Advanced NLP Processing for Coupon Assistant
// Uses modern NLP techniques for better intent understanding

class EnhancedNLPProcessor {
    constructor() {
        this.initializeNLP();
    }

    initializeNLP() {
        // Intent patterns with weighted scoring
        this.intentPatterns = {
            GREETING: {
                patterns: [
                    /\b(hi|hello|hey|good\s+(morning|afternoon|evening)|greetings|hai|hii)\b/i,
                    /\b(what\'?s\s+up|howdy|sup)\b/i
                ],
                weight: 2
            },
            BEST_COUPON: {
                patterns: [
                    /\b(best|top|recommended|suggest|greatest|maximum|highest)\s+(coupon|coupons|discount|deal|offer)/i,
                    /\b(which|what)\s+(coupon|coupons|discount)\s+(is|are)\s+(best|good|top)/i,
                    /\b(show|give|find|search|get)\s+me\s+(the\s+)?(best|top|good)\s+(coupon|coupons)/i,
                    /\b(any|show|list)\s+(good|best)?\s*(coupon|coupons)\s+(for|in|on)/i
                ],
                weight: 3
            },
            EXPIRY_QUERY: {
                patterns: [
                    /\b(when|what)\s+(does|do)\s+.*\s+(expire|expires|expiry)/i,
                    /\b(expir|expires|expiry|expiring|expire)\b/i,
                    /\b(valid|validity)\s+(until|till|for)/i,
                    /\b(expiring|expire)\s+(soon|today|tomorrow)/i
                ],
                weight: 3
            },
            SEARCH_COUPON: {
                patterns: [
                    /\b(find|search|look|show|list|get|give)\s+(me\s+)?(coupon|coupons|codes)/i,
                    /\b(any|some|all)\s+(coupon|coupons)\s+(for|in|on)/i,
                    /\b(coupon|coupons)\s+(for|in|on)\s+/i,
                    /\b(do\s+you\s+have|got\s+any)\s+(coupon|coupons)/i
                ],
                weight: 2
            },
            COUNT_COUPONS: {
                patterns: [
                    /\b(how\s+many|count|total|number\s+of)\s+(coupon|coupons|codes)/i,
                    /\b(how\s+many|count)\s+(do|does)\s+(i|you)\s+(have)/i
                ],
                weight: 3
            },
            UNUSED_COUPONS: {
                patterns: [
                    /\b(unused|not\s+used|available|active|not\s+redeemed)\s+(coupon|coupons)/i,
                    /\b(do|does)\s+(i|you)\s+(have|got)\s+any\s+(unused|available)/i
                ],
                weight: 3
            },
            COUPON_CODES: {
                patterns: [
                    /\b(code|codes|coupon\s+code|coupon\s+codes)/i,
                    /\b(show|list|give|get)\s+(me\s+)?(all|my)\s+(code|codes)/i
                ],
                weight: 2
            },
            SAVINGS_QUERY: {
                patterns: [
                    /\b(how|what)\s+(can|should)\s+(i|you)\s+(save|save\s+more)/i,
                    /\b(maximum|max|highest)\s+(savings|discount|saving)/i,
                    /\b(save|saving|savings)\s+(more|money|amount)/i
                ],
                weight: 3
            },
            HELP: {
                patterns: [
                    /\b(help|what\s+can\s+you\s+do|how\s+can\s+you\s+help|commands|capabilities|features)\b/i
                ],
                weight: 2
            }
        };

        // Enhanced entity extraction patterns
        this.entityPatterns = {
            apps: {
                'swiggy': ['swiggy', 'swigy'],
                'zomato': ['zomato', 'zomatto'],
                'amazon': ['amazon', 'amzn'],
                'flipkart': ['flipkart', 'fk'],
                'myntra': ['myntra'],
                'ajio': ['ajio'],
                'bookmyshow': ['bookmyshow', 'bms', 'book my show'],
                'uber': ['uber'],
                'makemytrip': ['makemytrip', 'mmt', 'make my trip'],
                'paytm': ['paytm'],
                'phonepe': ['phonepe', 'phone pe'],
                'gpay': ['gpay', 'google pay', 'googlepay']
            },
            categories: {
                'food': ['food', 'restaurant', 'dining', 'delivery', 'eat', 'order', 'meal', 'lunch', 'dinner', 'breakfast'],
                'electronics': ['electronics', 'electronic', 'tech', 'gadget', 'mobile', 'laptop', 'phone', 'device', 'computer'],
                'fashion': ['fashion', 'clothing', 'apparel', 'wear', 'style', 'dress', 'shirt', 'shoes'],
                'shopping': ['shopping', 'shop', 'buy', 'purchase', 'store'],
                'entertainment': ['entertainment', 'movie', 'cinema', 'theater', 'streaming', 'film'],
                'travel': ['travel', 'flight', 'hotel', 'booking', 'trip', 'journey', 'vacation'],
                'ride': ['ride', 'cab', 'taxi', 'transport'],
                'payment': ['payment', 'wallet', 'pay', 'transaction']
            },
            timeReferences: {
                'today': ['today', 'now'],
                'tomorrow': ['tomorrow'],
                'soon': ['soon', 'in few days', 'this week', 'coming days', 'next few days'],
                'week': ['this week', 'next week'],
                'month': ['this month', 'next month']
            },
            discountTypes: {
                'percentage': ['%', 'percent', 'percentage'],
                'amount': ['₹', 'rupees', 'rs', 'off', 'cashback']
            }
        };

        // Contextual keywords for better understanding
        this.contextKeywords = {
            urgency: ['urgent', 'quickly', 'fast', 'immediate', 'asap'],
            comparison: ['better', 'compare', 'vs', 'versus', 'difference'],
            quantity: ['all', 'many', 'few', 'some', 'most', 'least'],
            quality: ['best', 'good', 'top', 'excellent', 'great', 'amazing']
        };
    }

    // Main processing method
    processQuery(query, coupons = []) {
        const normalizedQuery = this.normalizeQuery(query);
        const intent = this.classifyIntent(normalizedQuery);
        const entities = this.extractEntities(normalizedQuery);
        const context = this.analyzeContext(normalizedQuery);
        
        return this.generateResponse(intent, entities, context, coupons, query);
    }

    // Normalize query for better processing
    normalizeQuery(query) {
        return query
            .toLowerCase()
            .trim()
            .replace(/[^\w\s₹%]/g, ' ') // Keep only words, spaces, ₹, %
            .replace(/\s+/g, ' '); // Normalize spaces
    }

    // Advanced intent classification with scoring
    classifyIntent(query) {
        const scores = {};
        
        for (const [intent, config] of Object.entries(this.intentPatterns)) {
            let score = 0;
            
            for (const pattern of config.patterns) {
                const matches = query.match(pattern);
                if (matches) {
                    score += config.weight * matches.length;
                }
            }
            
            if (score > 0) {
                scores[intent] = score;
            }
        }

        // Return highest scoring intent or GENERAL as fallback
        if (Object.keys(scores).length === 0) {
            return 'GENERAL';
        }

        return Object.keys(scores).reduce((a, b) => scores[a] > scores[b] ? a : b);
    }

    // Enhanced entity extraction
    extractEntities(query) {
        const entities = {
            app: null,
            category: null,
            timeReference: null,
            orderAmount: null,
            discountType: null,
            couponCode: null,
            urgency: false,
            comparison: false
        };

        // Extract app names
        for (const [app, variations] of Object.entries(this.entityPatterns.apps)) {
            for (const variation of variations) {
                if (query.includes(variation)) {
                    entities.app = app;
                    break;
                }
            }
            if (entities.app) break;
        }

        // Extract categories
        for (const [category, keywords] of Object.entries(this.entityPatterns.categories)) {
            for (const keyword of keywords) {
                if (query.includes(keyword)) {
                    entities.category = category;
                    break;
                }
            }
            if (entities.category) break;
        }

        // Extract time references
        for (const [timeRef, keywords] of Object.entries(this.entityPatterns.timeReferences)) {
            for (const keyword of keywords) {
                if (query.includes(keyword)) {
                    entities.timeReference = timeRef;
                    break;
                }
            }
            if (entities.timeReference) break;
        }

        // Extract order amount
        const amountMatch = query.match(/₹?\s*(\d+)\s*(rupees|rs|₹)?/);
        if (amountMatch) {
            entities.orderAmount = parseFloat(amountMatch[1]);
        }

        // Extract coupon code (uppercase alphanumeric)
        const codeMatch = query.match(/\b([A-Z0-9]{4,})\b/);
        if (codeMatch) {
            entities.couponCode = codeMatch[1];
        }

        // Check for urgency and comparison context
        entities.urgency = this.contextKeywords.urgency.some(word => query.includes(word));
        entities.comparison = this.contextKeywords.comparison.some(word => query.includes(word));

        return entities;
    }

    // Analyze query context for better responses
    analyzeContext(query) {
        return {
            isQuestion: query.includes('?') || query.match(/\b(what|when|where|how|which|why)\b/),
            isRequest: query.match(/\b(show|give|find|get|list)\b/),
            isComparison: this.contextKeywords.comparison.some(word => query.includes(word)),
            hasUrgency: this.contextKeywords.urgency.some(word => query.includes(word)),
            sentiment: this.analyzeSentiment(query)
        };
    }

    // Simple sentiment analysis
    analyzeSentiment(query) {
        const positive = ['good', 'great', 'best', 'excellent', 'amazing', 'love', 'like'];
        const negative = ['bad', 'worst', 'hate', 'terrible', 'awful', 'useless'];
        
        const positiveCount = positive.filter(word => query.includes(word)).length;
        const negativeCount = negative.filter(word => query.includes(word)).length;
        
        if (positiveCount > negativeCount) return 'positive';
        if (negativeCount > positiveCount) return 'negative';
        return 'neutral';
    }

    // Generate intelligent responses based on intent and entities
    generateResponse(intent, entities, context, coupons, originalQuery) {
        switch (intent) {
            case 'GREETING':
                return this.handleGreeting(context);
            
            case 'BEST_COUPON':
                return this.handleBestCoupon(entities, coupons, context);
            
            case 'EXPIRY_QUERY':
                return this.handleExpiryQuery(entities, coupons, context);
            
            case 'SEARCH_COUPON':
                return this.handleSearchCoupon(entities, coupons, context);
            
            case 'COUNT_COUPONS':
                return this.handleCountCoupons(coupons, context);
            
            case 'UNUSED_COUPONS':
                return this.handleUnusedCoupons(coupons, context);
            
            case 'COUPON_CODES':
                return this.handleCouponCodes(coupons, context);
            
            case 'SAVINGS_QUERY':
                return this.handleSavingsQuery(entities, coupons, context);
            
            case 'HELP':
                return this.handleHelp(context);
            
            default:
                return this.handleGeneral(originalQuery, entities, coupons, context);
        }
    }

    // Intent handlers with enhanced responses
    handleGreeting(context) {
        const greetings = [
            "Hello! 👋 I'm your AI Coupon Assistant with advanced understanding capabilities.",
            "Hi there! 🤖 Ready to help you maximize your savings with intelligent coupon recommendations.",
            "Hey! 👋 Your smart coupon assistant is here to help you save more money!"
        ];
        
        const greeting = greetings[Math.floor(Math.random() * greetings.length)];
        
        return `${greeting}\n\n✨ I can help you with:\n• Finding best discount coupons\n• Tracking expiry dates\n• Category-based recommendations\n• Maximum savings calculations\n• Smart coupon suggestions\n\nWhat would you like to know about your coupons?`;
    }

    handleBestCoupon(entities, coupons, context) {
        const orderAmount = entities.orderAmount || 1000;
        let filteredCoupons = filterActiveCoupons(coupons);
        
        // Apply filters based on entities
        if (entities.app) {
            filteredCoupons = filterCouponsByApp(filteredCoupons, entities.app);
        } else if (entities.category) {
            filteredCoupons = filterCouponsByCategory(filteredCoupons, entities.category);
        }

        if (filteredCoupons.length === 0) {
            const target = entities.app || entities.category;
            return target 
                ? `I couldn't find any active coupons for ${target}. Would you like to see coupons from other categories?`
                : "You don't have any active coupons right now. Add some coupons to get personalized recommendations!";
        }

        // Get best coupon with intelligent ranking
        const rankedCoupons = rankCouponsBySavings(filteredCoupons, orderAmount);
        const bestCoupon = rankedCoupons[0];

        let response = `🎯 Best Coupon Recommendation:\n\n${formatCouponInfo(bestCoupon, true)}`;
        
        // Add savings analysis
        const savings = calculateEffectiveDiscount(bestCoupon, orderAmount);
        if (savings > 0) {
            response += `\n\n💰 Savings Analysis:\nFor an order of ₹${orderAmount}, you'll save ₹${savings.toFixed(2)}`;
        }

        // Show alternatives if available
        if (rankedCoupons.length > 1) {
            response += `\n\n📋 Other great options:`;
            rankedCoupons.slice(1, 3).forEach((coupon, idx) => {
                const altSavings = calculateEffectiveDiscount(coupon, orderAmount);
                response += `\n${idx + 2}. ${coupon.code} - Save ₹${altSavings.toFixed(2)}`;
            });
        }

        return response;
    }

    handleExpiryQuery(entities, coupons, context) {
        let filteredCoupons = coupons;
        
        // Filter by app if specified
        if (entities.app) {
            filteredCoupons = filterCouponsByApp(filteredCoupons, entities.app);
        }

        // Filter by time reference
        if (entities.timeReference === 'today') {
            filteredCoupons = getExpiringCoupons(filteredCoupons, 0);
        } else if (entities.timeReference === 'tomorrow') {
            filteredCoupons = getExpiringCoupons(filteredCoupons, 1);
        } else if (entities.timeReference === 'soon') {
            filteredCoupons = getExpiringCoupons(filteredCoupons, 7);
        }

        if (filteredCoupons.length === 0) {
            const timeText = entities.timeReference ? ` ${entities.timeReference}` : '';
            const appText = entities.app ? ` for ${entities.app}` : '';
            return `Great news! No coupons are expiring${timeText}${appText}. Your coupons are safe for now! 🎉`;
        }

        let response = `📅 Expiry Information${entities.app ? ` (${entities.app})` : ''}:\n\n`;
        
        // Sort by expiry date (closest first)
        filteredCoupons
            .sort((a, b) => new Date(a.expiry) - new Date(b.expiry))
            .forEach(coupon => {
                response += formatCouponInfo(coupon, true) + '\n\n';
            });

        // Add helpful tip
        if (entities.timeReference === 'today' || entities.timeReference === 'tomorrow') {
            response += "💡 Tip: Use these coupons soon to avoid missing out on savings!";
        }

        return response.trim();
    }

    handleSearchCoupon(entities, coupons, context) {
        let filteredCoupons = coupons;
        
        if (entities.app) {
            filteredCoupons = filterCouponsByApp(filteredCoupons, entities.app);
        } else if (entities.category) {
            filteredCoupons = filterCouponsByCategory(filteredCoupons, entities.category);
        }

        if (filteredCoupons.length === 0) {
            const target = entities.app || entities.category || 'your search';
            return `I couldn't find any coupons matching ${target}. Try searching for a different app or category!`;
        }

        const target = entities.app || entities.category || 'matching';
        let response = `🔍 Found ${filteredCoupons.length} ${target} coupon${filteredCoupons.length > 1 ? 's' : ''}:\n\n`;
        
        // Show active coupons first
        const activeCoupons = filterActiveCoupons(filteredCoupons);
        const expiredCoupons = filteredCoupons.filter(c => isExpired(c.expiry));
        
        activeCoupons.forEach(coupon => {
            response += formatCouponInfo(coupon, true) + '\n\n';
        });

        if (expiredCoupons.length > 0) {
            response += `\n❌ Expired coupons (${expiredCoupons.length}):\n`;
            expiredCoupons.slice(0, 3).forEach(coupon => {
                response += `• ${coupon.code} - ${coupon.title} (Expired)\n`;
            });
        }

        return response.trim();
    }

    handleCountCoupons(coupons, context) {
        const total = coupons.length;
        const active = filterActiveCoupons(coupons).length;
        const unused = getUnusedCoupons(coupons).length;
        const expiring = getExpiringCoupons(coupons, 7).length;

        let response = `📊 Your Coupon Statistics:\n\n`;
        response += `• Total Coupons: ${total}\n`;
        response += `• Active Coupons: ${active}\n`;
        response += `• Unused Coupons: ${unused}\n`;
        response += `• Expiring Soon: ${expiring}`;

        if (expiring > 0) {
            response += `\n\n⚠️ ${expiring} coupon${expiring > 1 ? 's' : ''} expiring in the next 7 days!`;
        }

        if (unused > 0) {
            response += `\n\n💡 You have ${unused} unused coupon${unused > 1 ? 's' : ''} ready to save you money!`;
        }

        return response;
    }

    handleUnusedCoupons(coupons, context) {
        const unusedCoupons = getUnusedCoupons(coupons);

        if (unusedCoupons.length === 0) {
            return "All your active coupons have been used! 🎉 Add new coupons to continue saving.";
        }

        let response = `✅ You have ${unusedCoupons.length} unused coupon${unusedCoupons.length > 1 ? 's' : ''}:\n\n`;
        
        // Rank by potential savings
        const ranked = rankCouponsBySavings(unusedCoupons, 1000);
        ranked.forEach((coupon, idx) => {
            response += `${idx + 1}. ${formatCouponInfo(coupon, true)}\n\n`;
        });

        response += "💡 Pro tip: Use the highest value coupons first to maximize savings!";
        
        return response.trim();
    }

    handleCouponCodes(coupons, context) {
        const activeCoupons = filterActiveCoupons(coupons);

        if (activeCoupons.length === 0) {
            return "You don't have any active coupon codes right now. Add some coupons to get started! 🎟️";
        }

        let response = `🎟️ Your Active Coupon Codes (${activeCoupons.length}):\n\n`;
        
        activeCoupons.forEach((coupon, idx) => {
            const days = daysUntil(coupon.expiry);
            response += `${idx + 1}. **${coupon.code}** - ${coupon.category}\n`;
            response += `   "${coupon.title}"\n`;
            response += `   Expires in ${days} day${days !== 1 ? 's' : ''}\n\n`;
        });

        response += "💡 Tap any code to copy it instantly!";
        
        return response.trim();
    }

    handleSavingsQuery(entities, coupons, context) {
        const orderAmount = entities.orderAmount || 5000; // Higher amount for max savings
        let targetCoupons = filterActiveCoupons(coupons);
        
        if (entities.app) {
            targetCoupons = filterCouponsByApp(targetCoupons, entities.app);
        } else if (entities.category) {
            targetCoupons = filterCouponsByCategory(targetCoupons, entities.category);
        }

        if (targetCoupons.length === 0) {
            return "Add some coupons to get personalized savings recommendations! 💰";
        }

        const bestCoupon = getBestCoupon(targetCoupons, entities.app || entities.category, orderAmount);
        const maxSavings = calculateEffectiveDiscount(bestCoupon, orderAmount);

        let response = `💰 Maximum Savings Strategy:\n\n`;
        response += formatCouponInfo(bestCoupon, true);
        response += `\n\n🎯 Savings Potential:\n`;
        response += `For orders of ₹${orderAmount}, you can save up to ₹${maxSavings.toFixed(2)}`;

        // Add savings tips
        response += `\n\n💡 Savings Tips:\n`;
        response += `• Combine with cashback offers\n`;
        response += `• Check for minimum order requirements\n`;
        response += `• Use before expiry for maximum benefit`;

        return response;
    }

    handleHelp(context) {
        return `🤖 AI Coupon Assistant Help\n\n` +
               `I understand natural language and can help you with:\n\n` +
               `🎯 **Smart Recommendations**\n` +
               `"Best coupon for Swiggy today?"\n` +
               `"Which gives maximum discount for Amazon?"\n\n` +
               `📅 **Expiry Tracking**\n` +
               `"Any coupons expiring soon?"\n` +
               `"When does my Zomato coupon expire?"\n\n` +
               `🔍 **Smart Search**\n` +
               `"Show me all food coupons"\n` +
               `"Any ride coupons available?"\n\n` +
               `💰 **Savings Analysis**\n` +
               `"How can I save more on shopping?"\n` +
               `"Maximum discount for ₹2000 order?"\n\n` +
               `Just ask me naturally - I'll understand! 😊`;
    }

    handleGeneral(originalQuery, entities, coupons, context) {
        // Try to extract meaning from general queries
        const words = originalQuery.toLowerCase().split(/\s+/);
        const couponRelated = words.some(word => 
            ['coupon', 'coupons', 'discount', 'offer', 'deal', 'save', 'savings'].includes(word)
        );

        if (couponRelated && coupons.length > 0) {
            // Show general coupon overview
            const active = filterActiveCoupons(coupons).length;
            const expiring = getExpiringCoupons(coupons, 7).length;
            
            let response = `📋 Here's your coupon overview:\n\n`;
            response += `• ${active} active coupons available\n`;
            if (expiring > 0) {
                response += `• ${expiring} expiring in next 7 days\n`;
            }
            response += `\nTry asking:\n`;
            response += `• "Best coupon for food delivery?"\n`;
            response += `• "Any coupons expiring soon?"\n`;
            response += `• "Show me Amazon coupons"`;
            
            return response;
        }

        return `I'm here to help with your coupons! 🎟️\n\n` +
               `Try asking me:\n` +
               `• "Best coupon for [app/category]?"\n` +
               `• "Any coupons expiring soon?"\n` +
               `• "Show me all unused coupons"\n` +
               `• "How can I save more?"\n\n` +
               `Or say "help" for more options!`;
    }
}

// Export for use in other files
if (typeof window !== 'undefined') {
    window.EnhancedNLPProcessor = EnhancedNLPProcessor;
}