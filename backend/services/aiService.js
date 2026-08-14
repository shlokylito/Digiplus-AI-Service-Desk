/**
 * DigiPlus AI Service Desk - Local NLP Engine
 * 
 * Implements Term Frequency - Inverse Document Frequency (TF-IDF),
 * lightweight morphological stemming, and Cosine Similarity to recommend
 * knowledge base articles and detect similar incidents without external AI APIs.
 */

// Common English stopwords to filter out non-informative words
const STOPWORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and",
  "any", "are", "aren't", "as", "at", "be", "because", "been", "before", "being",
  "below", "between", "both", "but", "by", "can", "can't", "cannot", "could",
  "couldn't", "did", "didn't", "do", "does", "doesn't", "doing", "don't", "down",
  "during", "each", "few", "for", "from", "further", "had", "hadn't", "has",
  "hasn't", "have", "haven't", "having", "he", "he'd", "he'll", "he's", "her",
  "here", "here's", "hers", "herself", "him", "himself", "his", "how", "how's",
  "i", "i'd", "i'll", "i'm", "i've", "if", "in", "into", "is", "isn't", "it",
  "it's", "its", "itself", "let's", "me", "more", "most", "mustn't", "my",
  "myself", "no", "nor", "not", "of", "off", "on", "once", "only", "or",
  "other", "ought", "our", "ours", "ourselves", "out", "over", "own", "same",
  "shan't", "she", "she'd", "she'll", "she's", "should", "shouldn't", "so",
  "some", "such", "than", "that", "that's", "the", "their", "theirs", "them",
  "themselves", "then", "there", "there's", "these", "they", "they'd", "they'll",
  "they're", "they've", "this", "those", "through", "to", "too", "under",
  "until", "up", "very", "was", "wasn't", "we", "we'd", "we'll", "we're",
  "we've", "were", "weren't", "what", "what's", "when", "when's", "where",
  "where's", "which", "while", "who", "who's", "whom", "why", "why's", "with",
  "won't", "would", "wouldn't", "you", "you'd", "you'll", "you're", "you've",
  "your", "yours", "yourself", "yourselves"
]);

// Severity keyword weights for transparent priority suggestion
const HIGH_PRIORITY_SIGNALS = [
  "completely unavailable", "outage", "critical", "cannot access", "all users",
  "multiple users", "down", "emergency", "urgent", "production", "failing completely",
  "security breach", "data loss", "blocked", "blocker", "exhausted", "expired"
];

const MEDIUM_PRIORITY_SIGNALS = [
  "slow", "error", "failing", "intermittent", "disconnected", "warning",
  "locked", "unable to connect", "crashes", "crashing", "sync",
  "timeout", "permission", "queue", "failed", "refuses"
];

/**
 * Lightweight English stemmer to normalize inflections
 * e.g. "connections" -> "connect", "troubleshooting" -> "troubleshoot", "disconnecting" -> "disconnect"
 * @param {string} word 
 * @returns {string} Stemmed root
 */
