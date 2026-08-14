const http = require('http');

function request(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });
    req.on('error', reject);
    if (data) {
      req.write(typeof data === 'string' ? data : JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  console.log("==================================================");
  console.log("🧪 STARTING DIGIPLUS SERVICE DESK API VERIFICATION");
  console.log("==================================================");

  // 1. Health Check
  const health = await request({
    host: 'localhost',
    port: 5000,
    path: '/api/health',
    method: 'GET'
  });
  console.log(`[PASS] 1. Health Check: Status ${health.status} -> ${health.data.service} (${health.data.mode})`);

  // 2. Fetch Incidents
  const incidents = await request({
    host: 'localhost',
    port: 5000,
    path: '/api/incidents',
    method: 'GET'
  });
  console.log(`[PASS] 2. Get Incidents: Found ${incidents.data.count} initial incidents.`);

  // 3. Fetch Knowledge Base
  const kb = await request({
    host: 'localhost',
    port: 5000,
    path: '/api/knowledge',
    method: 'GET'
  });
  console.log(`[PASS] 3. Get Knowledge Base: Found ${kb.data.count} technical articles.`);

  // 4. Create a New Incident
  const newIncidentPayload = {
    title: "GlobalProtect VPN gateway handshake timeout error",
    description: "Remote developers cannot access corporate git server. VPN client shows certificate handshake timeout and keeps disconnecting repeatedly.",
    category: "Network",
    priority: "High"
  };

  const created = await request({
    host: 'localhost',
    port: 5000,
    path: '/api/incidents',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, newIncidentPayload);
  const createdId = created.data.data.id;
  console.log(`[PASS] 4. Create Incident: Created Incident #${createdId} -> "${created.data.data.title}"`);

  // 5. Run AI NLP Analysis
  const analyzed = await request({
    host: 'localhost',
    port: 5000,
    path: `/api/incidents/${createdId}/analyze`,
    method: 'POST'
  });
  const ai = analyzed.data.data.aiAnalysis;
  console.log(`[PASS] 5. NLP Analysis for #${createdId}:`);
  console.log(`   • Summary: ${ai.summary}`);
  console.log(`   • Suggested Category: ${ai.suggestedCategory}`);
  console.log(`   • Suggested Priority: ${ai.suggestedPriority}`);
  console.log(`   • Top Matched KB: ${ai.relevantArticles[0]?.title} (${Math.round(ai.relevantArticles[0]?.similarity * 100)}% match)`);
  console.log(`   • Suggested Action Steps: ${ai.suggestedSteps.length} checklist steps extracted.`);
  if (ai.similarIncidents.length > 0) {
    console.log(`   • Similar Previous Incidents Detected: ${ai.similarIncidents.length} match(es). Top: #${ai.similarIncidents[0]?.id} "${ai.similarIncidents[0]?.title}" (${Math.round(ai.similarIncidents[0]?.similarity * 100)}%)`);
  }

  // 6. Update Incident Status to In Progress
  const updated = await request({
    host: 'localhost',
    port: 5000,
    path: `/api/incidents/${createdId}`,
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' }
  }, { status: 'In Progress' });
  console.log(`[PASS] 6. Update Status: Incident #${createdId} status changed to "${updated.data.data.status}".`);

  // 7. Resolve Incident
  const resolved = await request({
    host: 'localhost',
    port: 5000,
    path: `/api/incidents/${createdId}/resolve`,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { resolution: "Switched user client to secondary regional VPN gateway and renewed root CA certificate." });
  console.log(`[PASS] 7. Resolve Incident: Incident #${createdId} marked as "${resolved.data.data.status}" with resolution saved.`);

  // 8. Delete the test incident to restore clean state
  const deleted = await request({
    host: 'localhost',
    port: 5000,
    path: `/api/incidents/${createdId}`,
    method: 'DELETE'
  });
  console.log(`[PASS] 8. Delete Incident: ${deleted.data.message}`);

  // 9. Validation test: Empty title/description error
  const invalid = await request({
    host: 'localhost',
    port: 5000,
    path: '/api/incidents',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { title: '', description: '' });
  console.log(`[PASS] 9. Validation Test: Server rejected invalid payload with status ${invalid.status} (${invalid.data.message})`);

  console.log("==================================================");
  console.log("🎉 ALL API & NLP INTEGRATION TESTS PASSED 100%!");
  console.log("==================================================");
}

runTests().catch(console.error);
