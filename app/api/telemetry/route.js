import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb/connect';
import TelemetryLog from '@/models/TelemetryLog';
import SkillProfile from '@/models/SkillProfile';
import User from '@/models/User';

// Skill calculation algorithm based on telemetry
function calculateSkillDeltas(telemetry) {
  const deltas = {};

  // Grit: Based on recovery time and persistence through errors
  const gritScore = Math.max(0, Math.min(100, 
    70 - (telemetry.timeToRecovery / 10) + 
    (telemetry.attemptsCount * 5) - 
    (telemetry.errorPatterns.repeatedErrors * 3)
  ));
  deltas.grit = gritScore;

  // Logic: Based on success rate and error patterns
  const logicScore = Math.max(0, Math.min(100,
    telemetry.successRate - 
    (telemetry.errorPatterns.totalErrors * 2) +
    (telemetry.interactionSpeed / 2)
  ));
  deltas.logic = logicScore;

  // Curiosity: Based on interaction speed and exploration
  const curiosityScore = Math.max(0, Math.min(100,
    60 + (telemetry.interactionSpeed / 1.5) -
    (telemetry.hesitationMetrics.avgPauseTime / 2)
  ));
  deltas.curiosity = curiosityScore;

  // Persistence: Based on attempts and completion despite errors
  const persistenceScore = Math.max(0, Math.min(100,
    50 + (telemetry.attemptsCount * 8) +
    (telemetry.successRate / 3) -
    (telemetry.errorPatterns.repeatedErrors * 4)
  ));
  deltas.persistence = persistenceScore;

  // Creativity: Based on unique approaches and problem-solving
  const creativityScore = Math.max(0, Math.min(100,
    55 + (telemetry.interactionSpeed / 2) -
    (telemetry.hesitationMetrics.criticalDecisionTime / 5)
  ));
  deltas.creativity = creativityScore;

  return deltas;
}

export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();
    const {
      userId,
      labId,
      labTitle,
      labSubject,
      completionTime,
      interactionSpeed,
      errorPatterns,
      hesitationMetrics,
      timeToRecovery,
      successRate,
      attemptsCount,
      skillsEngaged,
    } = body;

    // Validate required fields
    if (!userId || !labId || !labTitle || !labSubject) {
      return NextResponse.json(
        { error: 'Missing required fields' },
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

    // Create telemetry log
    const telemetryLog = await TelemetryLog.create({
      userId,
      labId,
      labTitle,
      labSubject,
      completionTime: completionTime || 0,
      interactionSpeed: interactionSpeed || 0,
      errorPatterns: errorPatterns || { totalErrors: 0, repeatedErrors: 0, errorTypes: [] },
      hesitationMetrics: hesitationMetrics || { avgPauseTime: 0, hesitationCount: 0, criticalDecisionTime: 0 },
      timeToRecovery: timeToRecovery || 0,
      successRate: successRate || 0,
      attemptsCount: attemptsCount || 1,
      skillsEngaged: skillsEngaged || [],
    });

    // Calculate skill deltas
    const skillDeltas = calculateSkillDeltas(telemetryLog);

    // Update or create skill profile
    let skillProfile = await SkillProfile.findOne({ userId });

    if (!skillProfile) {
      // Create new skill profile with initial scores
      skillProfile = await SkillProfile.create({
        userId,
        skills: {
          grit: { score: skillDeltas.grit, history: [{ score: skillDeltas.grit, labId }] },
          logic: { score: skillDeltas.logic, history: [{ score: skillDeltas.logic, labId }] },
          curiosity: { score: skillDeltas.curiosity, history: [{ score: skillDeltas.curiosity, labId }] },
          persistence: { score: skillDeltas.persistence, history: [{ score: skillDeltas.persistence, labId }] },
          creativity: { score: skillDeltas.creativity, history: [{ score: skillDeltas.creativity, labId }] },
        },
      });
    } else {
      // Update existing profile with weighted average
      const updateSkill = (skillName, newScore) => {
        const currentScore = skillProfile.skills[skillName].score;
        const updatedScore = Math.round(currentScore * 0.7 + newScore * 0.3); // 70% old, 30% new
        
        skillProfile.skills[skillName].score = Math.max(0, Math.min(100, updatedScore));
        skillProfile.skills[skillName].history.push({
          score: updatedScore,
          labId,
          timestamp: new Date(),
        });

        // Keep only last 10 history entries
        if (skillProfile.skills[skillName].history.length > 10) {
          skillProfile.skills[skillName].history = skillProfile.skills[skillName].history.slice(-10);
        }
      };

      updateSkill('grit', skillDeltas.grit);
      updateSkill('logic', skillDeltas.logic);
      updateSkill('curiosity', skillDeltas.curiosity);
      updateSkill('persistence', skillDeltas.persistence);
      updateSkill('creativity', skillDeltas.creativity);

      skillProfile.lastUpdated = new Date();
      await skillProfile.save();
    }

    return NextResponse.json({
      success: true,
      message: 'Telemetry logged successfully',
      telemetryId: telemetryLog._id,
      skillUpdates: {
        grit: skillProfile.skills.grit.score,
        logic: skillProfile.skills.logic.score,
        curiosity: skillProfile.skills.curiosity.score,
        persistence: skillProfile.skills.persistence.score,
        creativity: skillProfile.skills.creativity.score,
      },
    }, { status: 201 });

  } catch (error) {
    console.error('Telemetry API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const limit = parseInt(searchParams.get('limit') || '10');

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      );
    }

    const logs = await TelemetryLog.find({ userId })
      .sort({ timestamp: -1 })
      .limit(limit);

    return NextResponse.json({
      success: true,
      count: logs.length,
      logs,
    });

  } catch (error) {
    console.error('Telemetry GET Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
