# AGENTS.md

**Project:** Happy 19th Birthday - Interactive Cheesecake Experience
**Theme:** Beige/Yellow Cheesecake with Keshi "Soft Spot" Vibes
**Target:** 19-year-old male

---

## Project Overview

An interactive, emotionally resonant birthday experience centered around a 19-slice cheesecake. Each slice reveals a personal message. The aesthetic blends warm, creamy cheesecake tones (beige, butter yellow, soft caramel) with the intimate, lo-fi romantic energy of keshi's "Soft Spot"—think late-night conversations, vulnerability, golden hour warmth, and quiet affection.

---

## Design System

### Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `--cream-base` | `#F5E6C8` | Primary background, cheesecake body |
| `--vanilla-bean` | `#E8D4A2` | Secondary background, crust hints |
| `--butter-yellow` | `#F9D689` | Accents, highlights, hover states |
| `--golden-caramel` | `#C9A227` | Primary accent, gold details |
| `--warm-taupe` | `#8B7355` | Text secondary, subtle borders |
| `--soft-brown` | `#6B5344` | Text primary, chocolate notes |
| `--deep-espresso` | `#3D2914` | Strong text, shadows |
| `--rose-petal` | `#D4A5A5` | Soft romantic accents (keshi vibes) |
| `--dusty-rose` | `#C9A6A6` | Secondary romantic tone |
| `--midnight-keshi` | `#1A1A2E` | Deep backgrounds for contrast |
| `--spotlight-gold` | `#FFD700` | Candles, sparkles, magic moments |

### Typography

- **Headings:** `'Playfair Display', serif` — Elegant, romantic, timeless
- **Body/UI:** `'Inter', sans-serif` — Clean, modern, readable
- **Accent/Retro Elements:** `'Press Start 2P', monospace` (keep for game feel)
- **Song Lyrics:** `'Crimson Text', serif` — Poetic, literary

### Visual Language

- **Shapes:** Soft rounded corners (border-radius: 12-24px)
- **Shadows:** Warm, diffused shadows with golden undertones
- **Gradients:** Cream-to-butter gradients, subtle rose-gold accents
- **Texture:** Subtle noise/grain overlay for vintage warmth
- **Photography Style:** Film photography aesthetic, warm lighting, soft focus

---

## Interactive Cheesecake Specifications

### The Cake

- **19 slices** (one for each year)
- **Visual style:** Creamy New York-style cheesecake
  - Base: Graham cracker crust (warm brown `#C4A77D`)
  - Body: Rich cream cheese (cream `#F5E6C8` to vanilla `#E8D4A2` gradient)
  - Topping: Light dusting of caramel or berry compote
- **Slice interaction:**
  1. First click: "Cut" the slice (slight pull animation)
  2. Drag: Pull slice outward from center
  3. Second click on pulled slice: Reveal message

### Candles

- 19 thin taper candles in gold/brass holders
- Warm flickering flames with soft glow
- "Blow out" minigame: User clicks candles to extinguish
- Smoke wisps when extinguished

### Confetti

- Cream, gold, and soft rose paper pieces
- Slow, dreamy fall (not frantic)
- Occurs after all candles blown out

---

## Content Structure

### Landing Screen

```
┌─────────────────────────────────────┐
│                                     │
│     [Cream/beige gradient bg]       │
│                                     │
│         "happy birthday"            │
│         [soft, handwritten          │
│          or elegant serif]          │
│                                     │
│    "I made you something..."        │
│         [keshi lyric reference      │
│          or soft spot callback]     │
│                                     │
│         [START BUTTON]              │
│         warm gold, rounded          │
│                                     │
│  [tiny line: "play soft spot ♪"]    │
│                                     │
└─────────────────────────────────────┘
```

### Main Experience

```
┌─────────────────────────────────────┐
│  "pull a slice"  [instruction]      │
│                                     │
│         🎂                          │
│       [CHEESECAKE]                  │
│    [interactive 19 slices]          │
│                                     │
│    0 / 19 slices revealed           │
│                                     │
│  [spotify: soft spot - keshi]       │
│  [mini player, persistent]          │
│                                     │
└─────────────────────────────────────┘
```

