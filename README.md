# 🏛️ Emoji Parliament

**The People Rule** - A revolutionary real-time multiplayer democracy game built for Reddit's Developer Platform using Devvit Web.

## 🎮 What Is Emoji Parliament?

Emoji Parliament is a groundbreaking real-time multiplayer democracy simulator that transforms voting into an interactive visual spectacle. Built as a React application running on Reddit's Devvit platform, players participate in fast-paced 60-second voting rounds where they choose from 4 randomly selected "laws" - each represented by an emoji and promising a unique visual effect.

**The Revolutionary Concept:** This isn't just a voting game - it's a collaborative digital art experiment where democracy has immediate visual consequences. When a law wins, it doesn't just update a scoreboard - it literally transforms the entire game interface with spectacular effects that all players experience simultaneously across their screens.

**Real-Time Shared Reality:** Every vote contributes to reshaping a shared digital world. When you vote for the "🌙 Mandatory Dark Mode Law," the entire parliament chamber plunges into darkness for everyone playing. Choose "🎉 Celebration Protocol" and animated confetti rains down on all participants' screens at the exact same moment. Select "🪞 Mirror Dimension Act" and watch the entire interface flip backwards for all players simultaneously.

**Endless Democratic Chaos:** With over 100 unique laws featuring effects like interface flipping, color chaos, emoji rain, disco mode, earthquake shaking, matrix rain, pixelation, fire effects, snow particles, bubble animations, neon glows, vintage filters, and reality distortions, each session becomes a unique collaborative artwork where past democratic decisions continue to influence the present through persistent visual transformations.

## What Makes This Game Revolutionary

### 🎭 Visual Democracy in Action
Unlike traditional voting games that just tally numbers, Emoji Parliament makes every vote a creative act. When you vote for a law, you're not just expressing a preference - you're actively participating in reshaping a shared digital reality that affects every player simultaneously through the sophisticated EffectEngine system.

### ⚡ True Real-Time Multiplayer Architecture
- **React-Powered Frontend**: Built with React 19.1.0 and TypeScript for responsive, type-safe interactions
- **Express Backend**: Robust server handling vote processing, game state management, and Redis persistence
- **Instant Synchronization**: Vote counts update across all players in real-time with sub-second latency
- **Shared Visual Reality**: When effects activate, they transform the interface for everyone at exactly the same moment
- **Live Tension Building**: Circular countdown timers create shared anticipation as players watch democracy unfold
- **Seamless Continuity**: Rounds flow directly into each other without loading screens or interruptions
- **Resilient Connection**: Automatic reconnection and error recovery ensures no vote is lost

### 🎨 100+ Spectacular Visual Effects That Transform Reality
The game features a comprehensive EffectEngine with 23 different effect types and over 100 unique law combinations:

**Interface Transformation Effects:**
- **🔄 The Great Flip Act**: Flips the entire interface using CSS transforms
- **🪞 Mirror Dimension Act**: Reflects the interface backwards using scaleX(-1) transforms
- **🌙 Mandatory Dark Mode Law**: Dynamically injects dark theme CSS with full interface transformation
- **🔍 Magnification Act**: Zooms the interface in or out with smooth scaling transitions
- **🌪️ Spinning Parliament**: Rotates the entire interface with configurable direction and speed

**Particle & Animation Effects:**
- **🎉 Celebration Protocol**: Spawns animated confetti particles with physics simulation
- **☔ Emoji Rain Act**: Parliament emojis (🏛️, ⚖️, 🗳️, 👑) cascade down with realistic physics
- **❄️ Winter Wonderland**: Snow particles fall across the parliament chamber with varying sizes
- **🫧 Ocean Bubbles**: Floating bubbles rise from the bottom with gentle physics simulation
- **✨ Magic Sparkles**: Twinkling stars appear and disappear across the interface with customizable colors

**Color & Visual Filter Effects:**
- **🌈 Rainbow Chaos Decree**: Rapidly cycles hue rotations across all elements
- **🕺 Parliamentary Disco Decree**: Transforms backgrounds with rapid color cycling and disco patterns
- **💡 Neon Glow**: Cyberpunk-style neon lighting effects with pulsing multi-colored glows
- **📸 Sepia Nostalgia**: Vintage photograph filter with optional film grain and vignette
- **🔥 Volcanic Parliament**: Fiery effects with flickering colors and heat-like distortions

