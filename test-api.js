// Quick API test script
const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function testAPI() {
  console.log('🔍 Testing API connection...\n');
  
  try {
    // Test 1: Server health
    console.log('1. Testing server connection...');
    const healthResponse = await axios.get(`${BASE_URL}/spots`, {
      timeout: 5000
    });
    console.log('✅ Server is running');
    console.log(`📊 Found ${healthResponse.data.count} spots\n`);
    
    // Test 2: Get spots
    console.log('2. Testing spots endpoint...');
    const spotsResponse = await axios.get(`${BASE_URL}/spots`, {
      params: {
        lat: 6.9271,
        lng: 79.8612,
        radius_km: 500
      }
    });
    
    if (spotsResponse.data.success) {
      console.log(`✅ Successfully retrieved ${spotsResponse.data.data.length} spots`);
      if (spotsResponse.data.data.length > 0) {
        console.log('\nFirst 3 spots:');
        spotsResponse.data.data.slice(0, 3).forEach((spot, index) => {
          console.log(`  ${index + 1}. ${spot.title}`);
          console.log(`     Location: ${spot.latitude}, ${spot.longitude}`);
          console.log(`     Price: LKR ${spot.price_per_hour}/hour`);
          console.log(`     Available: ${spot.is_available ? 'Yes' : 'No'}\n`);
        });
      } else {
        console.log('⚠️ No spots found in database');
        console.log('💡 Run: npm run seed (in server directory) to add sample data');
      }
    }
  } catch (error) {
    console.error('❌ Error testing API:');
    if (error.code === 'ECONNREFUSED') {
      console.error('   Server is not running!');
      console.error('   💡 Start the server: cd server && npm run dev');
    } else if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Message: ${error.response.data.message || error.message}`);
    } else {
      console.error(`   ${error.message}`);
    }
  }
}

testAPI();
