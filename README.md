<![CDATA[<div align="center">

# 🎴 UNO — 2-Player Browser Game

<img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
<img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
<img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
<img src="https://img.shields.io/badge/Game-UNO-ff4e50?style=for-the-badge" alt="UNO Game" />

> **A fully interactive, browser-based UNO card game with AI assistance, smart opponent AI, confetti celebrations, and a stunning gradient UI — all in vanilla HTML/CSS/JS. No frameworks. No build step. Just open and play.**

[🎮 Play Now](#-quick-start) · [📖 How It Works](#-architecture-overview) · [🤖 AI Features](#-ai-system--smart-gameplay) · [🗺️ Code Map](#-file-structure--code-map)

---

</div>

## 📸 Preview

| Game Board | AI Sidebar | Win Celebration |
|:---:|:---:|:---:|
| 🃏 Gradient cards with hover lift | 🤖 Smart move suggestions | 🎉 Confetti particle explosion |

---

## ⚡ Quick Start

```bash
# Clone the repository
git clone https://github.com/MaazSohail11/Uno-Game.git

# Open the game — no install, no build needed!
# Option 1: Simply double-click the file
open uno/index.html

# Option 2: Use VS Code Live Server
# Right-click index.html → "Open with Live Server"

# Option 3: Python quick server
cd uno && python -m http.server 8080
# Then visit http://localhost:8080
```

> [!TIP]
> **Zero dependencies.** This game runs entirely in the browser — no `npm install`, no bundler, no server required. Just open `index.html` and play!

---

## 🏛️ Architecture Overview

The entire game is a **single-page application** built with three files that handle structure, presentation, and logic respectively:

```mermaid
graph TB
    subgraph "🖥️ Browser Runtime"
        HTML["📄 index.html<br/><i>Structure & Layout</i>"]
        CSS["🎨 style.css<br/><i>Visual Design</i>"]
        JS["⚙️ uno.js<br/><i>Game Engine</i>"]
        CDN["🎉 canvas-confetti<br/><i>CDN Library</i>"]
    end

    HTML -->|"links"| CSS
    HTML -->|"loads"| JS
    HTML -->|"loads"| CDN
    JS -->|"manipulates"| HTML
    JS -->|"triggers"| CDN

    style HTML fill:#E34F26,color:#fff,stroke:#c43e1a
    style CSS fill:#1572B6,color:#fff,stroke:#0d5a94
    style JS fill:#F7DF1E,color:#000,stroke:#c9b617
    style CDN fill:#9b59b6,color:#fff,stroke:#7d3c98
```

---

## 🔄 Complete Game Flow

This diagram shows exactly what happens from the moment you open the page to winning the game:

```mermaid
flowchart TD
    START([🌐 Page Load]) --> INIT["DOMContentLoaded fires"]
    INIT --> SETUP["startGame()<br/>• Create 108-card deck<br/>• Fisher-Yates shuffle<br/>• Deal 7 cards each<br/>• Place first non-wild card"]
    SETUP --> HANDLERS["Setup Handlers<br/>• Modal events<br/>• Button clicks<br/>• AI toggles"]
    HANDLERS --> RENDER["render()<br/>• Draw both hands<br/>• Show discard pile<br/>• Show draw deck<br/>• Update turn indicator"]
    RENDER --> TURN{{"🎯 Whose Turn?"}}

    TURN -->|"Player 1<br/>(Human)"| P1_CHOICE{"Player Action?"}
    TURN -->|"Player 2<br/>(Human or AI)"| P2_CHECK{"AI Opponent<br/>Enabled?"}

    P2_CHECK -->|"Yes"| AI_MOVE["makeAIMove()<br/>• Evaluate all cards<br/>• Pick highest score<br/>• Auto-play or draw"]
    P2_CHECK -->|"No"| P1_CHOICE

    P1_CHOICE -->|"Click Card"| SELECT["Select card<br/>↕ Toggle selection"]
    P1_CHOICE -->|"Draw Button"| DRAW["drawCard()<br/>• Pop from deck<br/>• Add to hand<br/>• Reshuffle if empty"]
    P1_CHOICE -->|"Sort Button"| SORT["sortHand()<br/>• Organize by color/value"]

    SELECT --> PLAY_BTN["Click 'Play Selected'"]
    PLAY_BTN --> VALIDATE{"canPlay()?<br/>• Color match?<br/>• Value match?<br/>• Wild card?"}

    VALIDATE -->|"❌ Invalid"| P1_CHOICE
    VALIDATE -->|"✅ Valid"| PLAY["playCard()<br/>• Remove from hand<br/>• Add to discard"]

    PLAY --> SPECIAL{"Special Card?"}
    SPECIAL -->|"Skip ⊘"| SKIP["Skip next player's turn"]
    SPECIAL -->|"Reverse ↻"| REVERSE["Flip direction<br/>+ skip (2P mode)"]
    SPECIAL -->|"Draw Two +2"| DRAW2["Next player<br/>draws 2 cards + skip"]
    SPECIAL -->|"Wild 🌈"| WILD["Auto-pick best color<br/>from hand distribution"]
    SPECIAL -->|"Wild +4"| WILD4["Auto-pick color<br/>+ next draws 4 + skip"]
    SPECIAL -->|"Number"| NEXT["nextTurn()"]

    SKIP --> WIN_CHECK
    REVERSE --> WIN_CHECK
    DRAW2 --> WIN_CHECK
    WILD --> WIN_CHECK
    WILD4 --> WIN_CHECK
    NEXT --> WIN_CHECK
    AI_MOVE --> WIN_CHECK
    DRAW --> RENDER

    WIN_CHECK{"🏆 Hand Empty?"}
    WIN_CHECK -->|"No"| RENDER
    WIN_CHECK -->|"Yes!"| CELEBRATE["🎉 celebrateWinner()<br/>• Multi-burst confetti<br/>• 3-second animation<br/>• Final explosion"]

    style START fill:#2ecc71,color:#fff
    style CELEBRATE fill:#e74c3c,color:#fff
    style VALIDATE fill:#f39c12,color:#fff
    style TURN fill:#3498db,color:#fff
    style AI_MOVE fill:#9b59b6,color:#fff
```

---

## 🃏 Card System & Deck Composition

The game uses a standard **108-card UNO deck**:

```mermaid
pie title "UNO Deck Composition (108 Cards)"
    "Number Cards (0)" : 4
    "Number Cards (1-9) ×2" : 72
    "Skip ×2 per color" : 8
    "Reverse ×2 per color" : 8
    "Draw Two ×2 per color" : 8
    "Wild" : 4
    "Wild Draw Four" : 4
```

### Card Data Structure

Every card in the game is a simple JavaScript object:

```javascript
{
  color: 'red' | 'green' | 'blue' | 'yellow' | 'wild',
  value: '0'-'9' | 'skip' | 'reverse' | 'draw2' | 'wild' | 'wild4',
  type:  'number' | 'skip' | 'reverse' | 'draw2' | 'wild' | 'wild4'
}
```

### Playability Rules

A card can be played if **any** of these conditions are true:

| Condition | Example |
|:---|:---|
| **Color Match** | Red 5 → Red 8 ✅ |
| **Value Match** | Blue 3 → Green 3 ✅ |
| **Type Match** | Red Skip → Blue Skip ✅ |
| **Wild Card** | Wild → anything ✅ |
| **Wild Draw 4** | Wild +4 → anything ✅ |

---

## 🤖 AI System — Smart Gameplay

The game features **two independent AI modes** that can run simultaneously:

```mermaid
graph LR
    subgraph "🤖 AI System"
        direction TB
        ASSISTANT["🧠 AI Assistant<br/><i>Suggests best moves</i>"]
        OPPONENT["🎮 AI Opponent<br/><i>Auto-plays as Player 2</i>"]
    end

    subgraph "📊 Evaluation Engine"
        EVAL["evaluateCard()"]
        BASE["Base Score: +10"]
        NUM["Number Value: +0 to +9"]
        SKIP_S["Skip/Reverse: +15"]
        DRAW_S["Draw Two: +20"]
        WILD_S["Wild: +25"]
        WILD4_S["Wild +4: +30"]
        COLOR_B["Color Match: +5"]
        PENALTY["Has other matches: -10<br/><i>(penalizes wasting wilds)</i>"]
    end

    ASSISTANT -->|"analyzes hand"| EVAL
    OPPONENT -->|"picks best card"| EVAL
    EVAL --> BASE & NUM & SKIP_S & DRAW_S & WILD_S & WILD4_S & COLOR_B & PENALTY

    style ASSISTANT fill:#3498db,color:#fff
    style OPPONENT fill:#e74c3c,color:#fff
    style EVAL fill:#2ecc71,color:#fff
```

### AI Scoring Breakdown

| Factor | Points | Rationale |
|:---|:---:|:---|
| Base play value | +10 | Always good to reduce hand size |
| Number card value | +0 to +9 | Higher numbers = more points denied |
| Skip / Reverse | +15 | Denies opponent a turn |
| Draw Two | +20 | Forces +2 cards on opponent |
| Wild | +25 | Flexibility to change color |
| Wild Draw Four | +30 | Maximum disruption |
| Color match bonus | +5 | Maintains color advantage |
| Wild penalty (if alternatives exist) | −10 | Save wilds for when truly needed |

### Wild Card Color Selection

When playing a Wild or Wild +4, the AI automatically selects the **optimal color** by counting remaining cards in hand by color and choosing the most frequent one.

---

## 🗺️ File Structure & Code Map

```
uno/
├── 📄 index.html          ← Entry point, game layout, modal
│   ├── Header             (title + "How to Play" button)
│   ├── Game Board          
│   │   ├── Player 2 Hand  (top of screen)
│   │   ├── Center Board   (discard pile, draw deck, buttons)
│   │   └── Player 1 Hand  (bottom of screen)
│   ├── AI Sidebar         (assistant + opponent toggles)
│   └── How-to-Play Modal  (rules overlay)
│
├── 🎨 style.css           ← All visual styling
│   ├── Body               (gradient background)
│   ├── Card Styles        (color gradients, hover effects, selection glow)
│   ├── Game Layout        (flexbox board, center pile)
│   ├── AI Panel           (dark sidebar, sticky positioning)
│   ├── Modal              (overlay + content box)
│   └── Responsive         (mobile breakpoints @700px, @1200px)
│
├── ⚙️ uno.js              ← Complete game engine (719 lines)
│   ├── Data Layer         (deck, discardPile, players[], state vars)
│   ├── Deck Management    (createDeck, shuffleDeck, dealCards)
│   ├── Game Logic         (canPlay, playCard, drawCard, handleSpecial)
│   ├── Turn Management    (nextTurn, checkWin, direction)
│   ├── UI Rendering       (render, renderHand, renderDiscard, renderDrawDeck)
│   ├── Event Handlers     (onCardClick, onDrawClick, onPlayClick, onSortClick)
│   ├── AI Engine          (evaluateCard, suggestNextMove, makeAIMove)
│   ├── Celebrations       (celebrateWinner with canvas-confetti)
│   └── Initialization     (DOMContentLoaded bootstrap)
│
├── 📝 README.md           ← You are here
└── 🚫 .gitignore          ← Git ignore rules
```

---

## 🧬 Module Dependency Map

How every function connects to every other function inside `uno.js`:

```mermaid
graph TD
    subgraph "🚀 Initialization"
        DOMLoad["DOMContentLoaded"]
        startGame["startGame()"]
        setupModal["setupModalHandlers()"]
        setupBtn["setupButtonHandlers()"]
        setupAI["setupAIHandlers()"]
    end

    subgraph "🃏 Deck Management"
        createDeck["createDeck()"]
        shuffleDeck["shuffleDeck()"]
        dealCards["dealCards()"]
    end

    subgraph "🎯 Core Game Logic"
        canPlay["canPlay()"]
        playCard["playCard()"]
        drawCard["drawCard()"]
        handleSpecial["handleSpecial()"]
        nextTurn["nextTurn()"]
        checkWin["checkWin()"]
    end

    subgraph "🖥️ UI Rendering"
        render["render()"]
        renderHand["renderHand()"]
        renderDiscard["renderDiscard()"]
        renderDraw["renderDrawDeck()"]
        renderTurn["renderTurnIndicator()"]
        getCardDisplay["getCardDisplay()"]
    end

    subgraph "👆 Event Handlers"
        onCardClick["onCardClick()"]
        onDrawClick["onDrawClick()"]
        onPlayClick["onPlayClick()"]
        onSortClick["onSortClick()"]
    end

    subgraph "🤖 AI Engine"
        evaluateCard["evaluateCard()"]
        suggestMove["suggestNextMove()"]
        makeAIMove["makeAIMove()"]
        updateAI["updateAISuggestion()"]
    end

    subgraph "🎉 Effects"
        celebrate["celebrateWinner()"]
    end

    DOMLoad --> startGame & setupModal & setupBtn & setupAI & render

    startGame --> createDeck --> shuffleDeck
    startGame --> dealCards
    startGame --> render

    onCardClick --> render
    onDrawClick --> drawCard --> render
    onPlayClick --> playCard
    onSortClick --> render

    playCard --> canPlay
    playCard --> handleSpecial
    playCard --> nextTurn
    playCard --> celebrate
    playCard --> render

    handleSpecial --> nextTurn
    handleSpecial --> drawCard

    nextTurn --> makeAIMove
    nextTurn --> suggestMove
    nextTurn --> updateAI

    render --> renderHand & renderDiscard & renderDraw & renderTurn
    renderHand --> getCardDisplay
    renderDiscard --> getCardDisplay

    suggestMove --> canPlay & evaluateCard & updateAI
    makeAIMove --> canPlay & evaluateCard & drawCard & playCard & updateAI

    style DOMLoad fill:#2ecc71,color:#fff
    style render fill:#3498db,color:#fff
    style playCard fill:#e74c3c,color:#fff
    style makeAIMove fill:#9b59b6,color:#fff
    style celebrate fill:#f1c40f,color:#000
```

---

## 🎨 Visual Design System

### Color Palette

| Element | Gradient | Preview |
|:---|:---|:---:|
| **Background** | `#f7b733` → `#fc4a1a` | 🟠🔴 |
| **Red Cards** | `#ff4e50` → `#f9d423` | 🔴🟡 |
| **Green Cards** | `#56ab2f` → `#a8e063` | 🟢🟩 |
| **Blue Cards** | `#36d1c4` → `#1e5799` | 🔵💙 |
| **Yellow Cards** | `#f9d423` → `#ff4e50` | 🟡🔴 |
| **Wild Cards** | `#222` → `#fff` | ⚫⚪ |
| **Header / Buttons** | Solid `#222` | ⬛ |
| **AI Panel** | `rgba(0,0,0,0.8)` | 🌑 |

### Interactive Effects

| Effect | Trigger | CSS Property |
|:---|:---|:---|
| **Card Lift** | Hover | `transform: translateY(-10px)` |
| **Card Glow** | Selected | `transform: scale(1.1)` + `box-shadow` |
| **Button Highlight** | Hover | `background: #fc4a1a` |
| **Confetti Burst** | Win | `canvas-confetti` library |
| **Smooth Transitions** | All interactions | `transition: all 0.2s ease` |

### Responsive Breakpoints

| Screen Width | Adaptation |
|:---|:---|
| **> 1200px** | Side-by-side game board + AI panel |
| **700–1200px** | Stacked layout, full-width AI panel |
| **< 700px** | Smaller cards (50×80px), compact UI |

---

## 🔧 State Management

All game state is managed through **module-level variables** in `uno.js`:

```mermaid
stateDiagram-v2
    [*] --> Initializing: Page Load

    Initializing --> Player1Turn: startGame()

    Player1Turn --> CardSelected: Click card
    CardSelected --> Player1Turn: Click same card (deselect)
    CardSelected --> ValidatingPlay: Click "Play Selected"

    ValidatingPlay --> Player1Turn: Invalid card
    ValidatingPlay --> ProcessingCard: Valid card

    ProcessingCard --> HandlingSpecial: Special card
    ProcessingCard --> CheckingWin: Number card

    HandlingSpecial --> CheckingWin: Effects applied

    Player1Turn --> Drawing: Click "Draw"
    Drawing --> Player1Turn: Card added to hand

    CheckingWin --> GameOver: Hand empty 🎉
    CheckingWin --> Player2Turn: Cards remain

    Player2Turn --> AIPlaying: AI Opponent ON
    Player2Turn --> Player1Turn: Human plays (same flow)

    AIPlaying --> CheckingWin: AI plays/draws

    GameOver --> [*]: celebrateWinner()
```

### State Variables

| Variable | Type | Purpose |
|:---|:---|:---|
| `deck` | `Card[]` | Draw pile (shuffled) |
| `discardPile` | `Card[]` | Played cards (top = current) |
| `players` | `[Card[], Card[]]` | Both players' hands |
| `currentPlayer` | `0 \| 1` | Active player index |
| `direction` | `1 \| -1` | Play direction (reverse cards) |
| `selectedCardIndex` | `number \| null` | Currently selected card |
| `gameOver` | `boolean` | Game end flag |
| `aiAssistantEnabled` | `boolean` | AI suggestion mode |
| `aiOpponentEnabled` | `boolean` | Auto-play mode |
| `aiAssistantPlayer` | `0 \| 1 \| null` | Which player AI helps |

---

## 🎮 How to Play

<table>
<tr>
<td width="60">1️⃣</td>
<td><b>Each player starts with 7 cards.</b> The remaining cards form the draw deck.</td>
</tr>
<tr>
<td>2️⃣</td>
<td><b>Match the top card</b> by color, number, or type — or play a Wild card.</td>
</tr>
<tr>
<td>3️⃣</td>
<td><b>Can't play?</b> Draw a card. If it's playable, you may play it right away.</td>
</tr>
<tr>
<td>4️⃣</td>
<td><b>Special cards</b> — Skip ⊘, Reverse ↻, Draw Two +2, Wild 🌈, Wild +4 💣</td>
</tr>
<tr>
<td>5️⃣</td>
<td><b>First player to empty their hand wins!</b> 🎉🎊</td>
</tr>
</table>

### Controls

| Action | How |
|:---|:---|
| **Select a card** | Click any card in your hand |
| **Play selected card** | Click the **"Play Selected"** button |
| **Draw a card** | Click the **"Draw"** button or the draw deck |
| **Sort your hand** | Click the **"Sort Hand"** button |
| **Toggle AI Assistant** | Check **"AI Assistant"** in the sidebar |
| **Toggle AI Opponent** | Check **"AI Opponent"** in the sidebar |

---

## 🧪 Technical Highlights

| Feature | Implementation |
|:---|:---|
| **Deck Shuffle** | Fisher-Yates algorithm — O(n) unbiased shuffle |
| **Deck Recycling** | When draw pile is empty, discard pile (minus top) is reshuffled |
| **Wild Color AI** | Counts remaining hand colors, picks the most frequent |
| **AI Move Delay** | `setTimeout()` chains create natural "thinking" pauses |
| **Confetti System** | Multi-origin particle bursts using `canvas-confetti` CDN |
| **Card Rendering** | Dynamic DOM creation with gradient CSS classes |
| **No Frameworks** | Pure vanilla JS — zero dependencies (except confetti CDN) |

---

## 📁 External Dependencies

| Dependency | Version | Purpose | Loading |
|:---|:---|:---|:---|
| [canvas-confetti](https://github.com/catdad/canvas-confetti) | 1.6.0 | Win celebration particle effects | CDN `<script>` tag |

> That's it. **One external library** for visual flair. Everything else is hand-written.

---

## 🚀 Future Enhancements

- [ ] 🎵 Sound effects for card plays, draws, and wins
- [ ] 🌐 Online multiplayer via WebSocket
- [ ] 📱 Mobile touch gestures (swipe to play)
- [ ] 🏆 Score tracking across rounds
- [ ] 🎨 Custom card themes and backgrounds
- [ ] 💬 In-game chat for multiplayer
- [ ] 📊 Game statistics and analytics
- [ ] 🔊 "UNO!" call button when down to one card

---

## 👨‍💻 Author

**Maaz Sohail**

---

<div align="center">

Made with ❤️ and vanilla JavaScript

⭐ **Star this repo if you enjoyed the game!** ⭐

</div>
]]>
