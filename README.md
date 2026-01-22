# Sheriff of Nottingham - Multiplayer Web Game

A high-fidelity, serverless multiplayer implementation of the board game "Sheriff of Nottingham" built with React, Supabase, and Tailwind CSS.

## 🎮 Features

- **Serverless Multiplayer**: Real-time synchronization using Supabase Realtime
- **Full Game Logic**: Complete implementation of Sheriff of Nottingham rules
- **Medieval Fantasy UI**: Beautiful, mobile-first design with Tailwind CSS
- **Bribery System**: Secure negotiation between Sheriff and Merchants
- **King/Queen Bonuses**: Automatic scoring with tie-breaking logic
- **3-6 Players**: Supports 3 to 6 players per game

## 🚀 Quick Start

### Prerequisites

1. **Supabase Account**: Create a free account at [supabase.com](https://supabase.com)
2. **Web Server**: Any static file server (Python, Live Server, etc.)

### Setup Instructions

#### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to finish setting up
3. Go to **SQL Editor** in your Supabase dashboard
4. Copy the contents of `supabase-schema.sql` and run it

#### 2. Configure Application

1. Go to **Settings > API** in your Supabase dashboard
2. Copy your **Project URL** and **anon/public key**
3. Open `src/lib/supabase.js`
4. Replace the placeholder values:

```javascript
const SUPABASE_URL = 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key-here';
```

#### 3. Run the Application

**Option A: Python Server**
```bash
cd sheriff-of-nottingham
python -m http.server 8000
```

**Option B: VS Code Live Server**
1. Install "Live Server" extension
2. Right-click `index.html`
3. Select "Open with Live Server"

**Option C: Node.js http-server**
```bash
npx http-server -p 8000
```

4. Open your browser to `http://localhost:8000`

## 📁 Project Structure

```
sheriff-of-nottingham/
├── index.html                 # Main HTML entry point
├── supabase-schema.sql        # Database schema
├── src/
│   ├── main.js               # Application entry
│   ├── App.js                # Main app component
│   ├── components/
│   │   ├── LobbyScreen.js    # Lobby/waiting room
│   │   ├── GameBoard.js      # Main game interface
│   │   ├── PlayerHand.js     # Player's card hand
│   │   ├── MerchantBag.js    # Bag loading interface
│   │   ├── SheriffInspection.js  # Sheriff decision UI
│   │   └── VictoryScreen.js  # End game results
│   ├── lib/
│   │   ├── supabase.js       # Supabase client & room management
│   │   ├── cardData.js       # Card definitions & deck
│   │   ├── gameLogic.js      # Core game rules
│   │   └── scoringLogic.js   # King/Queen bonus calculation
│   └── types/
│       └── game.types.js     # Type definitions
└── public/
    └── assets/               # Game assets (to be generated)
```

## 🎨 Generating Game Assets

The implementation plan includes **19 detailed Nano Banana Pro prompts** for generating all game assets. See `implementation_plan.md` for the complete list.

### Asset Categories:

1. **Character Avatars** (6 total)
   - 5 Merchant characters
   - 1 Sheriff character

2. **Card Assets** (12 total)
   - 4 Legal Goods (Apple, Cheese, Bread, Chicken)
   - 8 Contraband (Pepper, Mead, Silk, Crossbow, etc.)

3. **UI Elements** (8 total)
   - Burlap sack, gold coins, market stall, etc.

### Using the Prompts:

1. Open `implementation_plan.md`
2. Find the "Deliverable 1: Nano Banana Pro Asset Generation Prompts" section
3. Copy each prompt and use with your image generation tool
4. Save generated images to `public/assets/` in the appropriate subdirectories:
   - `public/assets/characters/`
   - `public/assets/cards/`
   - `public/assets/ui/`

## 🎲 How to Play

### Game Setup
1. **Create Room**: One player creates a game and shares the room code
2. **Join Room**: Other players join using the code
3. **Start Game**: Host starts when 3-6 players have joined

### Game Flow

1. **Market Phase**: Players receive cards
2. **Load Bag**: Active merchant selects 1-5 cards
3. **Declaration**: Merchant declares what they're carrying (must be a legal good type)
4. **Inspection**: Sheriff decides to inspect or let pass
   - Sheriff can accept bribes
   - Inspection reveals the truth
5. **Resolution**: Penalties paid, goods scored
6. **End Turn**: Sheriff role rotates

### Winning

- Game ends after each player has been Sheriff 2 times
- **Scoring**:
  - Gold coins
  - Value of legal goods in your market stall
  - **King Bonus**: Most of each good type
  - **Queen Bonus**: Second most of each good type
- Highest total score wins!

## 🔧 Technical Details

### Architecture

- **Frontend**: Vanilla React (via CDN) with Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Realtime)
- **State Management**: React hooks + Supabase subscriptions
- **Authentication**: Anonymous user IDs (localStorage)

### Key Features

- **Row Level Security**: Secure card visibility (players can't see others' hands)
- **Realtime Sync**: Instant updates using Supabase Realtime
- **Host Authority**: Host client performs phase transitions
- **Optimistic Updates**: Smooth UI with local state + DB sync

### Database Tables

- `rooms`: Game sessions
- `players`: Player data and scores
- `hands`: Private card hands (RLS protected)
- `game_actions`: Event log for bribery and actions
- `market_deck`: Shared deck state

## 📱 Deployment

### Vercel Deployment

1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Follow prompts
4. Set environment variables in Vercel dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

### Netlify Deployment

1. Drag and drop the `sheriff-of-nottingham` folder to Netlify
2. Configure build settings:
   - Build command: (leave empty)
   - Publish directory: `/`

## 🎯 Game Rules Reference

### Legal Goods
- **Apples**: 2 gold each (King: +20, Queen: +10)
- **Cheese**: 3 gold each (King: +15, Queen: +10)
- **Bread**: 3 gold each (King: +15, Queen: +10)
- **Chicken**: 4 gold each (King: +10, Queen: +5)

### Contraband
- **Pepper**: 6 gold
- **Mead**: 7 gold
- **Silk**: 8 gold
- **Crossbow**: 6 gold
- **Royal Robes**: 9 gold
- **Green Apples**: 5 gold
- **Blue Cheese**: 6 gold
- **Pumpernickel**: 6 gold

### Inspection Penalties
- **Honest Merchant**: Sheriff pays 2 gold per card to merchant
- **Lying Merchant**: Merchant pays card values to sheriff, contraband confiscated

## 🐛 Troubleshooting

### "Room not found" error
- Check that the room code is correct (case-sensitive)
- Ensure the room hasn't been deleted

### Cards not showing
- Verify Supabase credentials in `src/lib/supabase.js`
- Check browser console for errors
- Ensure database schema was run successfully

### Realtime not working
- Check that realtime is enabled in Supabase dashboard
- Verify RLS policies are set correctly
- Check browser console for connection errors

## 📝 License

This is a fan-made implementation for educational purposes. Sheriff of Nottingham is a trademark of Arcane Wonders.

## 🙏 Credits

- **Game Design**: Sérgio Halaban, André Zatz, Bryan Pope
- **Implementation**: Built with React, Supabase, and Tailwind CSS
- **Assets**: To be generated using Nano Banana Pro (see implementation plan)

---

**Enjoy the game! May your bluffs be convincing and your inspections be wise!** 🎲👑
