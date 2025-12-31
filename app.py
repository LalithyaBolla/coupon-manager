"""
Enhanced Flask Backend for Intelligent Coupon Assistant
Provides advanced NLP-based intent understanding and entity extraction
Uses modern NLP techniques for better user intent recognition
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import re
from datetime import datetime, timedelta
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend requests

# ============================================
# ADVANCED INTENT CLASSIFICATION & NLP
# ============================================

class AdvancedIntentClassifier:
    def __init__(self):
        # Enhanced intent patterns with context awareness
        self.intent_patterns = {
            'GREETING': {
                'patterns': [
                    r'\b(hi|hello|hey|good\s+(morning|afternoon|evening)|greetings|hai|hii)\b',
                    r'\b(what\'?s\s+up|howdy|sup|yo)\b',
                    r'\b(how\s+are\s+you|how\s+do\s+you\s+do)\b'
                ],
                'weight': 3,
                'context': ['start', 'casual']
            },
            'BEST_COUPON': {
                'patterns': [
                    r'\b(best|top|recommended|suggest|greatest|maximum|highest)\s+(coupon|coupons|discount|deal|offer)',
                    r'\b(which|what)\s+(coupon|coupons|discount)\s+(is|are)\s+(best|good|top|recommended)',
                    r'\b(show|give|find|search|get)\s+me\s+(the\s+)?(best|top|good|recommended)\s+(coupon|coupons)',
                    r'\b(any|show|list|give)\s+(good|best|top)?\s*(coupon|coupons)\s+(for|in|on)',
                    r'\b(what\'?s\s+the\s+best|which\s+is\s+better)\s+(coupon|discount)',
                    r'\b(recommend|suggestion|advice)\s+(for|about)\s+(coupon|discount)'
                ],
                'weight': 4,
                'context': ['recommendation', 'comparison']
            },
            'EXPIRY_QUERY': {
                'patterns': [
                    r'\b(when|what\s+time)\s+(does|do|will)\s+.*\s+(expire|expires|expiry)',
                    r'\b(expir|expires|expiry|expiring|expire)\b',
                    r'\b(valid|validity)\s+(until|till|for|through)',
                    r'\b(expiring|expire)\s+(soon|today|tomorrow|this\s+week)',
                    r'\b(how\s+long|until\s+when)\s+(valid|good|active)',
                    r'\b(check\s+expiry|expiry\s+date|expiration\s+date)\b'
                ],
                'weight': 4,
                'context': ['time', 'urgency']
            },
            'SEARCH_COUPON': {
                'patterns': [
                    r'\b(find|search|look|show|list|get|give)\s+(me\s+)?(coupon|coupons|codes)',
                    r'\b(any|some|all)\s+(coupon|coupons)\s+(for|in|on|available)',
                    r'\b(coupon|coupons)\s+(for|in|on|available)\s+',
                    r'\b(do\s+you\s+have|got\s+any|is\s+there)\s+(coupon|coupons)',
                    r'\b(browse|view|see)\s+(coupon|coupons|deals)',
                    r'\b(what\s+coupon|which\s+coupon)\s+(do\s+i\s+have|are\s+available)'
                ],
                'weight': 3,
                'context': ['search', 'discovery']
            },
            'COUNT_COUPONS': {
                'patterns': [
                    r'\b(how\s+many|count|total|number\s+of)\s+(coupon|coupons|codes)',
                    r'\b(how\s+many|count)\s+(do|does)\s+(i|you)\s+(have|got)',
                    r'\b(total\s+count|count\s+of|number\s+of)\s+(my\s+)?(coupon|coupons)',
                    r'\b(statistics|stats|summary)\s+(of\s+)?(coupon|coupons)'
                ],
                'weight': 4,
                'context': ['statistics', 'overview']
            },
            'UNUSED_COUPONS': {
                'patterns': [
                    r'\b(unused|not\s+used|available|active|not\s+redeemed)\s+(coupon|coupons)',
                    r'\b(do|does)\s+(i|you)\s+(have|got)\s+any\s+(unused|available|active)',
                    r'\b(which\s+coupon|what\s+coupon)\s+(can\s+i\s+use|are\s+unused)',
                    r'\b(ready\s+to\s+use|can\s+be\s+used)\s+(coupon|coupons)'
                ],
                'weight': 4,
                'context': ['availability', 'usage']
            },
            'COUPON_CODES': {
                'patterns': [
                    r'\b(code|codes|coupon\s+code|coupon\s+codes|promo\s+code)',
                    r'\b(show|list|give|get|display)\s+(me\s+)?(all|my)\s+(code|codes)',
                    r'\b(what\s+are\s+the\s+codes|all\s+the\s+codes)',
                    r'\b(copy\s+code|get\s+code|code\s+to\s+copy)'
                ],
                'weight': 3,
                'context': ['codes', 'copy']
            },
            'SAVINGS_QUERY': {
                'patterns': [
                    r'\b(how|what)\s+(can|should|do)\s+(i|you)\s+(save|save\s+more)',
                    r'\b(maximum|max|highest|most)\s+(savings|discount|saving|money)',
                    r'\b(save|saving|savings)\s+(more|money|amount|maximum)',
                    r'\b(best\s+deal|maximum\s+discount|highest\s+savings)',
                    r'\b(how\s+to\s+save|ways\s+to\s+save|save\s+money)'
                ],
                'weight': 4,
                'context': ['optimization', 'savings']
            },
            'COMPARISON_QUERY': {
                'patterns': [
                    r'\b(compare|comparison|vs|versus|better|difference)',
                    r'\b(which\s+is\s+better|what\'?s\s+better)',
                    r'\b(should\s+i\s+use|which\s+should\s+i\s+choose)',
                    r'\b(pros\s+and\s+cons|advantages|disadvantages)'
                ],
                'weight': 3,
                'context': ['comparison', 'decision']
            },
            'HELP': {
                'patterns': [
                    r'\b(help|what\s+can\s+you\s+do|how\s+can\s+you\s+help|commands|capabilities|features)\b',
                    r'\b(how\s+to\s+use|instructions|guide|tutorial)',
                    r'\b(what\s+do\s+you\s+know|what\s+can\s+you\s+tell\s+me)'
                ],
                'weight': 3,
                'context': ['assistance', 'guidance']
            }
        }
        
        # Enhanced entity extraction with synonyms and variations
        self.entity_patterns = {
            'apps': {
                'swiggy': ['swiggy', 'swigy', 'swiggi', 'swiggy app'],
                'zomato': ['zomato', 'zomatto', 'zomato app'],
                'amazon': ['amazon', 'amzn', 'amazon.in', 'amazon app'],
                'flipkart': ['flipkart', 'fk', 'flipkart app'],
                'myntra': ['myntra', 'myntra app'],
                'ajio': ['ajio', 'ajio app'],
                'bookmyshow': ['bookmyshow', 'bms', 'book my show', 'book myshow'],
                'uber': ['uber', 'uber app', 'uber cab'],
                'ola': ['ola', 'ola cab', 'ola app'],
                'makemytrip': ['makemytrip', 'mmt', 'make my trip', 'makemytrip app'],
                'paytm': ['paytm', 'paytm app', 'paytm wallet'],
                'phonepe': ['phonepe', 'phone pe', 'phonepe app'],
                'gpay': ['gpay', 'google pay', 'googlepay', 'g pay'],
                'bigbasket': ['bigbasket', 'big basket', 'bb'],
                'grofers': ['grofers', 'blinkit'],
                'nykaa': ['nykaa', 'nykaa app'],
                'dominos': ['dominos', 'domino\'s', 'dominos pizza'],
                'pizzahut': ['pizza hut', 'pizzahut', 'ph']
            },
            'categories': {
                'food': ['food', 'restaurant', 'dining', 'delivery', 'eat', 'order', 'meal', 'lunch', 'dinner', 'breakfast', 'snack', 'cuisine', 'restaurant', 'takeaway'],
                'electronics': ['electronics', 'electronic', 'tech', 'gadget', 'mobile', 'laptop', 'phone', 'device', 'computer', 'smartphone', 'tablet', 'headphones'],
                'fashion': ['fashion', 'clothing', 'apparel', 'wear', 'style', 'dress', 'shirt', 'shoes', 'accessories', 'jewelry', 'bags'],
                'shopping': ['shopping', 'shop', 'buy', 'purchase', 'store', 'retail', 'marketplace'],
                'entertainment': ['entertainment', 'movie', 'cinema', 'theater', 'streaming', 'film', 'show', 'concert', 'event'],
                'travel': ['travel', 'flight', 'hotel', 'booking', 'trip', 'journey', 'vacation', 'holiday', 'tour'],
                'ride': ['ride', 'cab', 'taxi', 'transport', 'commute', 'travel'],
                'payment': ['payment', 'wallet', 'pay', 'transaction', 'money', 'cash'],
                'grocery': ['grocery', 'groceries', 'vegetables', 'fruits', 'daily needs', 'essentials'],
                'beauty': ['beauty', 'cosmetics', 'skincare', 'makeup', 'personal care'],
                'health': ['health', 'medicine', 'pharmacy', 'medical', 'healthcare'],
                'books': ['books', 'reading', 'literature', 'education', 'study']
            },
            'time_references': {
                'today': ['today', 'now', 'right now', 'currently'],
                'tomorrow': ['tomorrow', 'next day'],
                'soon': ['soon', 'in few days', 'this week', 'coming days', 'next few days', 'shortly'],
                'week': ['this week', 'next week', 'within a week'],
                'month': ['this month', 'next month', 'within a month'],
                'urgent': ['urgent', 'urgently', 'immediately', 'asap', 'quickly']
            },
            'discount_types': {
                'percentage': ['%', 'percent', 'percentage', 'off'],
                'amount': ['₹', 'rupees', 'rs', 'inr', 'cashback', 'flat']
            },
            'order_contexts': {
                'minimum': ['minimum', 'min', 'at least', 'above'],
                'maximum': ['maximum', 'max', 'up to', 'below'],
                'exact': ['exactly', 'equal to', 'for']
            }
        }

        # Contextual modifiers for better understanding
        self.context_modifiers = {
            'urgency': ['urgent', 'quickly', 'fast', 'immediate', 'asap', 'now', 'right now'],
            'comparison': ['better', 'compare', 'vs', 'versus', 'difference', 'which is'],
            'quantity': ['all', 'many', 'few', 'some', 'most', 'least', 'several'],
            'quality': ['best', 'good', 'top', 'excellent', 'great', 'amazing', 'worst', 'bad'],
            'time_sensitivity': ['expiring', 'ending', 'limited', 'last chance', 'hurry'],
            'preference': ['prefer', 'like', 'want', 'need', 'looking for']
        }

    def preprocess_query(self, query):
        """Advanced query preprocessing"""
        # Convert to lowercase and strip
        processed = query.lower().strip()
        
        # Handle common contractions
        contractions = {
            "what's": "what is",
            "that's": "that is",
            "i'm": "i am",
            "you're": "you are",
            "it's": "it is",
            "don't": "do not",
            "won't": "will not",
            "can't": "cannot",
            "shouldn't": "should not",
            "wouldn't": "would not"
        }
        
        for contraction, expansion in contractions.items():
            processed = processed.replace(contraction, expansion)
        
        # Normalize common variations
        processed = re.sub(r'\b(coupons?|codes?)\b', 'coupon', processed)
        processed = re.sub(r'\b(discounts?|deals?|offers?)\b', 'discount', processed)
        
        return processed

    def classify_intent_advanced(self, query):
        """Advanced intent classification with confidence scoring"""
        processed_query = self.preprocess_query(query)
        
        intent_scores = {}
        
        for intent, config in self.intent_patterns.items():
            score = 0
            pattern_matches = 0
            
            for pattern in config['patterns']:
                matches = re.findall(pattern, processed_query, re.IGNORECASE)
                if matches:
                    pattern_matches += 1
                    # Weight longer patterns more heavily
                    pattern_weight = len(pattern) / 50  # Normalize pattern length
                    score += len(matches) * config['weight'] * (1 + pattern_weight)
            
            # Boost score if multiple patterns match (indicates stronger intent)
            if pattern_matches > 1:
                score *= 1.5
            
            # Context-based boosting
            for context in config.get('context', []):
                if any(word in processed_query for word in self.context_modifiers.get(context, [])):
                    score *= 1.2
            
            if score > 0:
                intent_scores[intent] = score

        if not intent_scores:
            return 'GENERAL', 0.0
        
        # Get best intent and calculate confidence
        best_intent = max(intent_scores, key=intent_scores.get)
        max_score = intent_scores[best_intent]
        total_score = sum(intent_scores.values())
        confidence = max_score / total_score if total_score > 0 else 0.0
        
        return best_intent, confidence

    def extract_entities_advanced(self, query):
        """Advanced entity extraction with context awareness"""
        processed_query = self.preprocess_query(query)
        
        entities = {
            'app': None,
            'category': None,
            'time_reference': None,
            'order_amount': None,
            'discount_type': None,
            'coupon_code': None,
            'urgency': False,
            'comparison': False,
            'quantity_modifier': None,
            'quality_modifier': None
        }

        # Extract app names with fuzzy matching
        for app, variations in self.entity_patterns['apps'].items():
            for variation in variations:
                if variation in processed_query:
                    entities['app'] = app
                    break
            if entities['app']:
                break

        # Extract categories with context
        for category, keywords in self.entity_patterns['categories'].items():
            for keyword in keywords:
                if keyword in processed_query:
                    entities['category'] = category
                    break
            if entities['category']:
                break

        # Extract time references
        for time_ref, keywords in self.entity_patterns['time_references'].items():
            for keyword in keywords:
                if keyword in processed_query:
                    entities['time_reference'] = time_ref
                    break
            if entities['time_reference']:
                break

        # Extract order amount with various formats
        amount_patterns = [
            r'₹\s*(\d+(?:,\d+)*(?:\.\d+)?)',  # ₹1000, ₹1,000
            r'(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:rupees?|rs|₹)',  # 1000 rupees
            r'order\s+of\s+(\d+(?:,\d+)*(?:\.\d+)?)',  # order of 1000
            r'above\s+(\d+(?:,\d+)*(?:\.\d+)?)',  # above 500
            r'minimum\s+(\d+(?:,\d+)*(?:\.\d+)?)'  # minimum 300
        ]
        
        for pattern in amount_patterns:
            match = re.search(pattern, processed_query)
            if match:
                amount_str = match.group(1).replace(',', '')
                entities['order_amount'] = float(amount_str)
                break

        # Extract coupon code (uppercase alphanumeric, 4+ chars)
        code_match = re.search(r'\b([A-Z0-9]{4,})\b', query)
        if code_match:
            entities['coupon_code'] = code_match.group(1)

        # Extract context modifiers
        entities['urgency'] = any(word in processed_query for word in self.context_modifiers['urgency'])
        entities['comparison'] = any(word in processed_query for word in self.context_modifiers['comparison'])
        
        # Extract quantity and quality modifiers
        for modifier in self.context_modifiers['quantity']:
            if modifier in processed_query:
                entities['quantity_modifier'] = modifier
                break
                
        for modifier in self.context_modifiers['quality']:
            if modifier in processed_query:
                entities['quality_modifier'] = modifier
                break

        return entities

    def understand_query_advanced(self, query):
        """Main method for advanced query understanding"""
        intent, confidence = self.classify_intent_advanced(query)
        entities = self.extract_entities_advanced(query)
        
        # Additional context analysis
        context = {
            'is_question': '?' in query or any(word in query.lower() for word in ['what', 'when', 'where', 'how', 'which', 'why']),
            'is_request': any(word in query.lower() for word in ['show', 'give', 'find', 'get', 'list']),
            'has_negation': any(word in query.lower() for word in ['not', 'no', 'never', 'none']),
            'politeness_level': 'high' if any(word in query.lower() for word in ['please', 'kindly', 'thank']) else 'normal'
        }
        
        return {
            'intent': intent,
            'entities': entities,
            'confidence': confidence,
            'context': context,
            'original_query': query
        }

# Initialize advanced classifier
classifier = AdvancedIntentClassifier()

# ============================================
# COUPON ANALYSIS UTILITIES
# ============================================

def analyze_coupons(coupons_data):
    """Analyze coupon data for insights"""
    if not coupons_data:
        return {
            'total': 0,
            'active': 0,
            'expired': 0,
            'expiring_soon': 0,
            'categories': {},
            'apps': {}
        }
    
    today = datetime.now().date()
    soon_threshold = today + timedelta(days=7)
    
    analysis = {
        'total': len(coupons_data),
        'active': 0,
        'expired': 0,
        'expiring_soon': 0,
        'categories': {},
        'apps': {}
    }
    
    for coupon in coupons_data:
        try:
            expiry_date = datetime.strptime(coupon.get('expiry', ''), '%Y-%m-%d').date()
            
            if expiry_date < today:
                analysis['expired'] += 1
            else:
                analysis['active'] += 1
                if expiry_date <= soon_threshold:
                    analysis['expiring_soon'] += 1
            
            # Count by category/app
            category = coupon.get('category', 'Unknown')
            analysis['categories'][category] = analysis['categories'].get(category, 0) + 1
            
        except (ValueError, TypeError):
            # Handle invalid date formats
            analysis['expired'] += 1
    
    return analysis

# ============================================
# FLASK ROUTES
# ============================================

@app.route('/api/chat', methods=['POST'])
def chat():
    """Process chat query with advanced NLP"""
    try:
        data = request.json
        user_query = data.get('query', '').strip()
        coupons_data = data.get('coupons', [])
        
        if not user_query:
            return jsonify({
                'success': False,
                'error': 'Query is required'
            }), 400
        
        # Advanced query understanding
        understanding = classifier.understand_query_advanced(user_query)
        
        # Analyze coupon data for context
        coupon_analysis = analyze_coupons(coupons_data)
        
        # Add coupon insights to understanding
        understanding['coupon_insights'] = coupon_analysis
        
        logger.info(f"Processed query: '{user_query}' -> Intent: {understanding['intent']} (confidence: {understanding['confidence']:.2f})")
        
        return jsonify({
            'success': True,
            'understanding': understanding,
            'query': user_query,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error processing query: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/analyze', methods=['POST'])
def analyze():
    """Analyze coupon collection for insights"""
    try:
        data = request.json
        coupons_data = data.get('coupons', [])
        
        analysis = analyze_coupons(coupons_data)
        
        return jsonify({
            'success': True,
            'analysis': analysis,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error analyzing coupons: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/health', methods=['GET'])
def health():
    """Enhanced health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'Enhanced Coupon Assistant NLP API',
        'version': '2.0.0',
        'features': [
            'Advanced Intent Classification',
            'Enhanced Entity Extraction',
            'Context-Aware Processing',
            'Coupon Analysis',
            'Multi-language Support Ready'
        ],
        'timestamp': datetime.now().isoformat()
    })

