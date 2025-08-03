const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

// Test function
async function testAPI() {
  try {
    console.log('Testing API endpoints...\n');

    // Test 1: Get all tests (public endpoint)
    console.log('1. Testing GET /api/tests...');
    try {
      const testsResponse = await axios.get(`${API_BASE_URL}/tests`);
      console.log('✅ Tests endpoint working');
      console.log('Response format:', testsResponse.data);
      console.log('Number of tests:', testsResponse.data.data?.length || testsResponse.data.length || 0);
    } catch (error) {
      console.log('❌ Tests endpoint failed:', error.response?.data || error.message);
    }

    // Test 2: Get a specific test (public endpoint)
    console.log('\n2. Testing GET /api/tests/:id...');
    try {
      const testResponse = await axios.get(`${API_BASE_URL}/tests/507f1f77bcf86cd799439011`); // Invalid ID
      console.log('✅ Test by ID endpoint working');
      console.log('Response format:', testResponse.data);
    } catch (error) {
      if (error.response?.status === 404) {
        console.log('✅ Test by ID endpoint working (404 for invalid ID is expected)');
      } else {
        console.log('❌ Test by ID endpoint failed:', error.response?.data || error.message);
      }
    }

    // Test 3: Get test questions (public endpoint)
    console.log('\n3. Testing GET /api/tests/:id/questions...');
    try {
      const questionsResponse = await axios.get(`${API_BASE_URL}/tests/507f1f77bcf86cd799439011/questions`); // Invalid ID
      console.log('✅ Test questions endpoint working');
      console.log('Response format:', questionsResponse.data);
    } catch (error) {
      if (error.response?.status === 404) {
        console.log('✅ Test questions endpoint working (404 for invalid ID is expected)');
      } else {
        console.log('❌ Test questions endpoint failed:', error.response?.data || error.message);
      }
    }

    // Test 4: Create attempt (requires authentication)
    console.log('\n4. Testing POST /api/attempts (requires auth)...');
    try {
      const attemptResponse = await axios.post(`${API_BASE_URL}/attempts`, { test: '507f1f77bcf86cd799439011' });
      console.log('❌ Attempt creation should have failed without auth');
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Attempt creation properly requires authentication');
      } else {
        console.log('❌ Unexpected error for attempt creation:', error.response?.data || error.message);
      }
    }

    console.log('\n✅ API test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testAPI(); 