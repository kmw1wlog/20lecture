/**
 * Embedding Service for Vector-Based Course Search
 * 
 * This service provides text vectorization capabilities for course search and recommendations.
 * It uses a simple but effective TF-IDF-like approach that works well for Korean text
 * without requiring external API dependencies.
 */

// Simple tokenizer for Korean text (splits on whitespace and common punctuation)
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[.,!?;:'"()\[\]{}]/g, ' ')
    .split(/\s+/)
    .filter(token => token.length > 1);
}

// Generate a simple bag-of-words vector representation
// Returns a sparse vector as a Map<string, number> for efficiency
function generateBagOfWords(text: string): Map<string, number> {
  const tokens = tokenize(text);
  const wordCounts = new Map<string, number>();
  
  tokens.forEach(token => {
    wordCounts.set(token, (wordCounts.get(token) || 0) + 1);
  });
  
  // Normalize by total count
  const total = tokens.length || 1;
  Array.from(wordCounts.entries()).forEach(([word, count]) => {
    wordCounts.set(word, count / total);
  });
  
  return wordCounts;
}

// Convert sparse vector to dense array format for storage
export function vectorToArray(vec: Map<string, number>): number[] {
  const entries = Array.from(vec.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  return entries.map(([_, value]) => value);
}

// Convert sparse vector to JSON string for database storage
export function vectorToJson(vec: Map<string, number>): string {
  const obj: Record<string, number> = {};
  Array.from(vec.entries()).forEach(([key, value]) => {
    obj[key] = value;
  });
  return JSON.stringify(obj);
}

// Parse JSON string back to sparse vector
export function jsonToVector(json: string): Map<string, number> {
  try {
    const obj = JSON.parse(json) as Record<string, number>;
    return new Map(Object.entries(obj));
  } catch {
    return new Map();
  }
}

/**
 * Generate an embedding vector for the given text
 * Returns a JSON string representation of the sparse vector
 */
export async function generateEmbedding(text: string): Promise<string> {
  if (!text || text.trim().length === 0) {
    return JSON.stringify({});
  }
  
  const bagOfWords = generateBagOfWords(text);
  return vectorToJson(bagOfWords);
}

/**
 * Generate embeddings for multiple texts and combine them
 */
export async function generateCombinedEmbedding(texts: string[]): Promise<string> {
  const combinedText = texts.filter(t => t && t.trim()).join(' ');
  return generateEmbedding(combinedText);
}

/**
 * Calculate cosine similarity between two sparse vectors
 * Returns a value between 0 and 1, where 1 means identical
 */
export function cosineSimilarity(vec1Json: string, vec2Json: string): number {
  const vec1 = jsonToVector(vec1Json);
  const vec2 = jsonToVector(vec2Json);
  
  if (vec1.size === 0 || vec2.size === 0) {
    return 0;
  }
  
  // Calculate dot product
  let dotProduct = 0;
  Array.from(vec1.entries()).forEach(([key, value]) => {
    if (vec2.has(key)) {
      dotProduct += value * vec2.get(key)!;
    }
  });
  
  // Calculate magnitudes
  let magnitude1 = 0;
  Array.from(vec1.values()).forEach(value => {
    magnitude1 += value * value;
  });
  magnitude1 = Math.sqrt(magnitude1);
  
  let magnitude2 = 0;
  Array.from(vec2.values()).forEach(value => {
    magnitude2 += value * value;
  });
  magnitude2 = Math.sqrt(magnitude2);
  
  if (magnitude1 === 0 || magnitude2 === 0) {
    return 0;
  }
  
  return dotProduct / (magnitude1 * magnitude2);
}

/**
 * Calculate Jaccard similarity for keyword overlap
 * Useful for matching specific topics/skills
 */
export function jaccardSimilarity(vec1Json: string, vec2Json: string): number {
  const vec1 = jsonToVector(vec1Json);
  const vec2 = jsonToVector(vec2Json);
  
  if (vec1.size === 0 || vec2.size === 0) {
    return 0;
  }
  
  const keys1 = Array.from(vec1.keys());
  const keys2Set = new Set(Array.from(vec2.keys()));
  
  let intersection = 0;
  keys1.forEach(key => {
    if (keys2Set.has(key)) {
      intersection++;
    }
  });
  
  const union = keys1.length + keys2Set.size - intersection;
  
  return union === 0 ? 0 : intersection / union;
}

/**
 * Calculate combined similarity score using multiple metrics
 * Returns a score between 0 and 100
 */
export function calculateSuitabilityScore(
  queryVector: string,
  courseVector: string,
  options?: {
    outcomesVector?: string;
    userLearnedVector?: string;
    userExcludedVector?: string;
    userGoalsVector?: string;
  }
): number {
  // Base similarity from course description/content
  const baseSimilarity = cosineSimilarity(queryVector, courseVector);
  
  let score = baseSimilarity;
  let weight = 1;
  
  // Boost score if course outcomes match user goals
  if (options?.outcomesVector && options?.userGoalsVector) {
    const goalsMatch = cosineSimilarity(options.outcomesVector, options.userGoalsVector);
    score += goalsMatch * 0.3;
    weight += 0.3;
  }
  
  // Reduce score if course overlaps with what user already learned
  if (options?.userLearnedVector && options.userLearnedVector !== '{}') {
    const alreadyKnown = cosineSimilarity(courseVector, options.userLearnedVector);
    score -= alreadyKnown * 0.2;
  }
  
  // Reduce score if course matches excluded topics
  if (options?.userExcludedVector && options.userExcludedVector !== '{}') {
    const excludedMatch = cosineSimilarity(courseVector, options.userExcludedVector);
    score -= excludedMatch * 0.4;
  }
  
  // Normalize and convert to percentage (0-100)
  const normalizedScore = Math.max(0, Math.min(1, score / weight)) * 100;
  return Math.round(normalizedScore);
}

/**
 * Extract keywords from text for display purposes
 */
export function extractKeywords(text: string, limit: number = 10): string[] {
  const bagOfWords = generateBagOfWords(text);
  
  // Sort by frequency and return top keywords
  return Array.from(bagOfWords.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word);
}

/**
 * Generate a course embedding from all available course data
 */
export async function generateCourseEmbedding(course: {
  title: string;
  description: string;
  category: string;
  prerequisites?: string[] | null;
  learningOutcomes?: string[] | null;
}): Promise<{
  embeddingVector: string;
  prerequisitesVector: string | null;
  outcomesVector: string | null;
  sourceText: string;
}> {
  // Combine all course text for main embedding
  const sourceText = [
    course.title,
    course.description,
    course.category,
    ...(course.prerequisites || []),
    ...(course.learningOutcomes || []),
  ].join(' ');
  
  const embeddingVector = await generateEmbedding(sourceText);
  
  // Generate separate vectors for prerequisites and outcomes
  const prerequisitesVector = course.prerequisites?.length 
    ? await generateEmbedding(course.prerequisites.join(' '))
    : null;
    
  const outcomesVector = course.learningOutcomes?.length
    ? await generateEmbedding(course.learningOutcomes.join(' '))
    : null;
  
  return {
    embeddingVector,
    prerequisitesVector,
    outcomesVector,
    sourceText,
  };
}

/**
 * Generate user preference vectors
 */
export async function generateUserPreferenceVectors(preferences: {
  learnedTopics?: string[] | null;
  excludedTopics?: string[] | null;
  learningGoals?: string[] | null;
}): Promise<{
  learnedVector: string | null;
  excludedVector: string | null;
  goalsVector: string | null;
}> {
  const learnedVector = preferences.learnedTopics?.length
    ? await generateEmbedding(preferences.learnedTopics.join(' '))
    : null;
    
  const excludedVector = preferences.excludedTopics?.length
    ? await generateEmbedding(preferences.excludedTopics.join(' '))
    : null;
    
  const goalsVector = preferences.learningGoals?.length
    ? await generateEmbedding(preferences.learningGoals.join(' '))
    : null;
  
  return {
    learnedVector,
    excludedVector,
    goalsVector,
  };
}