### Message Popup

- Cream/beige card with soft shadow
- Personal message in readable serif
- "yours" or affectionate sign-off
- Close button: warm gold

### Secret Message (Easter Egg)

- Trigger: Type "soft spot" after all slices revealed
- OR: Hidden in 19th slice as extra
- Content: Most vulnerable, heartfelt message
- Visual: Soft rose gradient background

---

## Keshi "Soft Spot" Integration

### Audio

- **Primary:** "Soft Spot" by keshi (Spotify embed)
- **Autoplay:** Attempt on user interaction (browser policy)
- **Visual tie-ins:**
  - Lyrics as subtle hints in UI copy
  - "you've got a soft spot" reference
  - "late night talking" vibe in messages

### Lyrical Callbacks (Subtle)

| Lyric | UI Implementation |
|-------|-------------------|
| "Soft spot for you" | "got a soft spot for you" in landing |
| "Late night talking" | Message about late conversations |
| "You're my favorite" | "you're my favorite person" message |
| "Through the seasons" | Reference to time/friendship lasting |
| "I don't wanna go" | "glad you're here" sentiment |

### Mood

- Intimate and personal
- Vulnerable but warm
- Nostalgic but present
- Quiet confidence in affection
- Not loud or flashy—understated

---

## 19 Messages (Personalized Content)

Each message appears when a slice is pulled. Tone: warm, personal, slightly playful, genuinely affectionate. Mix of:

1. Inside jokes
2. Genuine appreciation
3. Future hopes
4. Past memories
5. Playful teasing
6. Vulnerable moments

**Example tone:**
- "you're my soft spot, literally"
- "still waiting for that cheesecake irl"
- "glad we exist at the same time"
- "you make ordinary moments feel like songs"

---

## Technical Requirements

### Animation Details

| Interaction | Animation |
|-------------|-----------|
| Slice hover | Subtle scale (1.02) + glow |
| Slice cut | Smooth pull outward (300ms, ease-out) |
| Message reveal | Card fades in + scale from 0.9 |
| Candle blow | Flame shrinks + smoke rises |
| Confetti | Gentle drift with rotation |
| Page transitions | Soft cross-fade (200ms) |

### Responsive Behavior

- **Desktop:** Full 700x700 cake, side messages
- **Tablet:** Scaled cake, modal messages
- **Mobile:** 
  - Cake fills width (min 320px)
  - Touch-optimized slice pulling
  - Full-screen message modals
  - Spotify player minimized

### Performance

- Canvas-based cake rendering for smooth interactions
- RequestAnimationFrame for animations
- Passive event listeners for touch
- Preload cheesecake assets

---

## File Structure

```
happybirthday/
├── index.html          # Main entry, semantic HTML
├── styles.css          # Design system, animations, responsive
├── script.js           # Cheesecake logic, interactions, state
├── AGENTS.md           # This file
└── assets/
    ├── fonts/          # If custom fonts needed
    └── sounds/         # Optional: soft sound effects
```

---

## State Management

```javascript
// Key state variables
- revealedCount: number (0-19)
- slices: Array<{state: 'whole'|'cut'|'revealed', message: string}>
- allRevealed: boolean
- secretUnlocked: boolean
- candlesBlown: number (0-19)
- currentTrack: 'soft-spot' // expandable
```

---

## Completion Flow

1. User reveals all 19 slices
2. "Blow out candles" minigame appears
3. User clicks 19 candles
4. Confetti + special message
5. Redirect to: `digibouquet.vercel.app/bouquet/[id]`
6. Optional: Final "soft spot" secret unlock

---

## Quality Checklist

- [ ] Cream/beige color scheme implemented
- [ ] Keshi "Soft Spot" playing
- [ ] 19 interactive cheesecake slices
- [ ] 19 personalized messages configured
- [ ] Candle blow-out minigame
- [ ] Confetti celebration
- [ ] Secret message easter egg
- [ ] Mobile responsive
- [ ] Smooth 60fps animations
- [ ] Warm, intimate, "soft spot" vibes throughout
