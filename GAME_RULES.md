# Sheriff of Nottingham - Quick Reference

## 🎯 Game Objective
Score the most points by smuggling contraband past the Sheriff while avoiding inspection penalties.

## 👥 Players
3-6 players | Ages 13+ | 60 minutes

## 💰 Starting Resources
- **50 Gold** per player
- **6 Cards** dealt from shuffled deck

## 🎲 Game Flow

### Each Round:
1. **Sheriff Appointed** - Rotates clockwise each round
2. **Merchants Load Bags** - Select 1-5 cards
3. **Merchants Declare** - State quantity and ONE legal good type
4. **Sheriff Inspects** - Decide to inspect or let pass
5. **Resolution** - Penalties paid, goods scored
6. **Next Round** - Sheriff rotates

### Game Ends:
After each player has been Sheriff **2 times** (or 3 times for 3 players)

## 📦 Legal Goods (Green Border)

| Good    | Value | King Bonus | Queen Bonus |
|---------|-------|------------|-------------|
| 🍎 Apple   | 2 gold | +20 | +10 |
| 🧀 Cheese  | 3 gold | +15 | +10 |
| 🍞 Bread   | 3 gold | +15 | +10 |
| 🍗 Chicken | 4 gold | +10 | +5  |

## 🚫 Contraband (Red Border)

| Item | Value |
|------|-------|
| 🌶️ Pepper | 6 gold |
| 🍺 Mead | 7 gold |
| 🧵 Silk | 8 gold |
| 🏹 Crossbow | 6 gold |
| 👑 Royal Robes | 9 gold |
| 🍏 Green Apples | 5 gold |
| 🧀 Blue Cheese | 6 gold |
| 🍞 Pumpernickel | 6 gold |

## 🎭 Merchant Rules

### Loading Your Bag
- Select **1-5 cards** from your hand
- Can include ANY cards (legal or contraband)

### Declaration
- Must declare **ONE legal good type** (Apple, Cheese, Bread, or Chicken)
- Must declare **exact quantity** (1-5)
- **You can LIE!** Actual contents can be different

### Bribery
- Offer gold to the Sheriff to avoid inspection
- Sheriff can accept or refuse
- Negotiation is part of the game!

## ⚖️ Sheriff Rules

### Your Options
1. **Inspect** - Reveal the bag contents
2. **Let Pass** - Allow merchant to score all cards
3. **Accept Bribe** - Take gold and let them pass

### Inspection Results

**If Merchant Was HONEST:**
- Declaration matches actual contents exactly
- **Sheriff Penalty**: Pay merchant **2 gold per card**
- Merchant scores all cards

**If Merchant LIED:**
- Any mismatch or contraband found
- **Merchant Penalty**: Pay Sheriff the **value of illegal cards**
- Illegal cards are confiscated
- Merchant keeps matching legal goods

### Strategy Tips
- Inspect suspicious declarations
- Consider bribes carefully
- Watch for patterns in player behavior

## 🏆 Scoring

### Base Score
```
Your Gold + Value of All Legal Goods in Your Stall
```

### King & Queen Bonuses
- **King**: Player with MOST of each legal good type
- **Queen**: Player with SECOND MOST of each legal good type

### Tie-Breaking
- **King Tie**: Split (King + Queen) bonus equally
- **Queen Tie**: Split Queen bonus equally
- **Final Tie**: Gold → Legal Goods → Contraband

### Example Scoring
```
Player: Alice
Gold: 60
Apples: 8 (8 × 2 = 16 gold value)
Cheese: 5 (5 × 3 = 15 gold value)
Bread: 3 (3 × 3 = 9 gold value)
Chicken: 2 (2 × 4 = 8 gold value)

Base Score: 60 + 16 + 15 + 9 + 8 = 108

Bonuses:
- Apple King: +20
- Cheese Queen: +10

FINAL SCORE: 138 points
```

## 💡 Strategy Tips

### For Merchants
- **Start Honest**: Build trust early
- **Mix It Up**: Alternate honest and dishonest declarations
- **Small Lies**: 1 contraband in 4 legal goods is safer
- **Save Bribes**: Use when you have valuable contraband
- **Watch the Sheriff**: Learn their inspection patterns

### For Sheriffs
- **Inspect Suspicion**: Unusual declarations or nervous players
- **Accept Some Bribes**: You need gold too!
- **Don't Inspect Everything**: Penalties for wrong inspections hurt
- **Track Players**: Remember who lies frequently
- **Consider Timing**: Late game inspections matter more

### Advanced Tactics
- **Reverse Psychology**: Declare honestly when carrying contraband
- **Bribe Bluffing**: Offer bribes when you're actually honest
- **King/Queen Race**: Focus on one good type for bonuses
- **Sheriff Targeting**: Inspect players ahead in points

## 🎮 Game Phases (Technical)

1. **LOBBY** - Waiting for players
2. **MARKET** - Card distribution
3. **LOAD_BAG** - Merchant selects cards
4. **DECLARATION** - Merchant declares goods
5. **INSPECTION** - Sheriff decides
6. **REVEAL** - Results shown
7. **END_TURN** - Sheriff rotates
8. **GAME_OVER** - Final scoring

## ⚠️ Important Rules

### Declaration Rules
- ✅ Can declare: "3 Apples"
- ✅ Can declare: "1 Chicken"
- ❌ Cannot declare: "2 Apples and 1 Cheese" (only ONE type)
- ❌ Cannot declare: "Contraband" (must be legal good)

### Bag Rules
- Minimum: 1 card
- Maximum: 5 cards
- Can be all contraband (but must declare legal goods!)

### Inspection Rules
- Sheriff sees declaration but NOT actual cards
- Once inspected, results are final
- If let pass, cards are never revealed

### Bribery Rules
- Merchants can offer gold
- Sheriff can accept or refuse
- If accepted, merchant automatically passes
- Bribe gold is transferred immediately

## 🎪 Example Round

**Setup:**
- Sheriff: Bob
- Merchant: Alice
- Alice's Hand: [Apple, Apple, Cheese, Wine (contraband), Crossbow (contraband)]

**Alice's Turn:**
1. Selects: [Chicken, Wine] for bag
2. Declares: "I have 2 Chickens"
3. Offers bribe: "5 gold to let me pass"

**Bob's Decision:**
- Option A: Accept bribe → Alice scores both cards, Bob gets 5 gold
- Option B: Refuse and inspect → Wine found, Alice pays 7 gold penalty
- Option C: Let pass without bribe → Alice scores both cards

**Bob Inspects:**
- Card 1: Chicken ✅ (matches)
- Card 2: Wine ❌ (contraband!)
- **Result**: Alice pays 7 gold to Bob, Wine confiscated, keeps Chicken

## 📱 Digital Version Features

### Automatic Calculations
- ✅ Penalty calculations
- ✅ Gold transfers
- ✅ King/Queen bonuses
- ✅ Final scoring

### Real-Time Updates
- ✅ See other players join
- ✅ Watch gold totals change
- ✅ Instant phase transitions
- ✅ Live leaderboard

### Quality of Life
- ✅ No manual card counting
- ✅ No math errors
- ✅ Clear turn indicators
- ✅ Automatic sheriff rotation

---

## 🎯 Quick Start Checklist

- [ ] Create Supabase project
- [ ] Run database schema
- [ ] Update Supabase credentials
- [ ] Start local server
- [ ] Create game room
- [ ] Share room code with friends
- [ ] Wait for 3+ players
- [ ] Start game and play!

**Have fun and may the best smuggler win!** 🎲👑
