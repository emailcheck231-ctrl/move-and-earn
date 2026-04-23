import { invokeLLM } from "./_core/llm";

export interface UserProfile {
  nationality?: string;
  profession?: string;
  experience?: number;
  income?: string;
  skills?: string[];
  languages?: string[];
  goals?: string;
}

export interface Program {
  id: number;
  name: string;
  country: string;
  description?: string;
  eligibilityTags?: string[];
}

/**
 * Calculate match score between user profile and program using AI
 * Returns a score from 0-100
 */
export async function calculateMatchScore(
  userProfile: UserProfile,
  program: Program
): Promise<{ score: number; reason: string }> {
  try {
    const prompt = `
You are an expert immigration consultant. Analyze the match between a user's profile and a relocation program.

USER PROFILE:
- Nationality: ${userProfile.nationality || 'Not specified'}
- Profession: ${userProfile.profession || 'Not specified'}
- Years of Experience: ${userProfile.experience || 'Not specified'}
- Income Level: ${userProfile.income || 'Not specified'}
- Skills: ${userProfile.skills?.join(', ') || 'Not specified'}
- Languages: ${userProfile.languages?.join(', ') || 'Not specified'}
- Goals: ${userProfile.goals || 'Not specified'}

PROGRAM:
- Country: ${program.country}
- Name: ${program.name}
- Description: ${program.description || 'Not specified'}
- Eligibility Requirements: ${program.eligibilityTags?.join(', ') || 'Not specified'}

Based on this information, provide:
1. A match score from 0-100 (where 100 is perfect match)
2. A brief reason for the score (1-2 sentences)

Respond in JSON format:
{
  "score": <number>,
  "reason": "<string>"
}

Be realistic and fair in scoring. Consider factors like:
- Profession alignment with program requirements
- Language compatibility
- Income level requirements
- Visa eligibility based on nationality
- Alignment with stated goals
`;

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are an expert immigration consultant providing match scores for relocation programs. Always respond with valid JSON.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    // Parse the response
    const content = response.choices[0]?.message?.content;
    if (!content) {
      return { score: 50, reason: "Unable to calculate match score" };
    }

    // Handle content that might be an array or string
    let contentStr = typeof content === 'string' ? content : '';
    if (Array.isArray(content)) {
      contentStr = content
        .filter(c => typeof c === 'object' && 'text' in c)
        .map(c => (c as any).text)
        .join('');
    }

    if (!contentStr) {
      return { score: 50, reason: "Unable to calculate match score" };
    }

    // Extract JSON from response (handle markdown code blocks)
    let jsonStr = contentStr;
    const jsonMatch = contentStr.match(/```json\n?([\s\S]*?)\n?```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    } else {
      // Try to find JSON object directly
      const objectMatch = contentStr.match(/\{[\s\S]*\}/);
      if (objectMatch) {
        jsonStr = objectMatch[0];
      }
    }

    const result = JSON.parse(jsonStr);
    return {
      score: Math.min(100, Math.max(0, result.score || 50)),
      reason: result.reason || "Match score calculated",
    };
  } catch (error) {
    console.error("[Match Scoring] Error calculating match score:", error);
    // Return a neutral score on error
    return { score: 50, reason: "Unable to calculate match score at this time" };
  }
}

/**
 * Batch calculate match scores for multiple programs
 */
export async function calculateBatchMatchScores(
  userProfile: UserProfile,
  programs: Program[]
): Promise<Array<{ programId: number; score: number; reason: string }>> {
  const results = [];

  for (const program of programs) {
    const matchResult = await calculateMatchScore(userProfile, program);
    results.push({
      programId: program.id,
      score: matchResult.score,
      reason: matchResult.reason,
    });

    // Add small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  return results;
}

/**
 * Get top matching programs for a user
 */
export async function getTopMatches(
  userProfile: UserProfile,
  programs: Program[],
  topN: number = 5
): Promise<Array<{ program: Program; score: number; reason: string }>> {
  const scores = await calculateBatchMatchScores(userProfile, programs);

  // Sort by score descending
  const sorted = scores.sort((a, b) => b.score - a.score);

  // Get top N and include program details
  return sorted.slice(0, topN).map(item => {
    const program = programs.find(p => p.id === item.programId);
    return {
      program: program!,
      score: item.score,
      reason: item.reason,
    };
  });
}