function stem(word) {
  if (!word || word.length <= 3) return word;
  
  let w = word.toLowerCase();

  // Common technical suffix normalization
  if (w.endsWith('connectivity')) return w.slice(0, -7); // connect
  if (w.endsWith('connection')) return w.slice(0, -3); // connect
  if (w.endsWith('connections')) return w.slice(0, -4); // connect
  if (w.endsWith('troubleshooting')) return w.slice(0, -3); // troubleshoot
  if (w.endsWith('authentication')) return w.slice(0, -8); // authentic
  if (w.endsWith('installation')) return w.slice(0, -6); // install
  if (w.endsWith('failing')) return w.slice(0, -3); // fail
  if (w.endsWith('failures') || w.endsWith('failure')) return 'fail';
  if (w.endsWith('crashes') || w.endsWith('crashing')) return 'crash';
  if (w.endsWith('disconnects') || w.endsWith('disconnecting') || w.endsWith('disconnected')) return 'disconnect';
  if (w.endsWith('printers') || w.endsWith('printing')) return 'print';
  if (w.endsWith('passwords')) return 'password';
  if (w.endsWith('databases')) return 'databas';
  if (w.endsWith('networks')) return 'network';
  if (w.endsWith('wireless')) return 'wifi';
  if (w.endsWith('wi-fi')) return 'wifi';

  // General morphological rules
  if (w.endsWith('sses')) return w.slice(0, -2);
  if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y';
  if (w.endsWith('es') && w.length > 4) return w.slice(0, -2);
  if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) return w.slice(0, -1);
  if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3);
  if (w.endsWith('ed') && w.length > 4) return w.slice(0, -2);
  if (w.endsWith('ly') && w.length > 4) return w.slice(0, -2);
  if (w.endsWith('tion') && w.length > 6) return w.slice(0, -4);
  if (w.endsWith('ment') && w.length > 6) return w.slice(0, -4);
  if (w.endsWith('able') && w.length > 6) return w.slice(0, -4);

  return w;
}

/**
 * Clean and tokenize text into informative stemmed unigrams and bi-grams
 * @param {string} text 
 * @returns {string[]} Array of token strings
 */
function tokenize(text) {
  if (!text || typeof text !== 'string') return [];

  // Normalize: lower case and replace non-alphanumeric with spaces
  const cleaned = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
  const rawWords = cleaned.split(/\s+/).filter(w => w.length > 1 && !STOPWORDS.has(w));

  const words = rawWords.map(stem);
  const tokens = [...words];

  // Add bigrams for stronger domain phrase recognition (e.g. "vpn connect", "password reset")
  for (let i = 0; i < words.length - 1; i++) {
    tokens.push(`${words[i]} ${words[i + 1]}`);
  }

  return tokens;
}

/**
 * Calculate Term Frequency (TF) for a set of tokens
 * TF(t, d) = count(t in d) / total_tokens(d)
 * @param {string[]} tokens 
 * @returns {Map<string, number>}
 */
function calculateTF(tokens) {
  const tf = new Map();
  if (tokens.length === 0) return tf;

  for (const token of tokens) {
    tf.set(token, (tf.get(token) || 0) + 1);
  }

  // Normalized term frequency
  for (const [token, count] of tf.entries()) {
    tf.set(token, count / tokens.length);
  }

  return tf;
}

/**
 * Build Inverse Document Frequency (IDF) dictionary across a corpus
 * IDF(t) = ln(1 + (N / (1 + DF(t)))) + 1
 * @param {string[][]} tokenizedDocs Array of token lists for each document
 * @returns {Map<string, number>}
 */
function calculateIDF(tokenizedDocs) {
  const idf = new Map();
  const N = tokenizedDocs.length;
  const docFrequency = new Map();

  for (const tokens of tokenizedDocs) {
    const uniqueTokens = new Set(tokens);
    for (const token of uniqueTokens) {
      docFrequency.set(token, (docFrequency.get(token) || 0) + 1);
    }
  }

  for (const [token, df] of docFrequency.entries()) {
    const idfVal = Math.log(1 + (N / (1 + df))) + 1;
    idf.set(token, idfVal);
  }

  return idf;
}

/**
 * Compute TF-IDF vector for a document/query given the corpus IDF
 * @param {string[]} tokens 
 * @param {Map<string, number>} idfMap 
 * @returns {Map<string, number>}
 */
function computeTFIDFVector(tokens, idfMap) {
  const tfMap = calculateTF(tokens);
  return tfidfVector;
}

/**
 * Calculate Cosine Similarity between two TF-IDF vectors
 * sim(A, B) = (A • B) / (||A|| * ||B||)
 * @param {Map<string, number>} vecA 
 * @param {Map<string, number>} vecB 
 * @returns {number} Value between 0.0 and 1.0
 */
function calculateCosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.size === 0 || vecB.size === 0) return 0;

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (const [term, valA] of vecA.entries()) {
    normA += valA * valA;
    if (vecB.has(term)) {
      dotProduct += valA * vecB.get(term);
    }
  }

  for (const valB of vecB.values()) {
    normB += valB * valB;
  }

  if (normA === 0 || normB === 0) return 0;

  const similarity = dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  return Math.min(Math.max(similarity, 0), 1);
}

/**
 * Extract actionable bullet points from knowledge article text
 * @param {string} content 
 * @returns {string[]}
 */
function extractActionSteps(content) {
  if (!content) return [];
  const lines = content.split('\n');
  const steps = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^(\d+[\.\)]|\-|\*)\s+/.test(trimmed)) {
      steps.push(trimmed.replace(/^(\d+[\.\)]|\-|\*)\s+/, ''));
    }
  }

  if (steps.length > 0) return steps;

  return content
    .split(/\.\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 10)
    .slice(0, 5);
}

/**
 * Determine transparent priority score based on explicit severity indicators
 * @param {string} fullText 
 * @returns {string} "High" | "Medium" | "Low"
 */
function detectPriority(fullText) {
  const lower = fullText.toLowerCase();

  for (const signal of HIGH_PRIORITY_SIGNALS) {
    if (lower.includes(signal)) {
      return "High";
    }
  }

  for (const signal of MEDIUM_PRIORITY_SIGNALS) {
    if (lower.includes(signal)) {
      return "Medium";
    }
  }

  return "Low";
}

/**
 * Analyze an incident using TF-IDF and Cosine Similarity against the Knowledge Base
 * and previous incidents.
 * 
 * @param {Object} incident Incident object { id, title, description, category, priority }
 * @param {Object[]} knowledgeBase Array of KB articles
 * @param {Object[]} allIncidents Array of all incidents for duplicate detection
 * @returns {Object} Structured AI Analysis
 */
