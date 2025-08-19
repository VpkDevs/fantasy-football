#!/usr/bin/env python3
"""
Test script for the Fantasy Football API
"""
import requests
import json

BASE_URL = "http://localhost:8000"

def test_health():
    """Test health endpoint"""
    response = requests.get(f"{BASE_URL}/health")
    print(f"Health check: {response.json()}")
    return response.status_code == 200

def test_league_connection():
    """Test league connection"""
    # This is a sample ESPN league ID - replace with a real one for testing
    league_data = {
        "external_id": "123456",  # Sample ESPN league ID
        "user_email": "test@example.com",
        "user_name": "Test User",
        "season": 2024
    }
    
    try:
        response = requests.post(f"{BASE_URL}/league/connect", json=league_data)
        print(f"League connection status: {response.status_code}")
        if response.status_code == 200:
            print(f"League connected: {response.json()}")
            return True
        else:
            print(f"Error: {response.text}")
            return False
    except Exception as e:
        print(f"Connection error: {e}")
        return False

def test_docs():
    """Test API documentation"""
    response = requests.get(f"{BASE_URL}/docs")
    print(f"API docs status: {response.status_code}")
    return response.status_code == 200

if __name__ == "__main__":
    print("Testing Fantasy Football API...")
    print("=" * 50)
    
    # Test health
    if test_health():
        print("✅ Health check passed")
    else:
        print("❌ Health check failed")
    
    # Test docs
    if test_docs():
        print("✅ API docs accessible")
    else:
        print("❌ API docs not accessible")
    
    # Test league connection (will fail without real ESPN league ID)
    print("\nTesting league connection (expected to fail with sample data):")
    test_league_connection()
    
    print("\n" + "=" * 50)
    print("API is running! Visit http://localhost:8000/docs for interactive documentation")
