import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import connectDB from '@/lib/mongodb/connect';
import TelemetryLog from '@/models/TelemetryLog';
import SkillProfile from '@/models/SkillProfile';
import User from '@/models/User';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SCHEMA_CONTEXT = `
You are Nova, an AI assistant for Matrix-X, a STEM learning analytics platform. You help parents and students understand learning progress through natural language queries.

DATABASE SCHEMA:
1. TelemetryLog Collection:
   - userId (ObjectId, ref to User)
   - labId (String)
   - labTitle (String)
   - labSubject (String: 'physics', 'chemistry', 'biology', 'math')
   - completionTime (Number, seconds)
   - interactionSpeed (Number, actions per minute)
   - errorPatterns: { totalErrors, repeatedErrors, errorTypes }
   - hesitationMetrics: { avgPauseTime, hesitationCount, criticalDecisionTime }
   - timeToRecovery (Number, seconds)
   - successRate (Number, 0-100)
   - attemptsCount (Number)
   - skillsEngaged (Array of String)
   - timestamp (Date)

2. SkillProfile Collection:
   - userId (ObjectId, ref to User)
   - skills: {
       grit: { score (0-100), history: [{ score, timestamp, labId }] },
       logic: { score (0-100), history: [{ score, timestamp, labId }] },
       curiosity: { score (0-100), history: [{ score, timestamp, labId }] },
       persistence: { score (0-100), history: [{ score, timestamp, labId }] },
       creativity: { score (0-100), history: [{ score, timestamp, labId }] }
     }
   - lastUpdated (Date)

3. User Collection:
   - name (String)
   - email (String)
   - role (String: 'student', 'parent')
   - childId (ObjectId, only for parents)
   - gradeLevel (Number, 6-12)

IMPORTANT RULES:
1. For queries about skill improvement over time, use aggregation pipelines to analyze SkillProfile.skills.{skillName}.history
2. For queries about lab performance, query TelemetryLog with filters on labSubject, timestamp, etc.
3. Always filter by userId when querying user-specific data
4. Use $match, $group, $sort, $project in aggregation pipelines
5. When comparing "last N labs", sort by timestamp descending and limit
6. Return ONLY valid MongoDB query/aggregation JSON - no explanatory text
7. Ensure all ObjectId references use proper format

EXAMPLES:
Query: "How has my child's grit score improved over the last 3 physics labs?"
MongoDB Aggregation:
{
  "collection": "TelemetryLog",
  "pipeline": [
    { "$match": { "userId": "USER_ID_PLACEHOLDER", "labSubject": "physics" } },
    { "$sort": { "timestamp": -1 } },
    { "$limit": 3 },
    { "$lookup": { "from": "skillprofiles", "localField": "userId", "foreignField": "userId", "as": "skillData" } },
    { "$project": { "labTitle": 1, "timestamp": 1, "successRate": 1, "gritFromHistory": { "$arrayElemAt": ["$skillData.skills.grit.history", -1] } } }
  ]
}

Query: "What were my error patterns in chemistry labs?"
MongoDB Query:
{
  "collection": "TelemetryLog",
  "query": { "userId": "USER_ID_PLACEHOLDER", "labSubject": "chemistry" },
  "projection": { "labTitle": 1, "errorPatterns": 1, "timestamp": 1 }
}

Query: "Show me my child's current skill profile"
MongoDB Query:
{
  "collection": "SkillProfile",
  "query": { "userId": "USER_ID_PLACEHOLDER" }
}
`;

async function generateMQL(userQuery, userId) {
  const prompt = `${SCHEMA_CONTEXT}

USER_ID: ${userId}
USER QUERY: "${userQuery}"

Generate a MongoDB query or aggregation pipeline to answer this query. Replace "USER_ID_PLACEHOLDER" with "${userId}".
Return ONLY a valid JSON object with this structure:
{
  "collection": "TelemetryLog" | "SkillProfile" | "User",
  "type": "find" | "aggregate",
  "query": { ... } (for find) OR "pipeline": [ ... ] (for aggregate),
  "projection": { ... } (optional, for find)
}

Do not include any markdown, explanations, or text outside the JSON object.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a MongoDB query generator. Always return valid JSON.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: "json_object" },
      max_tokens: 500,
    });

    const text = response.choices[0].message.content.trim();
    const mqlQuery = JSON.parse(text);
    return mqlQuery;
  } catch (error) {
    console.error('MQL Generation Error:', error);
    throw new Error('Failed to generate MongoDB query');
  }
}

async function executeMQL(mqlQuery) {
  const { collection, type, query, pipeline, projection } = mqlQuery;

  let Model;
  switch (collection) {
    case 'TelemetryLog':
      Model = TelemetryLog;
      break;
    case 'SkillProfile':
      Model = SkillProfile;
      break;
    case 'User':
      Model = User;
      break;
    default:
      throw new Error(`Unknown collection: ${collection}`);
  }

  if (type === 'aggregate') {
    return await Model.aggregate(pipeline);
  } else {
    const findQuery = Model.find(query);
    if (projection) {
      findQuery.select(projection);
    }
    return await findQuery.lean();
  }
}

async function generateNaturalResponse(userQuery, queryResults) {
  const prompt = `You are Nova, an empathetic AI learning coach for Matrix-X. A parent or student asked: "${userQuery}"

Here is the data from the database:
${JSON.stringify(queryResults, null, 2)}

Generate a warm, insightful, and actionable response that:
1. Directly answers their question using the data
2. Highlights positive trends and growth
3. Offers 1-2 specific, encouraging recommendations
4. Uses empathetic, human language (avoid robotic phrasing)
5. Keeps it concise (3-5 sentences)

Response:`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are Nova, an empathetic AI learning coach. Generate warm, insightful responses.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 300,
    });

    return response.choices[0].message.content.trim();
  } catch (error) {
    console.error('Natural Response Generation Error:', error);
    throw new Error('Failed to generate response');
  }
}

export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();
    const { query: userQuery, userId } = body;

    if (!userQuery || !userId) {
      return NextResponse.json(
        { error: 'Missing query or userId' },
        { status: 400 }
      );
    }

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Step 1: Generate MongoDB query from natural language
    console.log('Generating MQL for query:', userQuery);
    const mqlQuery = await generateMQL(userQuery, userId);
    console.log('Generated MQL:', JSON.stringify(mqlQuery, null, 2));

    // Step 2: Execute the query
    console.log('Executing MongoDB query...');
    const queryResults = await executeMQL(mqlQuery);
    console.log('Query results count:', queryResults.length);

    // Step 3: Generate natural language response
    console.log('Generating natural language response...');
    const naturalResponse = await generateNaturalResponse(userQuery, queryResults);

    return NextResponse.json({
      success: true,
      response: naturalResponse,
      data: queryResults,
      mql: mqlQuery,
    });

  } catch (error) {
    console.error('Chat API Error:', error);
    
    // Fallback response if AI fails
    return NextResponse.json({
      success: false,
      response: "I'm having trouble processing that question right now. Could you try rephrasing it? For example, you could ask about specific skills like 'How is my grit score?' or 'Show me my recent physics labs.'",
      error: error.message,
    }, { status: 500 });
  }
}