**Motion & Physics Effects:**
- **🌍 Earthquake Protocol**: Shakes the entire parliament with configurable intensity and direction
- **💓 Heartbeat Parliament**: Pulses the interface with heartbeat-like scaling and color changes
- **⬅️ Directional Drift**: Slides all content in configurable directions with variable speeds
- **🌊 Wave Motion**: Wavy distortions make the interface flow like water with amplitude control
- **🌫️ Fog of Confusion**: Applies blur effects with gaussian or motion blur variations

**Digital & Retro Effects:**
- **💊 Matrix Reality**: Creates digital rain effects with customizable characters (binary, Japanese, custom)
- **🎮 Pixel Parliament**: Applies retro pixelation effects with adjustable pixel size and intensity
- **📺 Glitch Reality**: Digital glitches distort the interface with visual artifacts and scan lines
- **🎞️ Film Noir Drama**: Black and white cinematography with vintage film effects
- **🌃 Neon Cyberpunk Future**: Multi-colored neon glow effects with cyberpunk aesthetics

### 📱 Mobile-First Democratic Experience
- **Touch-Optimized Components**: 44px minimum touch targets with responsive design
- **Adaptive Layouts**: CSS Grid and Flexbox flowing from single-column mobile to multi-column desktop
- **Performance Intelligence**: Automatically reduces animation complexity on lower-end devices
- **Universal Accessibility**: Safe area CSS support, `prefers-reduced-motion` respect, and screen reader compatibility
- **Network Optimization**: Adaptive polling intervals and request batching for mobile connections

### 🔄 Living, Breathing Democracy
The EffectEngine preserves effects across round transitions, creating an ever-evolving visual landscape where past democratic decisions continue to influence the present through persistent CSS transformations and animations. Effects can stack and interact, creating emergent visual combinations that make each session a unique collaborative digital artwork.

### 🎯 Advanced Effect System Features
- **23 Core Effect Types**: From simple transforms to complex particle systems
- **Dynamic Parameters**: Each effect supports customizable intensity, speed, colors, and behavior
- **Hardware Acceleration**: GPU-optimized CSS transforms and animations for smooth performance
- **Mobile Optimization**: Adaptive effect quality based on device capabilities and network conditions
- **Accessibility Support**: Respects `prefers-reduced-motion` user preferences with graceful fallbacks
- **Memory Management**: Automatic cleanup and resource management prevents memory leaks
- **Cross-Round Persistence**: Effects maintain across round boundaries with duration tracking

## How to Play

### 🗳️ Step-by-Step Democracy in Action

#### **Step 1: Enter the Parliament Chamber**
1. **Find the Game**: Look for the Emoji Parliament post in your Reddit feed
2. **Launch the App**: Click the "Launch App" button to open the React application in full-screen mode
3. **Welcome Screen**: The splash screen displays an engaging parliament-themed welcome with animated emojis (🏛️) and the message "Welcome to Emoji Parliament - The People Rule"
4. **Enter the Game**: Tap/click anywhere on the splash screen to enter the parliament chamber

#### **Step 2: Understand the Parliament Layout**
The game board renders a mobile-first responsive layout with:
- **Header**: Shows "🏛️ Emoji Parliament" and current round number
- **Game Status**: Displays current phase indicator (voting/results) with colored status dot
- **Law Cards Grid**: 4 interactive law cards in a responsive CSS Grid (1-3 columns based on screen size)
- **Timer Sidebar**: Circular SVG countdown timer with progress indicators
- **Effect Indicator**: Shows active visual effects with remaining duration
- **Game Stats**: Displays total laws count and vote totals
- **Leaderboard**: Optional collapsible participant tracking (privacy-protected)

#### **Step 3: Review the Law Proposals**
Each round presents **4 randomly selected laws** from over 100 predefined laws with anti-repetition logic:

**Example Laws You Might Encounter:**

**Visual Transformation Laws:**
- 🔄 **"The Great Flip Act"** - Flips the entire interface horizontally or vertically
- 🌙 **"Mandatory Dark Mode Law"** - Transforms the parliament into dark mode with full theme switching
- 🪞 **"Mirror Dimension Act"** - Reflects the interface backwards creating a mirror reality
- 🔍 **"Magnification Act"** - Zooms the interface in or out with smooth scaling
- 🌪️ **"Spinning Parliament Act"** - Rotates the entire interface continuously

**Particle & Animation Laws:**
- 🎉 **"Celebration Protocol"** - Spawns animated confetti particles with physics simulation
- ☔ **"Emoji Rain Act"** - Parliament emojis cascade down with realistic physics
- ❄️ **"Winter Wonderland Law"** - Snowflakes fall across the parliament chamber
- 🫧 **"Soap Bubble Party"** - Playful bubbles float through debates
- ✨ **"Magic Sparkles Decree"** - Twinkling stars enchant the democracy

