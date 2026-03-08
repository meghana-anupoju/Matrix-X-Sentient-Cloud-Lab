require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('ERROR: MONGODB_URI is not defined in .env.local');
  process.exit(1);
}

// Import models
const User = require('../models/User.js').default || require('../models/User.js');
const TelemetryLog = require('../models/TelemetryLog.js').default || require('../models/TelemetryLog.js');
const SkillProfile = require('../models/SkillProfile.js').default || require('../models/SkillProfile.js');

const labs = [
  { id: 'PHY_001', title: 'Newtonian Mechanics - Projectile Motion', subject: 'physics' },
  { id: 'PHY_002', title: 'Electromagnetic Induction Experiment', subject: 'physics' },
  { id: 'PHY_003', title: 'Wave Interference and Diffraction', subject: 'physics' },
  { id: 'CHEM_001', title: 'Acid-Base Titration Lab', subject: 'chemistry' },
  { id: 'CHEM_002', title: 'Chemical Equilibrium Analysis', subject: 'chemistry' },
  { id: 'BIO_001', title: 'Cell Membrane Osmosis', subject: 'biology' },
  { id: 'BIO_002', title: 'DNA Extraction and Analysis', subject: 'biology' },
  { id: 'MATH_001', title: 'Calculus - Rate of Change', subject: 'math' },
];

const errorTypes = [
  'measurement_error',
  'calculation_mistake',
  'procedure_sequence',
  'equipment_misuse',
  'data_interpretation',
  'hypothesis_formulation',
];

const skillEngagements = [
  ['grit', 'persistence'],
  ['logic', 'creativity'],
  ['curiosity', 'logic'],
  ['persistence', 'creativity'],
  ['grit', 'curiosity'],
];

function generateTelemetryLog(userId, lab, attempt) {
  const baseSuccess = 60 + Math.random() * 30;
  const progressionBoost = attempt * 3; // Improvement over time
  
  return {
    userId,
    labId: lab.id,
    labTitle: lab.title,
    labSubject: lab.subject,
    completionTime: Math.floor(300 + Math.random() * 600), // 5-15 minutes
    interactionSpeed: 8 + Math.random() * 12, // 8-20 actions/min
    errorPatterns: {
      totalErrors: Math.floor(Math.random() * 8),
      repeatedErrors: Math.floor(Math.random() * 3),
      errorTypes: errorTypes.slice(0, Math.floor(Math.random() * 3) + 1),
    },
    hesitationMetrics: {
      avgPauseTime: 5 + Math.random() * 20,
      hesitationCount: Math.floor(Math.random() * 10),
      criticalDecisionTime: 10 + Math.random() * 30,
    },
    timeToRecovery: Math.floor(10 + Math.random() * 50),
    successRate: Math.min(100, baseSuccess + progressionBoost + (Math.random() * 10 - 5)),
    attemptsCount: attempt,
    skillsEngaged: skillEngagements[Math.floor(Math.random() * skillEngagements.length)],
    timestamp: new Date(Date.now() - (20 - attempt) * 24 * 60 * 60 * 1000), // Spread over 20 days
  };
}

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Drop existing collections
    console.log('🗑️  Dropping existing collections...');
    await User.deleteMany({});
    await TelemetryLog.deleteMany({});
    await SkillProfile.deleteMany({});

    // Create demo student
    console.log('👤 Creating demo users...');
    const student = await User.create({
      name: 'Alex Chen',
      email: 'alex.chen@student.matrix-x.io',
      role: 'student',
      gradeLevel: 10,
    });

    const parent = await User.create({
      name: 'Dr. Sarah Chen',
      email: 'sarah.chen@parent.matrix-x.io',
      role: 'parent',
      childId: student._id,
    });

    console.log(`✅ Created student: ${student.name} (${student._id})`);
    console.log(`✅ Created parent: ${parent.name} (${parent._id})`);

    // Generate realistic telemetry logs
    console.log('📊 Generating telemetry logs...');
    const telemetryLogs = [];
    
    for (let i = 0; i < 20; i++) {
      const lab = labs[Math.floor(Math.random() * labs.length)];
      const attempt = Math.floor(i / 3) + 1; // Simulate multiple attempts at labs
      telemetryLogs.push(generateTelemetryLog(student._id, lab, attempt));
    }

    await TelemetryLog.insertMany(telemetryLogs);
    console.log(`✅ Created ${telemetryLogs.length} telemetry logs`);

    // Create initial skill profile
    console.log('🎯 Creating skill profile...');
    const skillProfile = await SkillProfile.create({
      userId: student._id,
      skills: {
        grit: {
          score: 65,
          history: [
            { score: 50, timestamp: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), labId: 'PHY_001' },
            { score: 58, timestamp: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), labId: 'PHY_002' },
            { score: 65, timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), labId: 'CHEM_001' },
          ],
        },
        logic: {
          score: 72,
          history: [
            { score: 60, timestamp: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), labId: 'PHY_001' },
            { score: 68, timestamp: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000), labId: 'MATH_001' },
            { score: 72, timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), labId: 'PHY_003' },
          ],
        },
        curiosity: {
          score: 78,
          history: [
            { score: 70, timestamp: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000), labId: 'BIO_001' },
            { score: 75, timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), labId: 'BIO_002' },
            { score: 78, timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), labId: 'CHEM_002' },
          ],
        },
        persistence: {
          score: 68,
          history: [
            { score: 55, timestamp: new Date(Date.now() - 19 * 24 * 60 * 60 * 1000), labId: 'PHY_001' },
            { score: 62, timestamp: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000), labId: 'PHY_002' },
            { score: 68, timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), labId: 'CHEM_001' },
          ],
        },
        creativity: {
          score: 61,
          history: [
            { score: 52, timestamp: new Date(Date.now() - 17 * 24 * 60 * 60 * 1000), labId: 'BIO_001' },
            { score: 57, timestamp: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000), labId: 'CHEM_002' },
            { score: 61, timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), labId: 'BIO_002' },
          ],
        },
      },
    });

    console.log(`✅ Created skill profile for ${student.name}`);

    console.log('\n🎉 Seed completed successfully!');
    console.log(`\n📋 Summary:`);
    console.log(`   Students: 1`);
    console.log(`   Parents: 1`);
    console.log(`   Telemetry Logs: ${telemetryLogs.length}`);
    console.log(`   Skill Profiles: 1`);
    console.log(`\n🔑 Demo Student ID: ${student._id}`);
    console.log(`🔑 Demo Parent ID: ${parent._id}`);

    await mongoose.connection.close();
    console.log('\n✅ Database connection closed');
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
}

seed();
