# Matrix-X System Architecture

## Overview

Matrix-X is a full-stack Next.js application that uses MongoDB Atlas for data storage and Google Gemini AI for natural language processing. The system captures behavioral telemetry from virtual labs and provides conversational insights through an AI-powered interface.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend Layer                        │
│                     (Next.js App Router)                     │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐  ┌─────────────┐  ┌──────────────────┐   │
│  │  Dashboard   │  │ Chat        │  │  Lab Simulator   │   │
│  │  Page        │  │ Interface   │  │  Component       │   │
│  └──────┬───────┘  └──────┬──────┘  └────────┬─────────┘   │
│         │                 │                   │              │
│         └─────────────────┴───────────────────┘              │
│                          │                                   │
└──────────────────────────┼───────────────────────────────────┘
                           │
                           │ API Calls (fetch)
                           │
┌──────────────────────────▼───────────────────────────────────┐
│                    API Layer (Next.js)                        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐  ┌─────────────┐  ┌──────────────────┐   │
│  │ /api/chat    │  │ /api/       │  │ /api/skills      │   │
│  │ (Nova NLI)   │  │ telemetry   │  │                  │   │
│  └──────┬───────┘  └──────┬──────┘  └────────┬─────────┘   │
│         │                 │                   │              │
│         │                 │                   │              │
└─────────┼─────────────────┼───────────────────┼──────────────┘
          │                 │                   │
          │                 │                   │
    ┌─────▼─────┐     ┌────▼────┐       ┌──────▼──────┐
    │  Gemini   │     │ MongoDB │       │  MongoDB    │
    │    AI     │     │ Atlas   │       │   Atlas     │
    │ (Text-to- │     │(Write)  │       │   (Read)    │
    │   MQL)    │     └─────────┘       └─────────────┘
    └─────┬─────┘
          │
          │ Execute Query
          │
    ┌─────▼─────┐
    │  MongoDB  │
    │  Atlas    │
    │ (Execute) │
    └───────────┘
```

## Data Flow

### 1. Lab Completion Flow

```
User Completes Lab
       │
       ▼
Frontend generates telemetry
       │
       ▼
POST /api/telemetry
       │
       ├──► Create TelemetryLog
       │
       ├──► Calculate Skill Deltas
       │
       └──► Update/Create SkillProfile
              │
              ▼
       Return updated skills
              │
              ▼
       Frontend refreshes UI
```

### 2. Natural Language Query Flow

```
User asks "How is my grit score?"
       │
       ▼
POST /api/chat
       │
       ├──► Step 1: Text-to-MQL
       │    └──► Gemini AI converts to MongoDB query
       │
       ├──► Step 2: Execute Query
       │    └──► Run aggregation/find on MongoDB
       │
       ├──► Step 3: Generate Response
       │    └──► Gemini AI creates natural language answer
       │
       └──► Return response + data + MQL
              │
              ▼
       Display in chat interface
```

## Database Schema

### Collections

#### 1. users
```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  role: "student" | "parent",
  childId: ObjectId?, // For parents only
  gradeLevel: Number,
  createdAt: Date,
  updatedAt: Date
}
```

#### 2. telemetrylogs
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  labId: String,
  labTitle: String,
  labSubject: "physics" | "chemistry" | "biology" | "math",
  completionTime: Number, // seconds
  interactionSpeed: Number, // actions/min
  errorPatterns: {
    totalErrors: Number,
    repeatedErrors: Number,
    errorTypes: [String]
  },
  hesitationMetrics: {
    avgPauseTime: Number,
    hesitationCount: Number,
    criticalDecisionTime: Number
  },
  timeToRecovery: Number,
  successRate: Number, // 0-100
  attemptsCount: Number,
  skillsEngaged: [String],
  timestamp: Date,
  createdAt: Date,
  updatedAt: Date
}

// Indexes:
// { userId: 1, timestamp: -1 }
// { userId: 1, labSubject: 1, timestamp: -1 }
```

#### 3. skillprofiles
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  skills: {
    grit: {
      score: Number, // 0-100
      history: [{
        score: Number,
        timestamp: Date,
        labId: String
      }]
    },
    logic: { /* same structure */ },
    curiosity: { /* same structure */ },
    persistence: { /* same structure */ },
    creativity: { /* same structure */ }
  },
  lastUpdated: Date,
  createdAt: Date,
  updatedAt: Date
}

// Index:
// { userId: 1 }
```

## API Endpoints

### POST /api/telemetry
**Purpose:** Ingest behavioral telemetry from labs

**Request:**
```javascript
{
  userId: "ObjectId",
  labId: "PHY_001",
  labTitle: "Newtonian Mechanics",
  labSubject: "physics",
  completionTime: 450,
  interactionSpeed: 12.5,
  errorPatterns: {
    totalErrors: 3,
    repeatedErrors: 1,
    errorTypes: ["measurement_error"]
  },
  hesitationMetrics: {
    avgPauseTime: 8.5,
    hesitationCount: 5,
    criticalDecisionTime: 25
  },
  timeToRecovery: 30,
  successRate: 85,
  attemptsCount: 2,
  skillsEngaged: ["grit", "logic"]
}
```

**Response:**
```javascript
{
  success: true,
  telemetryId: "ObjectId",
  skillUpdates: {
    grit: 68,
    logic: 72,
    curiosity: 78,
    persistence: 70,
    creativity: 65
  }
}
```

### POST /api/chat
**Purpose:** Natural language query interface

**Request:**
```javascript
{
  query: "How has my grit score improved?",
  userId: "ObjectId"
}
```

**Response:**
```javascript
{
  success: true,
  response: "Your grit score has shown impressive growth! Starting at 50, you've steadily improved to 68 over your last few labs...",
  data: [ /* MongoDB query results */ ],
  mql: {
    collection: "SkillProfile",
    type: "find",
    query: { userId: "..." }
  }
}
```

### GET /api/skills?userId=ObjectId
**Purpose:** Retrieve skill profile

**Response:**
```javascript
{
  success: true,
  profile: {
    userId: "ObjectId",
    skills: { /* skill data */ },
    lastUpdated: "2024-01-15T10:30:00Z"
  }
}
```

### GET /api/users
**Purpose:** List all users

**Response:**
```javascript
{
  success: true,
  users: [
    {
      _id: "ObjectId",
      name: "Alex Chen",
      email: "alex@example.com",
      role: "student"
    }
  ]
}
```

## AI/LLM Integration

### Google Gemini AI Usage

#### 1. Text-to-MQL Conversion
```javascript
// Prompt structure
const prompt = `
${SCHEMA_CONTEXT}
USER_ID: ${userId}
USER QUERY: "${userQuery}"

Generate MongoDB query...
`;