**Color & Visual Effects Laws:**
- 🌈 **"Rainbow Chaos Decree"** - Rapidly cycles hue rotations across all interface elements
- 🕺 **"Parliamentary Disco Decree"** - Rapid background color changes with disco patterns
- 💡 **"Neon Parliament Act"** - Everything glows with cyberpunk neon colors
- 📸 **"Sepia Nostalgia Law"** - Vintage photograph filter with film grain
- 🔥 **"Volcanic Parliament Act"** - Fiery effects with flickering heat distortions

**Motion & Physics Laws:**
- 🌍 **"Earthquake Protocol"** - Shakes the entire parliament with seismic activity
- 💓 **"Heartbeat Parliament"** - Pulses the interface with heartbeat-like scaling
- 🌊 **"Wave Motion Law"** - Wavy distortions make the interface flow like water
- ⬅️ **"Leftward Drift Act"** - All content slides in configurable directions
- 🌫️ **"Fog of Confusion"** - Applies blur effects with motion distortions

**Digital & Retro Laws:**
- 💊 **"Matrix Reality Law"** - Creates digital rain effects with falling characters
- 🎮 **"Pixel Parliament Act"** - Applies retro pixelation for 8-bit aesthetics
- 🎞️ **"Film Noir Drama"** - Black and white cinematography with vintage effects
- 🌃 **"Neon Cyberpunk Future"** - Multi-colored cyberpunk glow effects

**Each Law Card Displays:**
- Large emoji button (44px minimum touch target) for voting with hover/active states
- Law title and description
- Effect type and duration preview
- Real-time vote count with animation
- Visual indicators: "✓ VOTED" when you've voted, "👑 WINNING" when leading

#### **Step 4: Cast Your Democratic Vote**
1. **Choose Wisely**: You can only vote **ONCE per round** - the system enforces this with duplicate prevention
2. **Click to Vote**: Tap the emoji button to cast your vote (debounced for mobile)
3. **Instant Feedback**: 
   - Your law card highlights with "✓ VOTED" indicator and blue ring border
   - Vote count animates with pulsing effects and scale transforms
   - All other cards become disabled to prevent additional votes
4. **Real-time Updates**: Vote counts update instantly across all players
5. **Winning Indicator**: The leading law shows "👑 WINNING" badge with yellow styling
6. **Vote Persistence**: Your votes are tracked with localStorage backup and round-based clearing

#### **Step 5: Experience the Round Timer**
The timer component provides an immersive countdown experience:
- **60-Second Countdown**: Circular SVG progress ring counting down
- **Dynamic Colors with Psychological Tension**: 
  - **Green** (60-31s): Calm deliberation period
  - **Yellow** (30-11s): Decision time approaching
  - **Red** (10-1s): Final warning with pulsing animations
- **Warning States**: Final 10 seconds trigger "⚠️ Final Seconds!" with pulsing animations
- **Mobile Optimization**: Additional linear progress bar and responsive text sizing for small screens

#### **Step 6: Witness the Democratic Consequences**
When time reaches zero, the system executes seamless transitions:

1. **Results Phase** (10 seconds):
   - Game transitions to 'results' phase automatically
   - Winning law determined with tie-breaking logic
   - Final vote counts displayed with "📊 Results Phase" indicator
   - Winner highlighted with celebration styling

2. **Effect Application & Synchronization**:
   - The EffectEngine applies CSS transforms and animations from the winning law
   - Effects are synchronized across all players simultaneously
   - Hardware-accelerated animations with mobile optimization and accessibility support

3. **Seamless Round Transition**:
   - New round begins immediately after results phase (no loading screens)
   - Fresh laws selected with Fisher-Yates shuffle and anti-repetition logic
   - Previous effects persist through duration tracking
   - Vote counts reset and user votes cleared automatically

#### **Step 7: Continue the Evolving Democracy**
1. **New Round Begins**: Fresh law proposals appear instantly
2. **Effects Persist**: Active effects maintain across round boundaries via duration tracking
3. **Round Progression**: Round number increments automatically
4. **Endless Gameplay**: Continuous polling and real-time updates maintain the experience
5. **Connection Recovery**: Automatic reconnection ensures seamless gameplay continuation
6. **Performance Adaptation**: Animation complexity adjusts based on device capabilities

### 🎯 Pro Democracy Tips

