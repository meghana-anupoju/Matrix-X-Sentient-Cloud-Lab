# Matrix-X File Manifest & Verification Checklist

## ✅ Complete File List

Use this checklist to verify all files are in place before running the application.

### Root Configuration Files
- [ ] `package.json` - Dependencies and scripts
- [ ] `next.config.js` - Next.js configuration
- [ ] `tailwind.config.js` - Tailwind CSS configuration
- [ ] `postcss.config.js` - PostCSS configuration
- [ ] `jsconfig.json` - JavaScript path aliases
- [ ] `.eslintrc.json` - ESLint configuration
- [ ] `.gitignore` - Git ignore rules
- [ ] `.env.example` - Environment variable template
- [ ] `vercel.json` - Vercel deployment config

### Documentation Files
- [ ] `README.md` - Main project documentation
- [ ] `QUICKSTART.md` - Quick start guide (this file)
- [ ] `DEPLOYMENT.md` - Deployment instructions
- [ ] `ARCHITECTURE.md` - System architecture docs

### App Directory (`app/`)
- [ ] `app/layout.js` - Root layout component
- [ ] `app/page.js` - Home page (redirects to dashboard)
- [ ] `app/globals.css` - Global styles and Tailwind
- [ ] `app/dashboard/page.jsx` - Main dashboard page

### API Routes (`app/api/`)
- [ ] `app/api/chat/route.js` - Nova AI chat endpoint (Text-to-MQL)
- [ ] `app/api/telemetry/route.js` - Telemetry ingestion
- [ ] `app/api/skills/route.js` - Skill profile retrieval
- [ ] `app/api/users/route.js` - User management

### Components (`components/`)
- [ ] `components/chat/ChatInterface.jsx` - Chat UI component
- [ ] `components/charts/SkillCharts.jsx` - All chart components
- [ ] `components/ui/SkillProfilePanel.jsx` - Skill profile sidebar
- [ ] `components/ui/LabSimulator.jsx` - Lab simulation component

### Database Layer (`lib/` and `models/`)
- [ ] `lib/mongodb/connect.js` - MongoDB connection utility
- [ ] `models/User.js` - User schema
- [ ] `models/TelemetryLog.js` - Telemetry schema
- [ ] `models/SkillProfile.js` - Skill profile schema

### Scripts (`scripts/`)
- [ ] `scripts/seed.js` - Database seeding script

### Files You Need to Create
- [ ] `.env.local` - **YOU MUST CREATE THIS** (see template below)
- [ ] `node_modules/` - Created by `npm install`
- [ ] `.next/` - Created by `npm run dev` or `npm run build`

## 📋 Environment Variables Template

Create `.env.local` in the root directory:

```env
# MongoDB Atlas Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/matrix-x?retryWrites=true&w=majority

# Google Gemini API Key
GEMINI_API_KEY=your_gemini_api_key_here

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 🔍 Pre-Flight Checklist

Before running `npm run dev`:

### 1. Dependencies Installed
```bash
npm install
```
- [ ] `node_modules/` folder exists
- [ ] No errors during installation

### 2. Environment Variables Set
- [ ] `.env.local` file exists in root
- [ ] Contains valid MongoDB URI
- [ ] Contains valid Gemini API key
- [ ] All three variables are uncommented

### 3. MongoDB Atlas Ready
- [ ] Cluster created (free M0 tier)
- [ ] Database user created
- [ ] Password saved
- [ ] IP whitelist configured (0.0.0.0/0)
- [ ] Connection string copied

### 4. Google Gemini API
- [ ] API key generated at makersuite.google.com
- [ ] API key copied to `.env.local`
- [ ] API quota available

### 5. Database Seeded
```bash
npm run seed
```
- [ ] Command runs without errors
- [ ] See "✅ Created student: Alex Chen"
- [ ] See "✅ Created 20 telemetry logs"
- [ ] See "🎉 Seed completed successfully!"

## 🚀 Launch Sequence

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env.local`:**
   - Copy from `.env.example`
   - Fill in your MongoDB URI
   - Fill in your Gemini API key

