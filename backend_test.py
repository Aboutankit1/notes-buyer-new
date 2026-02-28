#!/usr/bin/env python3

import requests
import sys
import json
import uuid
from datetime import datetime

class NoteMarketAPITester:
    def __init__(self, base_url="https://pdf-academy-2.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.admin_token = None
        self.student_token = None
        self.test_course_id = None
        self.test_topic_id = None
        self.tests_run = 0
        self.tests_passed = 0
        
    def log_test(self, test_name, success, message=""):
        """Log test result"""
        self.tests_run += 1
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name}")
        if message:
            print(f"   {message}")
        if success:
            self.tests_passed += 1
        print()

    def make_request(self, method, endpoint, data=None, files=None, token=None):
        """Make HTTP request"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if files:
            headers = {}  # Remove content-type for file uploads
            
        if token:
            headers['Authorization'] = f'Bearer {token}'
            
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                if files:
                    response = requests.post(url, files=files, data=data, headers=headers)
                else:
                    response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)
            
            return response
        except requests.exceptions.RequestException as e:
            print(f"Request failed: {e}")
            return None

    def test_root_endpoint(self):
        """Test API root endpoint"""
        response = self.make_request('GET', '')
        success = response and response.status_code == 200
        self.log_test("API Root Endpoint", success, 
                     f"Status: {response.status_code if response else 'No response'}")
        return success

    def test_admin_registration(self):
        """Test admin user registration"""
        admin_email = f"admin_{uuid.uuid4().hex[:8]}@test.com"
        admin_data = {
            "email": admin_email,
            "password": "AdminPass123!",
            "name": "Test Admin",
            "role": "admin"
        }
        
        response = self.make_request('POST', 'auth/register', admin_data)
        success = response and response.status_code == 200
        
        if success:
            data = response.json()
            self.admin_token = data.get('token')
            success = bool(self.admin_token)
            
        self.log_test("Admin Registration", success, 
                     f"Status: {response.status_code if response else 'No response'}")
        return success

    def test_student_registration(self):
        """Test student user registration"""
        student_email = f"student_{uuid.uuid4().hex[:8]}@test.com"
        student_data = {
            "email": student_email,
            "password": "StudentPass123!",
            "name": "Test Student",
            "role": "student"
        }
        
        response = self.make_request('POST', 'auth/register', student_data)
        success = response and response.status_code == 200
        
        if success:
            data = response.json()
            self.student_token = data.get('token')
            success = bool(self.student_token)
            
        self.log_test("Student Registration", success, 
                     f"Status: {response.status_code if response else 'No response'}")
        return success

    def test_get_user_profile(self):
        """Test get current user endpoint"""
        if not self.admin_token:
            self.log_test("Get User Profile", False, "No admin token available")
            return False
            
        response = self.make_request('GET', 'auth/me', token=self.admin_token)
        success = response and response.status_code == 200
        
        if success:
            data = response.json()
            success = data.get('role') == 'admin'
            
        self.log_test("Get User Profile", success, 
                     f"Status: {response.status_code if response else 'No response'}")
        return success

    def test_create_course(self):
        """Test course creation (admin only)"""
        if not self.admin_token:
            self.log_test("Create Course", False, "No admin token available")
            return False
            
        course_data = {
            "title": f"Test Course {uuid.uuid4().hex[:8]}",
            "description": "A comprehensive test course for learning",
            "price": 29.99
        }
        
        response = self.make_request('POST', 'courses', course_data, token=self.admin_token)
        success = response and response.status_code == 200
        
        if success:
            data = response.json()
            self.test_course_id = data.get('id')
            success = bool(self.test_course_id)
            
        self.log_test("Create Course", success, 
                     f"Status: {response.status_code if response else 'No response'}")
        return success

    def test_get_courses(self):
        """Test get all courses"""
        response = self.make_request('GET', 'courses')
        success = response and response.status_code == 200
        
        if success:
            data = response.json()
            success = isinstance(data, list)
            
        self.log_test("Get All Courses", success, 
                     f"Status: {response.status_code if response else 'No response'}")
        return success

    def test_get_single_course(self):
        """Test get single course"""
        if not self.test_course_id:
            self.log_test("Get Single Course", False, "No course ID available")
            return False
            
        response = self.make_request('GET', f'courses/{self.test_course_id}')
        success = response and response.status_code == 200
        
        if success:
            data = response.json()
            success = data.get('id') == self.test_course_id
            
        self.log_test("Get Single Course", success, 
                     f"Status: {response.status_code if response else 'No response'}")
        return success

    def test_create_topic(self):
        """Test topic creation"""
        if not self.admin_token or not self.test_course_id:
            self.log_test("Create Topic", False, "Missing admin token or course ID")
            return False
            
        topic_data = {
            "title": f"Test Topic {uuid.uuid4().hex[:8]}",
            "description": "A test topic for the course",
            "course_id": self.test_course_id
        }
        
        response = self.make_request('POST', 'topics', topic_data, token=self.admin_token)
        success = response and response.status_code == 200
        
        if success:
            data = response.json()
            self.test_topic_id = data.get('id')
            success = bool(self.test_topic_id)
            
        self.log_test("Create Topic", success, 
                     f"Status: {response.status_code if response else 'No response'}")
        return success

    def test_get_topics(self):
        """Test get topics for course"""
        if not self.test_course_id:
            self.log_test("Get Topics", False, "No course ID available")
            return False
            
        response = self.make_request('GET', f'courses/{self.test_course_id}/topics')
        success = response and response.status_code == 200
        
        if success:
            data = response.json()
            success = isinstance(data, list)
            
        self.log_test("Get Topics", success, 
                     f"Status: {response.status_code if response else 'No response'}")
        return success

    def test_checkout_create(self):
        """Test checkout session creation"""
        if not self.student_token or not self.test_course_id:
            self.log_test("Create Checkout", False, "Missing student token or course ID")
            return False
            
        checkout_data = {
            "course_id": self.test_course_id,
            "origin_url": "https://pdf-academy-2.preview.emergentagent.com"
        }
        
        response = self.make_request('POST', 'checkout/create', checkout_data, token=self.student_token)
        success = response and response.status_code == 200
        
        if success:
            data = response.json()
            success = 'url' in data and 'session_id' in data
            
        self.log_test("Create Checkout", success, 
                     f"Status: {response.status_code if response else 'No response'}")
        return success

    def test_admin_stats(self):
        """Test admin statistics endpoint"""
        if not self.admin_token:
            self.log_test("Admin Stats", False, "No admin token available")
            return False
            
        response = self.make_request('GET', 'admin/stats', token=self.admin_token)
        success = response and response.status_code == 200
        
        if success:
            data = response.json()
            expected_keys = ['courses_count', 'topics_count', 'notes_count', 'total_sales', 'total_students']
            success = all(key in data for key in expected_keys)
            
        self.log_test("Admin Stats", success, 
                     f"Status: {response.status_code if response else 'No response'}")
        return success

    def test_purchases_endpoint(self):
        """Test get user purchases"""
        if not self.student_token:
            self.log_test("Get Purchases", False, "No student token available")
            return False
            
        response = self.make_request('GET', 'purchases', token=self.student_token)
        success = response and response.status_code == 200
        
        if success:
            data = response.json()
            success = isinstance(data, list)
            
        self.log_test("Get Purchases", success, 
                     f"Status: {response.status_code if response else 'No response'}")
        return success

    def test_check_purchase(self):
        """Test check if course is purchased"""
        if not self.student_token or not self.test_course_id:
            self.log_test("Check Purchase", False, "Missing student token or course ID")
            return False
            
        response = self.make_request('GET', f'purchases/check/{self.test_course_id}', token=self.student_token)
        success = response and response.status_code == 200
        
        if success:
            data = response.json()
            success = 'purchased' in data and isinstance(data['purchased'], bool)
            
        self.log_test("Check Purchase", success, 
                     f"Status: {response.status_code if response else 'No response'}")
        return success

    def run_all_tests(self):
        """Run all tests in sequence"""
        print("🧪 Starting NoteMarket API Tests")
        print("=" * 50)
        
        # Basic API tests
        self.test_root_endpoint()
        
        # Authentication tests
        self.test_admin_registration()
        self.test_student_registration()
        self.test_get_user_profile()
        
        # Course management tests
        self.test_create_course()
        self.test_get_courses()
        self.test_get_single_course()
        
        # Topic management tests
        self.test_create_topic()
        self.test_get_topics()
        
        # Purchase/checkout tests
        self.test_checkout_create()
        self.test_check_purchase()
        self.test_purchases_endpoint()
        
        # Admin specific tests
        self.test_admin_stats()
        
        # Summary
        print("=" * 50)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"🎯 Success Rate: {success_rate:.1f}%")
        
        return success_rate >= 80  # Consider 80% or higher as successful

if __name__ == "__main__":
    tester = NoteMarketAPITester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)