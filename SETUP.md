# Sheriff of Nottingham - Setup Guide

This guide will walk you through setting up the game from scratch.

## Part 1: Supabase Setup (5 minutes)

### Step 1: Create Supabase Account
1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up with GitHub, Google, or email

### Step 2: Create New Project
1. Click "New Project"
2. Choose your organization (or create one)
3. Fill in project details:
   - **Name**: `sheriff-of-nottingham`
   - **Database Password**: Generate a strong password (save it!)
   - **Region**: Choose closest to you
   - **Pricing Plan**: Free tier is perfect
4. Click "Create new project"
5. Wait 2-3 minutes for setup to complete

### Step 3: Run Database Schema
1. In your Supabase dashboard, click **SQL Editor** in the left sidebar
2. Click "New query"
3. Open the `supabase-schema.sql` file from this project
4. Copy ALL the SQL code
5. Paste it into the Supabase SQL Editor
6. Click "Run" (or press Ctrl+Enter)
7. You should see "Success. No rows returned" - this is correct!

### Step 4: Get API Credentials
1. Click **Settings** (gear icon) in the left sidebar
2. Click **API** under Project Settings
3. You'll see two important values:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: A long string starting with `eyJ...`
4. Keep this page open - you'll need these values next

## Part 2: Configure the Application (2 minutes)

### Step 1: Update Supabase Credentials
1. Open the file `src/lib/supabase.js` in a text editor
2. Find these lines near the top:
   ```javascript
   const SUPABASE_URL = 'YOUR_SUPABASE_URL';
   const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';
   ```
3. Replace with your actual values from Supabase:
   ```javascript
   const SUPABASE_URL = 'https://xxxxx.supabase.co';
   const SUPABASE_ANON_KEY = 'eyJhbGc...your-actual-key';
   ```
4. Save the file

## Part 3: Run the Application (1 minute)

You have several options to run the app locally:

### Option A: Python (Easiest if you have Python)
```bash
# Navigate to the project folder
cd sheriff-of-nottingham

# Start server
python -m http.server 8000
```

Then open: `http://localhost:8000`

### Option B: VS Code Live Server
1. Install the "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

### Option C: Node.js http-server
```bash
# Install http-server globally (one time)
npm install -g http-server

# Navigate to project folder
cd sheriff-of-nottingham

# Start server
http-server -p 8000
```

Then open: `http://localhost:8000`

### Option D: Any Web Server
You can use any static file server. The app is just HTML/CSS/JS files.

## Part 4: Test the Game (5 minutes)

### Create Your First Game
1. Open `http://localhost:8000` in your browser
2. Enter your name (e.g., "Alice")
3. Select a character avatar
4. Click "Create New Game"
5. You'll see a **Room Code** (e.g., "ABC123")

### Join as Second Player
1. Open a **new incognito/private window** (or different browser)
2. Go to `http://localhost:8000`
3. Enter a different name (e.g., "Bob")
4. Select a different avatar
5. Enter the room code from step 5 above
6. Click "Join Game"

### Join as Third Player (Minimum to Start)
1. Open another incognito window
2. Repeat the join process with a third name

### Start the Game
1. In the first window (the host), you should see all 3 players
2. Click "Start Game"
3. The game should begin!

## Part 5: Generate Game Assets (Optional)

The game currently uses placeholder colored boxes for cards and avatars. To make it beautiful:

### Using the Nano Banana Pro Prompts
1. Open `implementation_plan.md`
2. Go to "Deliverable 1: Nano Banana Pro Asset Generation Prompts"
3. Copy each prompt one by one
4. Use your preferred AI image generator (Nano Banana Pro, DALL-E, Midjourney, etc.)
5. Save the generated images to:
   - Characters: `public/assets/characters/`
   - Cards: `public/assets/cards/`
   - UI Elements: `public/assets/ui/`

### File Naming Convention
Match the filenames in `src/lib/cardData.js`:
- `sly_fox.png`
- `honest_baker.png`
- `apple.png`
- `cheese.png`
- etc.

## Troubleshooting

### "Supabase client error"
- Double-check your URL and API key in `src/lib/supabase.js`
- Make sure you copied the **anon/public** key, not the service role key
- Ensure there are no extra spaces or quotes

### "Room not found"
- Room codes are case-sensitive
- Make sure the host's window is still open
- Try creating a new room

### Cards not appearing
- Check browser console (F12) for errors
- Verify the SQL schema ran successfully in Supabase
- Check that the `hands` table exists in Supabase

### Realtime not working
1. Go to Supabase Dashboard > Database > Replication
2. Ensure these tables are enabled:
   - `rooms`
   - `players`
   - `game_actions`
   - `market_deck`

### CORS errors
- Make sure you're accessing via `localhost`, not `file://`
- Use one of the server options above

## Next Steps

### Deploy to Production
See `README.md` for deployment instructions to:
- Vercel (recommended)
- Netlify
- Any static hosting service

### Customize the Game
- Edit card values in `src/lib/cardData.js`
- Modify scoring bonuses in `src/lib/scoringLogic.js`
- Adjust UI colors in `index.html` and component files
- Change game rules in `src/lib/gameLogic.js`

## Need Help?

Common issues and solutions:

1. **Database connection fails**: Verify Supabase credentials
2. **Players can't join**: Check room code and network
3. **Game won't start**: Need minimum 3 players
4. **Scoring seems wrong**: Check King/Queen bonus logic in scoring

---

**You're all set! Enjoy the game!** 🎲

If you encounter any issues not covered here, check the browser console (F12) for error messages.
