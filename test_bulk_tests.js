const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

// Test data for bulk test creation
const testData = {
  tests: [
    {
      title: "Test Bulk Test 1",
      subject: "Mathematics",
      examType: "JEE Main",
      duration: 60,
      type: "Free",
      level: "medium",
      isActive: true
    },
    {
      title: "Test Bulk Test 2",
      subject: "Physics",
      examType: "NEET",
      duration: 90,
      type: "Paid",
      level: "hard",
      price: 50,
      isActive: true
    },
    {
      title: "Test Bulk Test 3",
      subject: "Chemistry",
      examType: "JEE Advanced",
      duration: 120,
      type: "Free",
      level: "easy",
      isActive: false
    }
  ]
};

async function testBulkTestCreation() {
  try {
    console.log('Testing bulk test creation...');
    
    // You'll need to replace this with a valid admin token
    const adminToken = 'YOUR_ADMIN_TOKEN_HERE';
    
    const response = await axios.post(`${API_BASE_URL}/admin/tests/bulk`, testData, {
      headers: {
        'Authorization': `Bearer ${adminToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('Response:', response.data);
    
    if (response.data.success) {
      const result = response.data.data;
      console.log(`✅ Successfully created ${result.successful} tests`);
      console.log(`❌ Failed to create ${result.failed} tests`);
      
      if (result.errors && result.errors.length > 0) {
        console.log('Errors:', result.errors);
      }
      
      if (result.created && result.created.length > 0) {
        console.log('Created tests:', result.created.map(t => t.title));
      }
    } else {
      console.log('❌ Failed:', response.data.message);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Test validation
async function testBulkTestValidation() {
  try {
    console.log('\nTesting bulk test validation...');
    
    const invalidData = {
      tests: [
        {
          title: "", // Invalid: empty title
          subject: "Mathematics",
          examType: "JEE Main",
          duration: 60,
          type: "Free",
          level: "medium"
        },
        {
          title: "Valid Test",
          subject: "Physics",
          examType: "NEET",
          duration: -1, // Invalid: negative duration
          type: "Paid",
          level: "hard",
          price: 0 // Invalid: paid test with 0 price
        }
      ]
    };
    
    const adminToken = 'YOUR_ADMIN_TOKEN_HERE';
    
    const response = await axios.post(`${API_BASE_URL}/admin/tests/bulk`, invalidData, {
      headers: {
        'Authorization': `Bearer ${adminToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('Validation Response:', response.data);
    
  } catch (error) {
    if (error.response?.status === 400) {
      console.log('✅ Validation working correctly');
      console.log('Validation errors:', error.response.data.errors);
    } else {
      console.error('❌ Unexpected error:', error.response?.data || error.message);
    }
  }
}

// Run tests
async function runTests() {
  console.log('🚀 Starting bulk test creation tests...\n');
  
  await testBulkTestValidation();
  await testBulkTestCreation();
  
  console.log('\n✅ Tests completed!');
}

// Only run if this file is executed directly
if (require.main === module) {
  runTests();
}

module.exports = { testBulkTestCreation, testBulkTestValidation }; 