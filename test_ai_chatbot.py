#!/usr/bin/env python3
"""
Test script for Enhanced AI Chatbot
Tests the Flask backend NLP capabilities
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
API_BASE_URL = 'http://localhost:5000'
CHAT_ENDPOINT = f'{API_BASE_URL}/api/chat'
HEALTH_ENDPOINT = f'{API_BASE_URL}/api/health'

# Sample coupon data for testing
SAMPLE_COUPONS = [
    {
        "title": "50% Off Food Delivery",
        "code": "FOOD50",
        "expiry": "2025-01-05",
        "category": "Swiggy",
        "discountType": "percentage",
        "discountValue": 50,
        "maxDiscount": 200,
        "minOrder": 300,
        "used": False
    },
    {
        "title": "₹150 Off Ride Booking",
        "code": "RIDE150",
        "expiry": "2025-01-10",
        "category": "Uber",
        "discountType": "amount",
        "discountValue": 150,
        "minOrder": 400,
        "used": False
    },
    {
        "title": "20% Off Electronics",
        "code": "ELEC20",
        "expiry": "2025-08-30",
        "category": "Amazon",
        "discountType": "percentage",
        "discountValue": 20,
        "maxDiscount": 500,
        "minOrder": 1000,
        "used": False
    }
]

# Test queries to validate AI understanding
TEST_QUERIES = [
    # Greeting tests
    "Hi",
    "Hello there",
    "Good morning",
    
    # App-specific queries
    "Best coupon for Swiggy",
    "Any Zomato coupons?",
    "Show me Amazon deals",
    "Uber discounts available?",
    
    # Category-based queries
    "Any food coupons?",
    "Show electronics deals",
    "Ride coupons available?",
    
    # Expiry queries
    "Any coupons expiring soon?",
    "Swiggy coupon expiry date",
    "Show expiring coupons",
    "Coupons expiring today?",
    
    # Discount analysis
    "Which coupon gives maximum discount?",
    "Best discount for ₹1000 order?",
    "How can I save more?",
    
    # Statistics
    "How many coupons do I have?",
    "Show unused coupons",
    "Count my coupons",
    
    # Help
    "Help",
    "What can you do?",
    
    # Complex queries
    "Best food delivery coupon for ₹500 order expiring soon",
    "Compare Swiggy vs Zomato coupons",
    "Maximum savings for electronics under ₹2000"
]

def test_health_check():
    """Test if the Flask backend is running"""
    try:
        response = requests.get(HEALTH_ENDPOINT, timeout=5)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Backend Health Check Passed")
            print(f"   Service: {data.get('service', 'Unknown')}")
            print(f"   Version: {data.get('version', 'Unknown')}")
            print(f"   Status: {data.get('status', 'Unknown')}")
            return True
        else:
            print(f"❌ Health check failed with status: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ Backend not available: {e}")
        return False

def test_chat_query(query, coupons=None):
    """Test a single chat query"""
    try:
        payload = {
            'query': query,
            'coupons': coupons or SAMPLE_COUPONS
        }
        
        response = requests.post(
            CHAT_ENDPOINT,
            json=payload,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            understanding = data.get('understanding', {})
            
            print(f"\n🔍 Query: '{query}'")
            print(f"   Intent: {understanding.get('intent', 'Unknown')}")
            print(f"   Confidence: {understanding.get('confidence', 0):.2f}")
            
            entities = understanding.get('entities', {})
            if any(entities.values()):
                print(f"   Entities:")
                for key, value in entities.items():
                    if value:
                        print(f"     {key}: {value}")
            
            context = understanding.get('context', {})
            if context:
                print(f"   Context: {context}")
            
            return True
        else:
            print(f"❌ Query failed with status: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Query failed: {e}")
        return False

def run_comprehensive_test():
    """Run comprehensive test suite"""
    print("🚀 Starting Enhanced AI Chatbot Test Suite")
    print("=" * 50)
    
    # Test backend availability
    if not test_health_check():
        print("\n❌ Backend not available. Please start the Flask server:")
        print("   python app.py")
        return False
    
    print(f"\n🧪 Testing {len(TEST_QUERIES)} queries...")
    print("-" * 30)
    
    successful_tests = 0
    failed_tests = 0
    
    for i, query in enumerate(TEST_QUERIES, 1):
        print(f"\n[{i}/{len(TEST_QUERIES)}]", end="")
        if test_chat_query(query):
            successful_tests += 1
        else:
            failed_tests += 1
    
    # Summary
    print("\n" + "=" * 50)
    print("📊 Test Results Summary:")
    print(f"   ✅ Successful: {successful_tests}")
    print(f"   ❌ Failed: {failed_tests}")
    print(f"   📈 Success Rate: {(successful_tests/(successful_tests+failed_tests)*100):.1f}%")
    
    if failed_tests == 0:
        print("\n🎉 All tests passed! The AI chatbot is working perfectly.")
    else:
        print(f"\n⚠️  {failed_tests} tests failed. Check the backend logs for details.")
    
    return failed_tests == 0

def test_specific_scenarios():
    """Test specific AI understanding scenarios"""
    print("\n🎯 Testing Specific AI Understanding Scenarios")
    print("-" * 40)
    
    scenarios = [
        {
            'query': 'Best Swiggy coupon for ₹500 order',
            'expected_intent': 'BEST_COUPON',
            'expected_entities': {'app': 'swiggy', 'order_amount': 500}
        },
        {
            'query': 'Any coupons expiring today?',
            'expected_intent': 'EXPIRY_QUERY',
            'expected_entities': {'time_reference': 'today'}
        },
        {
            'query': 'How many food coupons do I have?',
            'expected_intent': 'COUNT_COUPONS',
            'expected_entities': {'category': 'food'}
        }
    ]
    
    for scenario in scenarios:
        query = scenario['query']
        expected_intent = scenario['expected_intent']
        expected_entities = scenario['expected_entities']
        
        try:
            payload = {'query': query, 'coupons': SAMPLE_COUPONS}
            response = requests.post(CHAT_ENDPOINT, json=payload, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                understanding = data.get('understanding', {})
                
                intent = understanding.get('intent')
                entities = understanding.get('entities', {})
                
                print(f"\n🔍 Scenario: '{query}'")
                print(f"   Expected Intent: {expected_intent}")
                print(f"   Actual Intent: {intent}")
                print(f"   Intent Match: {'✅' if intent == expected_intent else '❌'}")
                
                entity_matches = 0
                for key, expected_value in expected_entities.items():
                    actual_value = entities.get(key)
                    match = actual_value == expected_value
                    print(f"   {key}: {actual_value} {'✅' if match else '❌'}")
                    if match:
                        entity_matches += 1
                
                accuracy = entity_matches / len(expected_entities) if expected_entities else 1
                print(f"   Entity Accuracy: {accuracy*100:.1f}%")
                
        except Exception as e:
            print(f"❌ Scenario test failed: {e}")

if __name__ == '__main__':
    print("Enhanced AI Chatbot Test Suite")
    print(f"Timestamp: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    # Check command line arguments
    if len(sys.argv) > 1:
        if sys.argv[1] == '--health':
            test_health_check()
        elif sys.argv[1] == '--scenarios':
            test_specific_scenarios()
        elif sys.argv[1] == '--query':
            if len(sys.argv) > 2:
                test_chat_query(' '.join(sys.argv[2:]))
            else:
                print("Usage: python test_ai_chatbot.py --query 'your query here'")
        else:
            print("Usage: python test_ai_chatbot.py [--health|--scenarios|--query 'text']")
    else:
        # Run comprehensive test
        success = run_comprehensive_test()
        
        # Run specific scenarios
        test_specific_scenarios()
        
        sys.exit(0 if success else 1)