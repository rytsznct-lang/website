# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Interactive birthday cheesecake experience with 19 clickable slices, each revealing a personal message. Features a blow-out-candles minigame, confetti celebration, and secret message easter egg. Currently themed with red velvet cake and gold accents; planned redesign to beige/yellow cheesecake with keshi "Soft Spot" vibes per AGENTS.md.

## Development Commands

This is a static HTML/CSS/JS project. No build step or package manager.

```bash
# Serve locally (Python)
python3 -m http.server 8000

# Serve locally (Node)
npx serve .

# Open in browser
open index.html
```

## Architecture

### Core Files

- **index.html** - Semantic structure, Spotify embed, popup modals
- **styles.css** - Pixel-art aesthetic with responsive breakpoints
- **script.js** - Canvas-based cheesecake, game state, interactions

### Key State (script.js)

```javascript
const NUM_SLICES = 19;
const MESSAGES = [...] // 19 personalized messages
const SECRET_MESSAGE = "..." // Easter egg content

// State variables
slices[]           // Array of Slice objects with state ('whole'|'cut'|'revealed')
revealedCount      // Number of slices revealed (0-19)
allRevealed        // True when all 19 slices revealed
dragging           // Currently dragged slice index or null
secretTyped        // Buffer for easter egg keystrokes
blowoutActive      // Candle minigame state
```

### Canvas Rendering System

The cheesecake is drawn on a 700x700 canvas with manual coordinate calculations:

```javascript
// Slice geometry
SLICE_ANGLE = (2 * Math.PI) / NUM_SLICES
RADIUS = 210
CRUST_WIDTH = 18
TOPPING_RADIUS = 100
PULL_DISTANCE = 130

// Three visual layers per slice: crust (outer), body (middle), topping (inner)
// Gold outlines separate layers
```

### Interaction Flow

1. **Landing** → Click START → Hide landing, show game
2. **Slice Click (whole)** → State 'cut', slight pull animation
3. **Drag** → Pull slice along its angle toward user
4. **Slice Click (cut + pulled far enough)** → Reveal message popup
5. **All 19 revealed** → Trigger blowout minigame after 800ms
6. **Candle minigame** → Click 19 candles to extinguish
7. **All candles blown** → Confetti + redirect to digibouquet

### Secret Easter Egg

- Trigger: Type "birthday" after all slices revealed
- Hint appears when typing "birth" (faint text at bottom)
- Shows modal with SECRET_MESSAGE content

## Styling Notes

- Uses Google Fonts: "Press Start 2P" for retro pixel aesthetic
- CSS custom properties not currently used; colors defined in JS COL object
- Mobile breakpoints at 600px and 400px
- `user-select: none` prevents text selection during dragging

## Spotify Integration

Auto-play embed in footer (muted by default per browser policy). Hidden on landing screen via `body.on-landing` class.

## Common Modifications

**Change messages:** Edit `MESSAGES` array in script.js lines 4-24

**Change colors:** Modify `COL` object in script.js lines 46-59

**Add more slices:** Update `NUM_SLICES` and add corresponding messages

**Change redirect URL:** Edit `window.location.href` in finishBlowout() line 354

## Technical Constraints

- Canvas requires exact pixel calculations; responsive scaling handled via CSS
- Touch events prevent default to avoid scrolling while dragging
- Animation loop runs at 60fps via requestAnimationFrame
- Secret message uses keydown listener with 8-character rolling buffer
