# Matrix-X: Sentient Cloud Lab

> **Natural Language Interfaces for Databases** - MongoDB Hack-N-Go Competition Entry

Matrix-X is an AI-powered STEM learning analytics platform that captures high-frequency behavioral telemetry from virtual science labs and provides personalized insights through natural language conversations.

## 🌟 Features

- **Nova NLI Engine**: Chat with your data using natural language queries
- **Text-to-MQL Translation**: Automatically converts questions into MongoDB queries using Google Gemini AI
- **Silent Skill Profiling**: Track 5 core skills (Grit, Logic, Curiosity, Persistence, Creativity)
- **Real-time Telemetry**: Capture behavioral data from simulated labs
- **Interactive Visualizations**: Radar charts, trend lines, and progress bars
- **Virtual Lab Simulator**: Test the system with realistic lab scenarios

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- MongoDB Atlas account with a cluster
- Google Gemini API key

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd matrix-x
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**

Create a `.env.local` file in the root directory:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/matrix-x?retryWrites=true&w=majority
GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Get your MongoDB URI:**
- Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Create a cluster (free tier works)
- Click "Connect" → "Connect your application"
- Copy the connection string and replace `<password>` with your database password

**Get your Gemini API Key:**
- Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
- Create a new API key
- Copy it to your `.env.local` file

4. **Seed the database**
```bash
npm run seed
```

This creates demo users and 20+ realistic telemetry logs.

5. **Run the development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
matrix-x/
├── app/
│   ├── api/
│   │   ├── chat/route.js          # Nova AI chat endpoint (Text-to-MQL)
│   │   ├── telemetry/route.js     # Telemetry ingestion API
│   │   ├── skills/route.js        # Skill profile retrieval
│   │   └── users/route.js         # User management
│   ├── dashboard/page.jsx         # Main dashboard UI
│   ├── globals.css                # Tailwind + custom styles
│   └── layout.js                  # Root layout
├── components/
│   ├── chat/
│   │   └── ChatInterface.jsx      # Nova chat UI
│   ├── charts/
│   │   └── SkillCharts.jsx        # Visualization components
│   └── ui/
│       ├── SkillProfilePanel.jsx  # Skill profile sidebar
│       └── LabSimulator.jsx       # Virtual lab interface
├── lib/
│   └── mongodb/
│       └── connect.js             # MongoDB connection utility
├── models/
│   ├── User.js                    # User schema
│   ├── TelemetryLog.js            # Telemetry schema
│   └── SkillProfile.js            # Skill profile schema
├── scripts/
│   └── seed.js                    # Database seeding script
└── package.json
```

## 🎯 How It Works

### 1. Telemetry Capture
When students complete virtual labs, behavioral data is captured:
- Interaction speed
- Error patterns
- Hesitation metrics
- Time to recovery
- Success rates

### 2. Skill Calculation
An algorithm processes telemetry to update 5 core skills:
```javascript
Grit = f(timeToRecovery, attempts, repeatedErrors)
Logic = f(successRate, errorPatterns, interactionSpeed)
Curiosity = f(interactionSpeed, hesitationMetrics)
Persistence = f(attempts, successRate, errors)
Creativity = f(interactionSpeed, criticalDecisionTime)
```

### 3. Natural Language Queries
Users ask questions like:
- "How has my grit improved in physics labs?"
- "What are my error patterns?"
- "Show me my skill profile"

### 4. Text-to-MQL Translation
Google Gemini converts questions into MongoDB queries:
```javascript
Query: "How has my grit improved over the last 3 physics labs?"

MongoDB Aggregation:
{
  collection: "TelemetryLog",
  pipeline: [
    { $match: { userId: "...", labSubject: "physics" } },
    { $sort: { timestamp: -1 } },
    { $limit: 3 },
    ...
  ]
}
```

### 5. Natural Response Generation
Gemini converts query results into empathetic, actionable insights.

## 🧪 Using the Lab Simulator

1. Go to the dashboard
2. Find the "Virtual Lab Simulator" panel on the right
3. Click any lab (Physics, Chemistry, Biology, Math)
4. Watch telemetry get logged and skills update in real-time
5. Ask Nova about your progress!

## 💬 Example Queries for Nova

Try asking:
- "How is my grit score?"
- "Show me my performance in physics labs"
- "What are my error patterns in chemistry?"
- "How has my curiosity improved over time?"
- "What labs did I struggle with?"

## 🎨 Custom Theming

Matrix-X uses a cosmic theme with custom colors:

- `nova-purple`: #8B5CF6
- `electric-blue`: #3B82F6
- `plasma-green`: #10B981
- `star-white`: #F9FAFB
- `dim-star`: #6B7280

Customize in `tailwind.config.js`.

## 🚢 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Import your repository
4. Add environment variables in Vercel dashboard:
   - `MONGODB_URI`
   - `GEMINI_API_KEY`
5. Deploy!

### MongoDB Atlas Setup for Production

1. Whitelist Vercel's IP addresses (or use 0.0.0.0/0 for all IPs)
2. Enable Vector Search if you plan to add semantic search features
3. Create indexes for optimal query performance:

```javascript
// In MongoDB Atlas, create these indexes:
db.telemetrylogs.createIndex({ userId: 1, timestamp: -1 })
db.telemetrylogs.createIndex({ userId: 1, labSubject: 1, timestamp: -1 })
db.skillprofiles.createIndex({ userId: 1 })
```

## 🏗️ Built With

- **Next.js 14** - React framework with App Router
- **MongoDB Atlas** - Cloud database with Vector Search
- **Mongoose** - MongoDB ODM
- **Google Gemini AI** - LLM for Text-to-MQL and natural language generation
- **Recharts** - Data visualization
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Icon library

## 🎓 Educational Context

Matrix-X helps students and parents understand:
- **Learning behaviors** beyond grades
- **Growth mindset** development
- **Cognitive patterns** during problem-solving
- **Skill development** over time

Perfect for:
- STEM education platforms
- Online learning environments
- Educational research
- Personalized tutoring systems

## 📊 MongoDB Atlas Features Used

- **Flexible Schema**: Stores unstructured telemetry data
- **Aggregation Pipelines**: Complex analytics queries
- **Time-series Data**: Temporal analysis of skill progression
- **Compound Indexes**: Optimized query performance

## 🔒 Security Notes

- Never commit `.env.local` to version control
- Use environment variables for all secrets
- Implement authentication before production deployment
- Sanitize user inputs in production
- Rate-limit API endpoints

## 🐛 Troubleshooting

**"Failed to connect to MongoDB"**
- Check your `MONGODB_URI` in `.env.local`
- Ensure your IP is whitelisted in MongoDB Atlas
- Verify your database password is correct

**"Failed to generate MongoDB query"**
- Check your `GEMINI_API_KEY` is valid
- Ensure you have API quota remaining
- Try simplifying your query

**"No skill profile data available"**
- Run `npm run seed` to populate the database
- Complete a lab simulation to generate data

## 📝 License

MIT License - feel free to use for educational purposes!

## 🙏 Acknowledgments

Built for the MongoDB Hack-N-Go Competition - Natural Language Interfaces for Databases category.

---

**Made with ❤️ for STEM education**
