/**
 * Concurrent Reservation Stress Test
 * Tests that only 1 reservation succeeds when 100 concurrent requests
 * attempt to reserve the same spot at the same time.
 */

const axios = require('axios');

const API_URL = process.env.API_URL || 'http://localhost:3000';
const CONCURRENT_REQUESTS = 100;

// Test credentials
const TEST_USERS = [
  { email: 'john.doe@example.com', password: 'password123' },
  { email: 'jane.smith@example.com', password: 'password123' },
  { email: 'bob.wilson@example.com', password: 'password123' },
];

async function login(email, password) {
  const response = await axios.post(`${API_URL}/api/auth/login`, {
    email,
    password,
  });
  return response.data.data.token;
}

async function attemptReservation(token, spotId, startAt, endAt) {
  try {
    const response = await axios.post(
      `${API_URL}/api/reservations`,
      {
        spot_id: spotId,
        start_at: startAt,
        end_at: endAt,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      status: error.response?.status,
      message: error.response?.data?.message,
    };
  }
}

async function runConcurrencyTest() {
  console.log('🧪 Starting Concurrent Reservation Stress Test\n');
  console.log(`📊 Parameters:`);
  console.log(`   - Concurrent Requests: ${CONCURRENT_REQUESTS}`);
  console.log(`   - Target API: ${API_URL}`);
  console.log(`   - Test Spot ID: 1\n`);

  // Login users and get tokens
  console.log('🔐 Authenticating test users...');
  const tokens = [];
  for (const user of TEST_USERS) {
    const token = await login(user.email, user.password);
    tokens.push(token);
  }
  console.log(`✅ ${tokens.length} users authenticated\n`);

  // Prepare reservation data
  const now = new Date();
  const startAt = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour from now
  const endAt = new Date(startAt.getTime() + 2 * 60 * 60 * 1000); // 2 hours duration

  console.log('⏰ Reservation Time Window:');
  console.log(`   Start: ${startAt.toISOString()}`);
  console.log(`   End:   ${endAt.toISOString()}\n`);

  // Create concurrent requests
  console.log(`🚀 Sending ${CONCURRENT_REQUESTS} concurrent reservation requests...\n`);
  const startTime = Date.now();

  const promises = [];
  for (let i = 0; i < CONCURRENT_REQUESTS; i++) {
    const token = tokens[i % tokens.length]; // Rotate through tokens
    promises.push(attemptReservation(token, 1, startAt.toISOString(), endAt.toISOString()));
  }

  // Wait for all requests to complete
  const results = await Promise.all(promises);
  const endTime = Date.now();
  const duration = endTime - startTime;

  // Analyze results
  const successful = results.filter((r) => r.success);
  const conflicts = results.filter(
    (r) => !r.success && r.status === 409
  );
  const otherErrors = results.filter(
    (r) => !r.success && r.status !== 409
  );

  console.log('📊 Test Results:\n');
  console.log('════════════════════════════════════════════════════');
  console.log(`✅ Successful Reservations:  ${successful.length}`);
  console.log(`⚠️  Conflict Errors (409):    ${conflicts.length}`);
  console.log(`❌ Other Errors:             ${otherErrors.length}`);
  console.log(`⏱️  Total Duration:           ${duration}ms`);
  console.log(`📈 Average Response Time:    ${Math.round(duration / CONCURRENT_REQUESTS)}ms`);
  console.log('════════════════════════════════════════════════════\n');

  // Validation
  console.log('🔍 Validation:\n');

  if (successful.length === 1) {
    console.log('✅ PASS: Exactly 1 reservation succeeded');
  } else {
    console.log(`❌ FAIL: Expected 1 successful reservation, got ${successful.length}`);
  }

  if (conflicts.length === CONCURRENT_REQUESTS - 1) {
    console.log('✅ PASS: All other requests returned conflict errors');
  } else {
    console.log(`⚠️  WARNING: Expected ${CONCURRENT_REQUESTS - 1} conflicts, got ${conflicts.length}`);
  }

  if (otherErrors.length === 0) {
    console.log('✅ PASS: No unexpected errors occurred');
  } else {
    console.log(`❌ FAIL: ${otherErrors.length} unexpected errors:`);
    otherErrors.slice(0, 5).forEach((err, i) => {
      console.log(`   ${i + 1}. Status ${err.status}: ${err.message}`);
    });
  }

  if (duration < 5000) {
    console.log(`✅ PASS: All requests completed in ${duration}ms (< 5 seconds)`);
  } else {
    console.log(`⚠️  WARNING: Requests took ${duration}ms (> 5 seconds)`);
  }

  console.log('\n════════════════════════════════════════════════════');

  // Final verdict
  const testPassed =
    successful.length === 1 &&
    conflicts.length === CONCURRENT_REQUESTS - 1 &&
    otherErrors.length === 0;

  if (testPassed) {
    console.log('\n🎉 TEST PASSED: Concurrency control is working correctly!');
    console.log('✅ Database transactions prevent double-booking\n');
  } else {
    console.log('\n❌ TEST FAILED: Issues detected in concurrency control\n');
    process.exit(1);
  }
}

// Run the test
if (require.main === module) {
  runConcurrencyTest().catch((error) => {
    console.error('❌ Test execution failed:', error);
    process.exit(1);
  });
}

module.exports = { runConcurrencyTest };
