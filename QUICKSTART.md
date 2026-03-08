# Matrix-X Quick Start Guide

## 🚀 Get Running in 5 Minutes

### Step 1: Create Next.js App (if you haven't already)
```bash
npx create-next-app@latest matrix-x --js --tailwind --app --src-dir=false --import-alias="@/*"
cd matrix-x
```

### Step 2: Replace with Matrix-X Files
1. Extract the `matrix-x` folder you received
2. Copy ALL files into your `matrix-x` directory, replacing existing files
3. Keep the existing `node_modules` if you already ran `npm install`

### Step 3: Install Dependencies
```bash
npm install
```

### Step 4: Set Up MongoDB Atlas
1. Go to https://www.mongodb.com/cloud/atlas/register
2. Create a free account
3. Create a cluster (M0 Free tier)
4. Go to "Database Access" → Create user with password
5. Go to "Network Access" → Add IP Address → Allow from Anywhere (0.0.0.0/0)
6. Go to "Database" → Connect → "Connect your application"
7. Copy the connection string

### Step 5: Get Gemini API Key
1. Go to https://makersuite.google.com/app/apikey
2. Click "Create API Key"
3. Copy the key

### Step 6: Create .env.local
Create a file named `.env.local` in the root directory with:

```env
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/matrix-x?retryWrites=true&w=majority
GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Replace:**
- `YOUR_USERNAME` with your MongoDB user
- `YOUR_PASSWORD` with your MongoDB password
- `cluster0.xxxxx` with your actual cluster URL
- `your_gemini_api_key_here` with your Gemini API key

### Step 7: Seed the Database
```bash
npm run seed
```

You should see:
```
✅ Connected to MongoDB
✅ Created student: Alex Chen
✅ Created 20 telemetry logs
🎉 Seed completed successfully!
```

### Step 8: Run the App
```bash
npm run dev
```

Open http://localhost:3000 in your browser!

## ✅ Testing the App

1. **Dashboard loads** - You should see the Matrix-X interface
2. **Skill Profile** - Left sidebar shows skill radar chart
3. **Chat Interface** - Center panel with Nova AI
4. **Lab Simulator** - Right panel with lab buttons

### Try These Actions:

1. **Simulate a Lab:**
   - Click any lab button in the right panel
   - Watch skills update in real-time

2. **Ask Nova Questions:**
   - "Show me my skill profile"
   - "How is my grit score?"
   - "What are my error patterns in physics labs?"

3. **View Skill History:**
   - Click on any skill in the left panel
   - See the progress chart

## 🐛 Troubleshooting

### "Failed to connect to MongoDB"
- Check your `.env.local` file exists
- Verify MongoDB connection string is correct
- Ensure IP is whitelisted (0.0.0.0/0)
- Check username and password

### "Gemini API Error"
- Verify API key is correct
- Check you have quota remaining
- Ensure `.env.local` has `GEMINI_API_KEY`

### "No skill profile data"
- Run `npm run seed` again
- Check MongoDB Atlas to see if data was created
- Verify database name is `matrix-x`

### Build Errors
```bash
# Delete and reinstall
rm -rf node_modules .next
npm install
npm run dev
```

## 📦 Project Structure

```
matrix-x/
├── app/
│   ├── api/              # Backend API routes
│   ├── dashboard/        # Main dashboard page
│   ├── globals.css       # Styles
│   └── layout.js         # Root layout
├── components/
│   ├── chat/            # Chat interface
│   ├── charts/          # Visualizations
│   └── ui/              # UI components
├── lib/                 # Utilities
├── models/              # MongoDB schemas
├── scripts/
│   └── seed.js          # Database seeder
├── .env.local           # Environment variables (you create this)
└── package.json         # Dependencies
```

## 🚀 Deploy to Vercel

1. Push to GitHub:
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

2. Go to https://vercel.com/new
3. Import your repository
4. Add environment variables:
   - `MONGODB_URI`
   - `GEMINI_API_KEY`
   - `NEXT_PUBLIC_APP_URL`
5. Deploy!

## 📚 Documentation

- `README.md` - Full project documentation
- `DEPLOYMENT.md` - Detailed deployment guide
- `ARCHITECTURE.md` - System architecture details

## 🎯 Key Features

✅ Natural Language Database Queries (Text-to-MQL)
✅ Real-time Skill Tracking
✅ AI-Powered Insights
✅ Interactive Visualizations
✅ Virtual Lab Simulator
✅ MongoDB Atlas Integration
✅ Google Gemini AI Integration

## 💡 Example Queries for Nova

- "How has my grit improved over time?"
- "Show me my physics lab performance"
- "What are my weakest skills?"
- "How do I compare in chemistry?"
- "What labs did I struggle with?"

## 🆘 Need Help?

1. Check README.md for detailed docs
2. Review DEPLOYMENT.md for deployment issues
3. Check ARCHITECTURE.md for technical details
4. Verify all environment variables are set
5. Run `npm run seed` to reset database

---

**You're all set! Start asking Nova questions and simulate labs to see Matrix-X in action! 🎉**
