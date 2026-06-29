const assert = require('assert');

const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('========================================');
  console.log('Starting Automated Integration Tests...');
  console.log('========================================');

  let adminToken = '';
  let parentToken = '';
  let sampleFeeId = 2; // Seeded pending fee student 2

  // 1. Test Admin Login
  try {
    console.log('Test 1: Admin Authentication...');
    const res = await fetch(`${BASE_URL}/auth/login/admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@school.com', password: 'admin123' })
    });
    
    assert.strictEqual(res.status, 200, 'Admin login should return HTTP 200');
    const data = await res.json();
    assert.ok(data.token, 'Response should contain a JWT token');
    adminToken = data.token;
    console.log('✅ Admin authenticated successfully.');
  } catch (err) {
    console.error('❌ Test 1 Failed:', err.message);
    process.exit(1);
  }

  // 2. Test Parent Login
  try {
    console.log('Test 2: Parent Authentication...');
    const res = await fetch(`${BASE_URL}/auth/login/parent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'parent@school.com', password: 'parent123' })
    });

    
    assert.strictEqual(res.status, 200, 'Parent login should return HTTP 200');
    const data = await res.json();
    assert.ok(data.token, 'Response should contain a JWT token');
    parentToken = data.token;
    console.log('✅ Parent authenticated successfully.');
  } catch (err) {
    console.error('❌ Test 2 Failed:', err.message);
    process.exit(1);
  }

  // 3. Test Route Optimization Endpoint
  try {
    console.log('Test 3: Route Optimization Suggestions Heuristics...');
    const res = await fetch(`${BASE_URL}/routes/optimization/recommendations`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });

    assert.strictEqual(res.status, 200, 'Optimization endpoint should return HTTP 200');
    const data = await res.json();
    assert.ok(data.metrics, 'Response should contain analysis metrics');
    assert.ok(Array.isArray(data.recommendations), 'Response should contain an array of recommendations');
    console.log(`✅ Heuristics completed. Found ${data.metrics.potentialIssuesFound} suggestions.`);
  } catch (err) {
    console.error('❌ Test 3 Failed:', err.message);
    process.exit(1);
  }

  // 4. Test Live Bus Locations
  try {
    console.log('Test 4: Live GPS Tracking coordinates retrieval...');
    const res = await fetch(`${BASE_URL}/tracking`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });

    assert.strictEqual(res.status, 200, 'Tracking list should return HTTP 200');
    const data = await res.json();
    assert.ok(Array.isArray(data), 'Response should be a list of active bus locations');
    console.log(`✅ GPS Telemetry retrieved. Detected ${data.length} simulated buses.`);
  } catch (err) {
    console.error('❌ Test 4 Failed:', err.message);
    process.exit(1);
  }

  // 5. Test Fee Mock Payment and Receipt Generation
  try {
    console.log('Test 5: Settle Invoice Payment Checkout & Receipt...');
    
    // Fetch fees dynamically to find a pending/overdue one
    const feesRes = await fetch(`${BASE_URL}/fees`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    assert.strictEqual(feesRes.status, 200, 'Fetching fees should return HTTP 200');
    const fees = await feesRes.json();
    assert.ok(fees.length > 0, 'There should be at least one fee record');
    
    const pendingFee = fees.find(f => f.status === 'Pending' || f.status === 'Overdue');
    assert.ok(pendingFee, 'Should find at least one pending or overdue fee');
    
    sampleFeeId = pendingFee.id;
    console.log(`Found pending fee ID to pay: ${sampleFeeId}`);

    const res = await fetch(`${BASE_URL}/fees/${sampleFeeId}/pay`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${parentToken}`
      },
      body: JSON.stringify({ cardHolder: 'Rajesh Kumar' })
    });

    assert.strictEqual(res.status, 200, 'Fee pay endpoint should return HTTP 200');
    const data = await res.json();
    assert.strictEqual(data.message, 'Payment completed successfully.');
    assert.ok(data.receipt, 'Response should contain a detailed invoice receipt');
    assert.strictEqual(data.receipt.status, 'Paid');
    assert.strictEqual(data.receipt.cardHolder, 'Rajesh Kumar');
    console.log(`✅ Settle checkout succeeded. Invoice Receipt Ref: ${data.receipt.transactionId}`);
  } catch (err) {
    console.error('❌ Test 5 Failed:', err.message);
    process.exit(1);
  }


  console.log('========================================');
  console.log('🎉 All Integration Tests Passed Successfully!');
  console.log('========================================');
}

runTests();