- **Strategic Voting**: Consider how effects might combine with existing ones for compound chaos
- **Mobile Optimization**: Game works perfectly on mobile with touch-friendly targets and adaptive performance
- **Connection Recovery**: If you lose connection, the game automatically reconnects with exponential backoff
- **Effect Timing**: Effects last 10-60 seconds depending on the law, with some persisting across multiple rounds
- **Community Impact**: Your vote affects everyone playing simultaneously via real-time synchronization
- **Visual Accessibility**: Game respects "prefers-reduced-motion" settings and provides reduced animation modes
- **One Vote Rule**: You can only vote once per round, enforced with duplicate prevention
- **Anti-Repetition**: Laws are selected with shuffle logic to ensure variety
- **Round Sync**: Vote clearing is handled automatically with localStorage backup for reliable transitions
- **Performance Scaling**: Game adapts animation complexity based on device capabilities

## Technology Stack

- **[Devvit Web 0.12.1](https://developers.reddit.com/)**: Reddit's developer platform with real-time capabilities and Redis integration
- **[React 19.1.0](https://react.dev/)**: Frontend UI framework with hooks-based architecture and TypeScript integration
- **[Express 5.1.0](https://expressjs.com/)**: Backend API server with comprehensive error handling and middleware
- **[Redis](https://redis.io/)**: Game state persistence, atomic vote operations, and leaderboard management via Devvit
- **[Vite 6.2.4](https://vite.dev/)**: Lightning-fast build system with hot reloading for both client and server development
- **[Tailwind CSS 4.1.6](https://tailwindcss.com/)**: Mobile-first responsive styling with custom utilities for touch interactions
- **[TypeScript 5.8.2](https://www.typescriptlang.org/)**: Strict type checking across client, server, and shared code modules

## Advanced Effect System Architecture

### Core EffectEngine Features
- **23 Effect Types**: Complete visual transformation system with modular architecture
- **Dynamic Parameters**: Each effect supports customizable intensity, speed, colors, direction, and behavior patterns
- **Hardware Acceleration**: GPU-optimized CSS transforms, animations, and filters for 60fps performance
- **Cross-Platform Optimization**: Adaptive effect quality based on device capabilities and network conditions
- **Accessibility Compliance**: Full support for `prefers-reduced-motion` with graceful fallbacks
- **Memory Management**: Automatic cleanup, resource pooling, and lifecycle management prevents memory leaks
- **Runtime CSS Injection**: Dynamic stylesheet generation and DOM manipulation for complex effects

### Effect Categories
1. **Transform Effects**: Flip, rotate, scale, slide, mirror transformations
2. **Particle Systems**: Confetti, snow, bubbles, sparkles with physics simulation
3. **Color Manipulation**: Hue rotation, disco patterns, neon glows, sepia filters
4. **Motion Effects**: Shake, pulse, wave distortions, directional movement
5. **Digital Effects**: Matrix rain, pixelation, glitch artifacts, vintage filters
6. **Atmospheric Effects**: Fire, fog, aurora, cosmic dust, underwater themes

## Development

### Getting Started

```bash
# Install dependencies
npm install

# Start development server (runs client, server, and devvit in parallel)
npm run dev

# Build for production
npm run build

# Deploy to Reddit
npm run deploy
```

### Project Structure

```
src/
├── client/          # React frontend application
│   ├── components/  # UI components (GameBoard, LawCard, RoundTimer, etc.)
│   ├── hooks/       # Custom React hooks (useGameState, useVoting, useEffects)
│   ├── effects/     # EffectEngine and visual effect implementations
│   └── utils/       # Client-side utilities and performance optimizations
├── server/          # Express backend API
│   ├── core/        # Game logic (gameState, realtime, leaderboard)
│   └── utils/       # Server utilities (error handling, Redis operations)
└── shared/          # Shared types and utilities
    ├── types/       # TypeScript type definitions
    ├── config/      # Game configuration and law definitions
    └── utils/       # Shared utility functions
```

### Key Features

- **Real-time Multiplayer**: Synchronized voting and effects across all players with sub-second latency
- **Mobile-First Design**: Touch-optimized interface with 44px minimum touch targets and responsive layouts
- **Advanced Visual Effect System**: 100+ unique visual effects with 23 core effect types that transform the interface
- **Comprehensive Error Recovery**: Automatic reconnection, circuit breakers, and graceful degradation
- **Performance Optimization**: Adaptive rendering, network optimization, and device capability detection
- **Full Accessibility**: Screen reader support, reduced motion preferences, and WCAG compliance
- **Anti-Repetition Logic**: Fisher-Yates shuffle algorithm ensures variety in law selection across rounds
- **Cross-Round Persistence**: Effects maintain across round boundaries creating evolving visual landscapes
- **Leaderboard System**: Privacy-protected participant tracking with real-time vote statistics

---

**Built with ❤️ for Reddit's Developer Platform**
