# Matrix-X Deployment Guide

## Prerequisites

1. **MongoDB Atlas Account**
   - Sign up at https://www.mongodb.com/cloud/atlas
   - Create a free cluster (M0 tier is sufficient for MVP)

2. **Google Gemini API Key**
   - Get from https://makersuite.google.com/app/apikey
   - Free tier includes generous quota

3. **Vercel Account** (for deployment)
   - Sign up at https://vercel.com
   - Connect your GitHub account

## Local Development Setup

### Step 1: Clone and Install

```bash
# If you haven't created the Next.js app yet:
npx create-next-app@latest matrix-x --js --tailwind --app --src-dir=false --import-alias="@/*"

# Navigate to the project
cd matrix-x

# Copy all the files from this codebase into the matrix-x directory

# Install dependencies
npm install
```

### Step 2: Configure MongoDB Atlas

1. **Create a cluster:**
   - Go to MongoDB Atlas Dashboard
   - Click "Build a Database"
   - Choose "M0 Free" tier
   - Select a cloud provider and region close to you
   - Click "Create"

2. **Create a database user:**
   - Go to "Database Access"
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Create a username and password (save these!)
   - Grant "Read and write to any database" privilege

3. **Whitelist your IP:**
   - Go to "Network Access"
   - Click "Add IP Address"
   - For development, click "Allow Access from Anywhere" (0.0.0.0/0)
   - For production, add specific IPs

4. **Get your connection string:**
   - Go to "Database" → "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Replace `<database>` with `matrix-x`

### Step 3: Get Gemini API Key

1. Go to https://makersuite.google.com/app/apikey
2. Click "Create API Key"
3. Select your Google Cloud project (or create one)
4. Copy the API key

### Step 4: Configure Environment Variables

Create `.env.local` in the root directory:

```env
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/matrix-x?retryWrites=true&w=majority
GEMINI_API_KEY=your_actual_gemini_api_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Step 5: Seed the Database

```bash
npm run seed
```

You should see output like:
```
✅ Connected to MongoDB
🗑️  Dropping existing collections...
👤 Creating demo users...
✅ Created student: Alex Chen
✅ Created parent: Dr. Sarah Chen
📊 Generating telemetry logs...
✅ Created 20 telemetry logs
🎯 Creating skill profile...
🎉 Seed completed successfully!
```

### Step 6: Run the Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Production Deployment to Vercel

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit - Matrix-X MVP"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

### Step 2: Deploy to Vercel

1. Go to https://vercel.com/new
2. Import your GitHub repository
3. Configure your project:
   - Framework Preset: Next.js
   - Root Directory: ./
   - Build Command: `npm run build`
   - Output Directory: .next

4. Add Environment Variables in Vercel:
   - Click "Environment Variables"
   - Add:
     ```
     MONGODB_URI = your_mongodb_connection_string
     GEMINI_API_KEY = your_gemini_api_key
     NEXT_PUBLIC_APP_URL = https://your-app-name.vercel.app
     ```

5. Click "Deploy"

### Step 3: Update MongoDB Atlas Network Access

1. Go to MongoDB Atlas → Network Access
2. Add Vercel's IP ranges (or keep 0.0.0.0/0 for simplicity)

### Step 4: Seed Production Database

After deployment, you can seed the production database:

1. In your Vercel project, go to "Settings" → "Environment Variables"
2. Make sure MONGODB_URI points to your production database
3. Run the seed script locally with production env vars, or:
   - Create a separate script that runs via Vercel Functions
   - Or manually insert demo data via MongoDB Atlas interface

## MongoDB Atlas Optimization

### Create Indexes for Performance

In MongoDB Atlas, go to your cluster → Browse Collections → Create Index:

```javascript
// TelemetryLog collection
{ "userId": 1, "timestamp": -1 }
{ "userId": 1, "labSubject": 1, "timestamp": -1 }

// SkillProfile collection
{ "userId": 1 }
```

### Enable Vector Search (Optional - for future enhancements)

If you plan to add semantic search:
1. Go to your cluster → Search
2. Create a Search Index
3. Use for similarity search on lab descriptions

## Troubleshooting

### "Cannot connect to MongoDB"
- Verify connection string in `.env.local`
- Check Network Access allows your IP
- Confirm database user credentials

### "Gemini API error"
- Verify API key is correct
- Check API quota at https://console.cloud.google.com
- Ensure billing is enabled if using heavy requests

### "Module not found" errors
- Run `npm install` again
- Delete `node_modules` and `.next`, then reinstall
- Check `jsconfig.json` path aliases are correct

### Build fails on Vercel
- Check all environment variables are set
- Review build logs in Vercel dashboard
- Ensure all imports use correct paths

## Post-Deployment Testing

1. **Test the dashboard loads:**
   - Visit your deployed URL
   - Verify the UI renders correctly

2. **Test lab simulation:**
   - Click a lab in the simulator
   - Verify telemetry is logged
   - Check skill scores update

3. **Test Nova AI:**
   - Ask a question like "Show me my skill profile"
   - Verify AI responds with data
   - Check MongoDB query execution

4. **Test data persistence:**
   - Simulate a lab
   - Refresh the page
   - Verify data persists

## Security Checklist for Production

- [ ] Environment variables secured in Vercel
- [ ] MongoDB Atlas IP whitelist configured
- [ ] Database user has minimal required permissions
- [ ] API routes validate user input
- [ ] Rate limiting added to API endpoints
- [ ] Authentication implemented (future enhancement)
- [ ] CORS configured properly
- [ ] Sensitive data not logged to console

## Monitoring

### Vercel Analytics
- Enable in Vercel dashboard
- Monitor page views and performance

### MongoDB Atlas Monitoring
- Check "Metrics" tab for query performance
- Set up alerts for connection issues

### API Error Tracking
- Add error tracking service (Sentry, LogRocket)
- Monitor API endpoint failures

## Next Steps

After successful deployment:

1. **Add Authentication:**
   - Implement NextAuth.js
   - Add user registration/login
   - Secure API routes

2. **Enhance AI Capabilities:**
   - Add more complex MongoDB aggregations
   - Implement RAG with Vector Search
   - Fine-tune prompts for better responses

3. **Add More Features:**
   - Parent dashboard
   - Email notifications
   - Lab content builder
   - Social sharing

4. **Performance Optimization:**
   - Add Redis caching
   - Implement pagination
   - Optimize database queries

## Support

For issues or questions:
1. Check the README.md
2. Review MongoDB Atlas documentation
3. Check Google Gemini API documentation
4. Open a GitHub issue

---

**You're ready to deploy Matrix-X! 🚀**