@app.route('/', methods=['GET'])
def index():
    """Enhanced API documentation"""
    return jsonify({
        'service': 'Enhanced Coupon Assistant NLP API',
        'version': '2.0.0',
        'description': 'Advanced NLP-powered coupon assistant with intelligent intent understanding',
        'endpoints': {
            '/api/chat': 'POST - Process chat queries with advanced NLP',
            '/api/analyze': 'POST - Analyze coupon collection for insights',
            '/api/health': 'GET - Health check with service info'
        },
        'usage': {
            'chat': {
                'method': 'POST',
                'url': '/api/chat',
                'body': {
                    'query': 'string - User query (required)',
                    'coupons': 'array - User coupons data (optional)'
                }
            },
            'analyze': {
                'method': 'POST',
                'url': '/api/analyze',
                'body': {
                    'coupons': 'array - Coupon data to analyze (required)'
                }
            }
        },
        'features': {
            'intents': list(classifier.intent_patterns.keys()),
            'supported_apps': list(classifier.entity_patterns['apps'].keys()),
            'supported_categories': list(classifier.entity_patterns['categories'].keys())
        }
    })

if __name__ == '__main__':
    print("🚀 Starting Enhanced Coupon Assistant NLP API...")
    print("📡 API will be available at http://localhost:5000")
    print("🧠 Advanced NLP features enabled")
    print("✨ Ready to understand complex coupon queries!")
    app.run(debug=True, port=5000, host='0.0.0.0')