// Gemini generates:
{
  collection: "TelemetryLog",
  type: "aggregate",
  pipeline: [...]
}
```

#### 2. Natural Language Response Generation
```javascript
// Prompt structure
const prompt = `
You are Nova, an empathetic AI learning coach.
User asked: "${userQuery}"
Data: ${JSON.stringify(queryResults)}

Generate warm, actionable response...
`;

// Gemini generates natural language answer
```

### Schema Context for AI

The AI is provided with complete database schema including:
- Collection names and structures
- Field types and constraints
- Relationship definitions
- Example queries
- Query patterns for common questions

## Skill Calculation Algorithm

```javascript
function calculateSkillDeltas(telemetry) {
  // Grit: Recovery + Persistence - Repeated Errors
  grit = 70 - (timeToRecovery / 10) 
         + (attemptsCount * 5) 
         - (repeatedErrors * 3)

  // Logic: Success - Errors + Speed
  logic = successRate 
          - (totalErrors * 2) 
          + (interactionSpeed / 2)

  // Curiosity: Speed - Hesitation
  curiosity = 60 + (interactionSpeed / 1.5) 
              - (avgPauseTime / 2)

  // Persistence: Attempts + Success - Repeated Errors
  persistence = 50 + (attemptsCount * 8) 
                + (successRate / 3) 
                - (repeatedErrors * 4)

  // Creativity: Speed - Critical Decision Time
  creativity = 55 + (interactionSpeed / 2) 
               - (criticalDecisionTime / 5)

  // All scores clamped to 0-100
  return { grit, logic, curiosity, persistence, creativity }
}
```

### Skill Update Strategy

When new telemetry arrives:
1. Calculate raw skill deltas
2. Apply weighted average: `newScore = oldScore * 0.7 + delta * 0.3`
3. Update skill score
4. Append to history (keep last 10 entries)
5. Update lastUpdated timestamp

## Component Architecture

### Dashboard Page
- Layout manager
- Coordinates all panels
- Handles sidebar state
- Manages user context

### ChatInterface
- Message management
- API communication
- Suggested questions
- Real-time typing indicators

### SkillProfilePanel
- Displays radar chart
- Shows skill bars
- Interactive skill selection
- Historical trend visualization

### LabSimulator
- Simulates lab completion
- Generates realistic telemetry
- Shows completion feedback
- Triggers skill updates

## Performance Considerations

### Database Indexes
```javascript
// Critical indexes for query performance
telemetrylogs: { userId: 1, timestamp: -1 }
telemetrylogs: { userId: 1, labSubject: 1, timestamp: -1 }
skillprofiles: { userId: 1 }
```

### Caching Strategy
- MongoDB connection pooling (Mongoose)
- Global cache for database connection
- Skill profile caching (future enhancement)

### API Optimization
- Serverless function cold start optimization
- Connection reuse across requests
- Efficient aggregation pipelines

## Security Measures

### Current
- Environment variable protection
- MongoDB Atlas network security
- Input validation in API routes

### Recommended for Production
- NextAuth.js authentication
- JWT token validation
- Rate limiting
- Input sanitization
- CORS configuration
- API key rotation
- Database user permissions

## Scalability

### Current Capacity
- Handles 1000s of users
- MongoDB Atlas auto-scaling
- Vercel Edge Functions

### Future Enhancements
- Redis caching layer
- Read replicas for MongoDB
- CDN for static assets
- Batch processing for analytics
- Queue system for telemetry ingestion

## Monitoring & Observability

### Recommended Tools
- Vercel Analytics (frontend)
- MongoDB Atlas Monitoring (database)
- Sentry (error tracking)
- LogRocket (session replay)

### Key Metrics
- API response times
- Database query performance
- AI response latency
- Error rates
- User engagement

## Technology Stack Justification

### Next.js 14
- Server and client components
- API routes for backend
- Optimized for production
- Great developer experience

### MongoDB Atlas
- Flexible schema for telemetry
- Powerful aggregation framework
- Vector Search capability
- Managed infrastructure

### Google Gemini AI
- Advanced reasoning capabilities
- JSON output support
- Cost-effective
- Fast response times

### Recharts
- React-native charting
- Customizable
- Responsive
- Performance optimized

## Future Architecture Enhancements

1. **Microservices Split**
   - Separate telemetry ingestion service
   - Dedicated analytics service
   - Independent AI service

2. **Event-Driven Architecture**
   - Kafka/RabbitMQ for event streaming
   - Real-time skill updates
   - Asynchronous processing

3. **Vector Search Integration**
   - Semantic search on lab descriptions
   - Similar student matching
   - Recommendation engine

4. **Machine Learning Pipeline**
   - Custom skill prediction models
   - Anomaly detection
   - Personalized learning paths

---

This architecture supports the MVP while being designed for future growth and enhancement.
