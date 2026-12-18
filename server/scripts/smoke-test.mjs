import assert from 'node:assert/strict';

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:5000/api';

const request = async (path, options = {}) => {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
};

const run = async () => {
  let createdServiceId = null;

  try {
    const health = await request('/health');
    assert.equal(health.status, 200, 'Expected /health to return 200');
    assert.equal(health.body.status, 'ok', 'Expected /health status ok');
    console.log('PASS: GET /api/health');

    const invalidId = await request('/services/not-a-valid-id');
    assert.equal(invalidId.status, 400, 'Expected invalid ObjectId to return 400');
    console.log('PASS: GET /api/services/:id rejects invalid ObjectId with 400');

    const serviceName = `smoke-svc-${Date.now()}`;
    const createdService = await request('/services', {
      method: 'POST',
      body: JSON.stringify({
        name: serviceName,
        owner: 'Smoke Test',
        stack: 'Node.js',
        description: 'Automated smoke test service',
      }),
    });
    assert.equal(createdService.status, 201, 'Expected POST /services to return 201');
    createdServiceId = createdService.body.data?._id;
    assert.ok(createdServiceId, 'Expected created service _id');
    console.log('PASS: POST /api/services');

    const listedServices = await request(
      `/services?search=${encodeURIComponent(serviceName)}`
    );
    assert.equal(listedServices.status, 200, 'Expected GET /services to return 200');
    assert.ok(
      listedServices.body.data.some((s) => s._id === createdServiceId),
      'Expected created service in filtered list'
    );
    console.log('PASS: GET /api/services?search=...');

    const createdDeployment = await request('/deployments', {
      method: 'POST',
      body: JSON.stringify({
        service: createdServiceId,
        environment: 'staging',
        version: 'v1.2.3',
        status: 'success',
        deployedBy: 'smoke-runner',
        notes: 'Initial staging deploy',
      }),
    });
    assert.equal(
      createdDeployment.status,
      201,
      'Expected POST /deployments to return 201'
    );
    console.log('PASS: POST /api/deployments');

    const updatedService = await request(`/services/${createdServiceId}`);
    assert.equal(updatedService.status, 200);
    const stagingEnv = updatedService.body.data.environments.find(
      (e) => e.name === 'staging'
    );
    assert.equal(stagingEnv?.version, 'v1.2.3', 'Expected staging version updated');
    assert.equal(stagingEnv?.status, 'healthy', 'Expected staging status healthy');
    console.log('PASS: Service environment updated on deployment');

    const listedDeployments = await request(
      `/deployments?serviceId=${createdServiceId}`
    );
    assert.equal(listedDeployments.status, 200);
    assert.equal(listedDeployments.body.data.length, 1);
    console.log('PASS: GET /api/deployments?serviceId=...');

    const deleted = await request(`/services/${createdServiceId}`, {
      method: 'DELETE',
    });
    assert.equal(deleted.status, 200, 'Expected DELETE /services/:id to return 200');
    createdServiceId = null;
    console.log('PASS: DELETE /api/services/:id');

    const remainingDeployments = await request(
      `/deployments?serviceId=${updatedService.body.data._id}`
    );
    assert.equal(remainingDeployments.status, 200);
    assert.equal(
      remainingDeployments.body.data.length,
      0,
      'Expected associated deployments to be deleted'
    );
    console.log('PASS: Cascade delete of deployments verified');

    console.log('\nAll smoke tests passed.');
  } finally {
    if (createdServiceId) {
      await request(`/services/${createdServiceId}`, { method: 'DELETE' }).catch(
        () => {}
      );
    }
  }
};

run().catch((err) => {
  console.error('Smoke test failed:', err.message);
  process.exit(1);
});