3. **Seed the database:**
   ```bash
   npm run seed
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

5. **Open browser:**
   - Navigate to http://localhost:3000
   - Should redirect to `/dashboard`

## ✅ Verification Tests

### Test 1: Page Loads
- [ ] Dashboard page loads without errors
- [ ] See "Matrix-X" header
- [ ] See skill profile in left sidebar
- [ ] See chat interface in center
- [ ] See lab simulator in right panel

### Test 2: Data Display
- [ ] Skill radar chart shows data
- [ ] Skill bars show percentages
- [ ] Student name displays correctly
- [ ] No "No data available" messages

### Test 3: Lab Simulation
- [ ] Click a lab button (e.g., "Quantum Tunneling")
- [ ] See loading indicator
- [ ] See success message
- [ ] Skill scores update
- [ ] No errors in browser console

### Test 4: Nova AI Chat
- [ ] Type: "Show me my skill profile"
- [ ] Press Enter or click Send
- [ ] See "Nova is thinking..." indicator
- [ ] Receive a natural language response
- [ ] Response includes actual data
- [ ] No "Failed to generate" errors

### Test 5: Skill History
- [ ] Click on a skill name (e.g., "Grit")
- [ ] See line chart appear
- [ ] Chart shows historical data points
- [ ] Hover shows tooltips

## 🐛 Common Issues & Fixes

### Issue: "Failed to connect to MongoDB"
**Fix:**
1. Check `.env.local` has correct MongoDB URI
2. Verify username and password in connection string
3. Check IP whitelist in MongoDB Atlas (use 0.0.0.0/0)
4. Ensure cluster is running (green status in Atlas)

### Issue: "Gemini API error"
**Fix:**
1. Verify API key in `.env.local`
2. Check key is valid at makersuite.google.com
3. Ensure billing is enabled if on paid tier
4. Check API quota hasn't been exceeded

### Issue: "Module not found" errors
**Fix:**
```bash
rm -rf node_modules .next
npm install
npm run dev
```

### Issue: "Cannot find module '@/...'"
**Fix:**
- Verify `jsconfig.json` exists
- Check `jsconfig.json` has correct path configuration
- Restart VS Code or your editor

### Issue: No data in dashboard
**Fix:**
```bash
npm run seed
```
- Ensures database has demo data

### Issue: Build fails
**Fix:**
1. Check all files from manifest are present
2. Verify no syntax errors in `.jsx` files
3. Run `npm run build` to see specific errors
4. Check Node.js version (requires 18+)

## 📊 Expected First Run Experience

When you first load the app:

1. **Dashboard loads** (2-3 seconds)
2. **Student name appears**: "Alex Chen"
3. **Skill scores visible**:
   - Grit: ~65%
   - Logic: ~72%
   - Curiosity: ~78%
   - Persistence: ~68%
   - Creativity: ~61%

4. **Nova greeting**: 
   > "Hi! I'm Nova, your AI learning coach..."

5. **Lab simulator** shows 4 labs:
   - Quantum Tunneling Simulation
   - Organic Synthesis Pathway
   - Genetic Mutation Analysis
   - Differential Equations Lab

## 🎯 Success Criteria

You'll know everything is working when:

✅ Dashboard loads in under 3 seconds
✅ Skill charts display actual data (not empty)
✅ Lab simulation creates telemetry and updates skills
✅ Nova responds to questions with relevant data
✅ No console errors in browser dev tools
✅ Skill history charts show progression
✅ All suggested questions work in chat

## 📞 Support Resources

If stuck:

1. **Check logs:**
   ```bash
   # Terminal running npm run dev
   # Browser console (F12)
   ```

2. **Review documentation:**
   - README.md for features
   - DEPLOYMENT.md for setup
   - ARCHITECTURE.md for technical details

3. **Verify services:**
   - MongoDB Atlas dashboard (cluster status)
   - Google Cloud Console (API usage)
   - Vercel dashboard (if deployed)

## 🎉 Ready to Launch!

If all checkboxes are checked, you're ready to:

1. Run `npm run dev`
2. Open http://localhost:3000
3. Start exploring Matrix-X!

Try asking Nova:
- "How has my grit improved?"
- "Show me physics lab performance"
- "What are my error patterns?"

Then simulate labs and watch your skills evolve in real-time!

---

**Happy building! 🚀**
