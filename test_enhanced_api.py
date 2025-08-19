#!/usr/bin/env python3
"""
Test script for the Enhanced Fantasy Football API
Tests rate limiting, caching, error handling, and validation
"""
import requests
import json
import time

BASE_URL = "http://localhost:8000"

def test_health_endpoint():
    """Test health endpoint with cache stats"""
    print("🏥 Testing Health Endpoint...")
    response = requests.get(f"{BASE_URL}/health")
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Health: {data['status']}")
        print(f"✅ Version: {data['version']}")
        print(f"✅ Cache: {data['cache']}")
        return True
    else:
        print(f"❌ Error: {response.text}")
        return False

def test_cache_endpoints():
    """Test cache statistics and management"""
    print("\n💾 Testing Cache Endpoints...")
    
    # Get cache stats
    response = requests.get(f"{BASE_URL}/cache/stats")
    print(f"Cache stats status: {response.status_code}")
    if response.status_code == 200:
        stats = response.json()
        print(f"✅ Cache size: {stats['size']}")
        print(f"✅ Max size: {stats['max_size']}")
        print(f"✅ TTL: {stats['ttl']}")
        return True
    else:
        print(f"❌ Cache stats error: {response.text}")
        return False

def test_rate_limiting():
    """Test rate limiting functionality"""
    print("\n🚦 Testing Rate Limiting...")
    
    # Test health endpoint rate limit (10/minute)
    success_count = 0
    rate_limited_count = 0
    
    for i in range(15):  # Try 15 requests
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            success_count += 1
        elif response.status_code == 429:  # Rate limited
            rate_limited_count += 1
            print(f"✅ Rate limited at request {i+1}")
        else:
            print(f"⚠️ Unexpected status {response.status_code} at request {i+1}")
        
        time.sleep(0.1)  # Small delay
    
    print(f"✅ Successful requests: {success_count}")
    print(f"✅ Rate limited requests: {rate_limited_count}")
    
    return success_count > 0 and rate_limited_count > 0

def test_validation_errors():
    """Test input validation and error handling"""
    print("\n🔍 Testing Validation & Error Handling...")
    
    # Test invalid league ID
    response = requests.get(f"{BASE_URL}/league/-1")
    print(f"Invalid league ID status: {response.status_code}")
    if response.status_code == 400:
        error = response.json()
        print(f"✅ Validation error: {error['message']}")
        return True
    else:
        print(f"❌ Expected 400, got {response.status_code}: {response.text}")
        return False

def test_league_connection_with_validation():
    """Test league connection with enhanced error handling"""
    print("\n🏈 Testing League Connection with Validation...")
    
    # Test with invalid data
    invalid_data = {
        "external_id": "",  # Empty ID
        "user_email": "invalid-email",  # Invalid email
        "user_name": "",  # Empty name
        "season": 1999  # Invalid season
    }
    
    response = requests.post(f"{BASE_URL}/league/connect", json=invalid_data)
    print(f"Invalid data status: {response.status_code}")
    
    if response.status_code == 422:  # Validation error
        error = response.json()
        print(f"✅ Validation error caught: {error['error']}")
        return True
    else:
        print(f"⚠️ Expected 422, got {response.status_code}")
        return False

def test_pagination():
    """Test pagination parameters"""
    print("\n📄 Testing Pagination...")
    
    # Test invalid pagination
    response = requests.get(f"{BASE_URL}/players/league/1?limit=2000&offset=-1")
    print(f"Invalid pagination status: {response.status_code}")
    
    if response.status_code == 400:
        error = response.json()
        print(f"✅ Pagination validation: {error['message']}")
        return True
    else:
        print(f"⚠️ Expected 400, got {response.status_code}")
        return False

def test_api_documentation():
    """Test API documentation endpoint"""
    print("\n📚 Testing API Documentation...")
    
    response = requests.get(f"{BASE_URL}/docs")
    print(f"API docs status: {response.status_code}")
    
    if response.status_code == 200:
        print("✅ API documentation accessible")
        return True
    else:
        print(f"❌ API docs error: {response.status_code}")
        return False

def main():
    """Run all tests"""
    print("🚀 Testing Enhanced Fantasy Football API")
    print("=" * 50)
    
    tests = [
        ("Health Endpoint", test_health_endpoint),
        ("Cache Endpoints", test_cache_endpoints),
        ("Rate Limiting", test_rate_limiting),
        ("Validation Errors", test_validation_errors),
        ("League Connection Validation", test_league_connection_with_validation),
        ("Pagination", test_pagination),
        ("API Documentation", test_api_documentation),
    ]
    
    passed = 0
    total = len(tests)
    
    for test_name, test_func in tests:
        try:
            if test_func():
                passed += 1
                print(f"✅ {test_name}: PASSED")
            else:
                print(f"❌ {test_name}: FAILED")
        except Exception as e:
            print(f"💥 {test_name}: ERROR - {e}")
        
        print("-" * 30)
    
    print(f"\n📊 Test Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All API enhancements working perfectly!")
    else:
        print("⚠️ Some tests failed - check the output above")
    
    print("\n🔗 Enhanced API Features:")
    print("• Rate limiting with SlowAPI")
    print("• In-memory caching with TTL")
    print("• Comprehensive error handling")
    print("• Request/response logging")
    print("• Input validation")
    print("• Standardized error responses")
    print("• Cache management endpoints")

if __name__ == "__main__":
    main()
