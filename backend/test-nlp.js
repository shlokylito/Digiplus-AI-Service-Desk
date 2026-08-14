const aiService = require('./services/aiService');
const db = require('./utils/database');

async function test() {
  console.log("Testing NLP Engine...");
  const kb = await db.getKnowledgeBase();
  const incidents = await db.getIncidents();

  console.log(`Loaded ${kb.length} KB articles and ${incidents.length} incidents.`);

  // Test with incident 1: VPN connection failing
  const inc1 = incidents[0];
  console.log("\nTesting Incident 1:", inc1.title);
  const analysis1 = aiService.analyzeIncident(inc1, kb, incidents);
  console.log("Analysis Output:", JSON.stringify(analysis1, null, 2));

  // Test custom sample incident
  const sampleInc = {
    id: "999",
    title: "Wi-Fi keeps dropping on 3rd floor conference room",
    description: "Laptops lose connection to corporate wireless access point and fail to get IP address.",
    category: "Network",
    priority: "Medium"
  };
  console.log("\nTesting Sample Incident:", sampleInc.title);
  const analysisSample = aiService.analyzeIncident(sampleInc, kb, incidents);
  console.log("Sample Analysis Output:", JSON.stringify(analysisSample, null, 2));
}

test();