function analyzeIncident(incident, knowledgeBase = [], allIncidents = []) {
  // Emphasize title tokens for high semantic relevancy
  const titleTokens = tokenize(incident.title);
  const descTokens = tokenize(incident.description);
  const queryTokens = [...titleTokens, ...titleTokens, ...descTokens];

  // 1. Prepare corpus documents: KB Articles
  const kbDocs = knowledgeBase.map(kb => {
    const kbTitleTokens = tokenize(kb.title);
    const kbContentTokens = tokenize(kb.content);
    // Weight title tokens for stronger alignment
    const tokens = [...kbTitleTokens, ...kbTitleTokens, ...kbContentTokens];
    return {
      id: kb.id,
      title: kb.title,
      category: kb.category,
      content: kb.content,
      tokens
    };
  });

  // Build IDF across KB collection + query
  const allKBDocTokens = kbDocs.map(d => d.tokens);
  const corpusTokens = [...allKBDocTokens, queryTokens];
  const idfMap = calculateIDF(corpusTokens);

  // Compute query vector
  const queryVector = computeTFIDFVector(queryTokens, idfMap);

  // Calculate similarity for each KB article
  const scoredKB = kbDocs.map(doc => {
    const docVector = computeTFIDFVector(doc.tokens, idfMap);
    const similarity = calculateCosineSimilarity(queryVector, docVector);
    return {
      id: doc.id,
      title: doc.title,
      category: doc.category,
      content: doc.content,
      similarity: Number(similarity.toFixed(4))
    };
  });

  // Sort descending by similarity score
  scoredKB.sort((a, b) => b.similarity - a.similarity);

  // Take top relevant articles
  const topArticles = scoredKB.filter(a => a.similarity > 0.02).slice(0, 3);
  const bestMatch = topArticles.length > 0 ? topArticles[0] : null;

  // 2. Category Detection: Derive from highest scoring KB matches
  let suggestedCategory = incident.category || "General";
  if (bestMatch && bestMatch.similarity >= 0.08) {
    suggestedCategory = bestMatch.category;
  } else if (topArticles.length > 0) {
    const catScores = {};
    for (const art of topArticles) {
      catScores[art.category] = (catScores[art.category] || 0) + art.similarity;
    }
    let highestCat = suggestedCategory;
    let highestScore = 0;
    for (const [cat, score] of Object.entries(catScores)) {
      if (score > highestScore) {
        highestScore = score;
        highestCat = cat;
      }
    }
    suggestedCategory = highestCat;
  }

  // 3. Transparent Priority Suggestion
  const queryText = `${incident.title} ${incident.description}`;
  const suggestedPriority = detectPriority(queryText);

  // 4. Extract Suggested Steps & Probable Cause
  let suggestedSteps = [];
  let probableCause = "No direct knowledge base match found. Standard diagnostic triage recommended.";

  if (bestMatch && bestMatch.similarity > 0.05) {
    suggestedSteps = extractActionSteps(bestMatch.content);
    probableCause = `Matched with '${bestMatch.title}' (${Math.round(bestMatch.similarity * 100)}% relevance). Root cause points toward ${bestMatch.category.toLowerCase()} configuration, service gateway availability, or authentication state.`;
  } else {
    suggestedSteps = [
      "Gather detailed diagnostic logs, OS error codes, and screenshots from the user.",
      "Verify network connectivity and user account status in directory services.",
      "Escalate to Tier 2 specialist for custom triage."
    ];
  }

  // 5. Generate concise natural language summary
  const summary = `Incident regarding "${incident.title}". TF-IDF text similarity matched ${topArticles.length} relevant knowledge base article(s) with ${bestMatch ? Math.round(bestMatch.similarity * 100) : 0}% peak relevance.`;

  // 6. Similar Previous Incident Detection (TF-IDF across past tickets)
  const otherIncidents = allIncidents.filter(inc => String(inc.id) !== String(incident.id));
  const similarIncidents = [];

  if (otherIncidents.length > 0) {
    const incDocs = otherIncidents.map(inc => {
      const incT = tokenize(inc.title);
      const incD = tokenize(inc.description);
      return {
        id: inc.id,
        title: inc.title,
        category: inc.category,
        priority: inc.priority,
        status: inc.status,
        resolution: inc.resolution,
        tokens: [...incT, ...incT, ...incD]
      };
    });

    const incCorpusTokens = [...incDocs.map(d => d.tokens), queryTokens];
    const incIdfMap = calculateIDF(incCorpusTokens);
    const incQueryVector = computeTFIDFVector(queryTokens, incIdfMap);

    const scoredIncidents = incDocs.map(doc => {
      const docVector = computeTFIDFVector(doc.tokens, incIdfMap);
      const similarity = calculateCosineSimilarity(incQueryVector, docVector);
      return {
        id: doc.id,
        title: doc.title,
        category: doc.category,
        priority: doc.priority,
        status: doc.status,
        resolution: doc.resolution,
        similarity: Number(similarity.toFixed(4))
      };
    });

    scoredIncidents.sort((a, b) => b.similarity - a.similarity);
    const topSimilar = scoredIncidents.filter(inc => inc.similarity >= 0.10).slice(0, 3);
    similarIncidents.push(...topSimilar);
  }

  return {
    summary,
    suggestedCategory,
    suggestedPriority,
    probableCause,
    suggestedSteps,
    relevantArticles: topArticles.map(a => ({
      id: a.id,
      title: a.title,
      category: a.category,
      similarity: a.similarity
    })),
    similarIncidents: similarIncidents.map(i => ({
      id: i.id,
      title: i.title,
      category: i.category,
      priority: i.priority,
      status: i.status,
      resolution: i.resolution,
      similarity: i.similarity
    })),
    analyzedAt: new Date().toISOString()
  };
}

module.exports = {
  tokenize,
  stem,
  calculateTF,
  calculateIDF,
  computeTFIDFVector,
  calculateCosineSimilarity,
  detectPriority,
  analyzeIncident
};
