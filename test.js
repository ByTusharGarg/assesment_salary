const test = require('node:test');
const assert = require('node:assert');

test('Salary Deduction Endpoint Tests', async (t) => {
  
  await t.test('USA deduction should be 12% of gross salary', async () => {
    // Alice Smith (ID: 1) is in USA with a seeded salary of 120000
    // Expected deduction: 12% of 120000 = 14400
    // Expected net: 120000 - 14400 = 105600
    const res = await fetch('http://localhost:3000/api/salary/1');
    assert.strictEqual(res.status, 200, 'Endpoint should exist and return 200 OK');
    
    const data = await res.json();
    assert.strictEqual(data.gross, 120000, 'Should return the gross salary');
    assert.strictEqual(data.deduction, 14400, 'TDS deduction for USA should be 12%');
    assert.strictEqual(data.net, 105600, 'Net salary should be gross - deduction');
  });

  await t.test('Other country deduction should be 0%', async () => {
    // Bob Jones (ID: 2) is in UK with a seeded salary of 95000
    // Expected deduction: 0%
    const res = await fetch('http://localhost:3000/api/salary/2');
    assert.strictEqual(res.status, 200, 'Endpoint should exist and return 200 OK');
    
    const data = await res.json();
    assert.strictEqual(data.deduction, 0, 'No deduction for UK');
    assert.strictEqual(data.net, 95000, 'Net salary should equal gross salary');
  });

  // Note: For India (10%), we can seed an Indian employee when implementing the endpoint,
  // or add a test case if we pass dynamic gross salaries.

  await t.test('Country Salary Stats Endpoint', async () => {
    // For USA we seeded one employee with 120000 salary
    // Expected: min=120000, max=120000, avg=120000
    const res = await fetch('http://localhost:3000/api/salary-stats/USA');
    assert.strictEqual(res.status, 200, 'Endpoint should exist and return 200 OK');
    
    const data = await res.json();
    assert.strictEqual(data.country, 'USA', 'Should return the correct country');
    
    // Testing specific seeded values
    assert.strictEqual(data.min, 120000, 'min salary for USA');
    assert.strictEqual(data.max, 120000, 'max salary for USA');
    assert.strictEqual(data.avg, 120000, 'avg salary for USA');
  });

  await t.test('Average Salary by Job Title Endpoint', async () => {
    // For 'Software Engineer' we seeded one employee with 120000 salary
    const jobTitle = encodeURIComponent('Software Engineer');
    const res = await fetch(`http://localhost:3000/api/salary/job/${jobTitle}`);
    assert.strictEqual(res.status, 200, 'Endpoint should exist and return 200 OK');
    
    const data = await res.json();
    assert.strictEqual(data.jobname, 'Software Engineer', 'Should return the correct job title');
    assert.strictEqual(typeof data.avg, 'number', 'avg should be a number');
    assert.strictEqual(data.avg, 120000, 'avg salary for Software Engineer');
  });

  await t.test('POST /api/users - Create User', async () => {
    const newUser = {
      name: 'David Lee', email: 'david@example.com', jobname: 'Designer', country: 'France', salary: 85000
    };
    const res = await fetch('http://localhost:3000/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser)
    });
    assert.strictEqual(res.status, 201, 'POST should return 201 Created');
    const data = await res.json();
    assert.ok(data.id, 'Should return the created user ID');
  });

  await t.test('GET /api/users - Read All Users', async () => {
    const res = await fetch('http://localhost:3000/api/users');
    assert.strictEqual(res.status, 200, 'GET should return 200 OK');
    const data = await res.json();
    assert.ok(Array.isArray(data), 'Should return an array of users');
    assert.ok(data.length >= 3, 'Should return at least the seeded users');
  });

  await t.test('GET /api/users/:id - Read User', async () => {
    const res = await fetch('http://localhost:3000/api/users/1');
    assert.strictEqual(res.status, 200, 'GET should return 200 OK');
    const data = await res.json();
    assert.strictEqual(data.name, 'Alice Smith');
  });

  await t.test('PUT /api/users/:id - Update User', async () => {
    const res = await fetch('http://localhost:3000/api/users/1', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ salary: 130000 })
    });
    assert.strictEqual(res.status, 200, 'PUT should return 200 OK');
    const data = await res.json();
    assert.strictEqual(data.salary, 130000, 'Salary should be updated');
  });

  await t.test('DELETE /api/users/:id - Delete User', async () => {
    const res = await fetch('http://localhost:3000/api/users/3', {
      method: 'DELETE'
    });
    assert.strictEqual(res.status, 200, 'DELETE should return 200 OK');
  });
});
