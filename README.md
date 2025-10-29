# 🏛️ Emoji Parliament

**The People Rule** - A revolutionary real-time multiplayer democracy game built for Reddit's Developer Platform using Devvit Web.

## 🎮 What Is Emoji Parliament?

Emoji Parliament is a groundbreaking real-time multiplayer democracy simulator that transforms voting into an interactive visual spectacle. Built as a React application running on Reddit's Devvit platform, players participate in fast-paced 60-second voting rounds where they choose from 4 randomly selected "laws" - each represented by an emoji and promising a unique visual effect.

**The Revolutionary Concept:** This isn't just a voting game - it's a collaborative digital art experiment where democracy has immediate visual consequences. When a law wins, it doesn't just update a scoreboard - it literally transforms the entire game interface with spectacular effects that all players experience simultaneously across their screens.

**Real-Time Shared Reality:** Every vote contributes to reshaping a shared digital world. When you vote for the "🌙 Mandatory Dark Mode Law," the entire parliament chamber plunges into darkness for everyone playing. Choose "🎉 Celebration Protocol" and animated confetti rains down on all participants' screens at the exact same moment. Select "🪞 Mirror Dimension Act" and watch the entire interface flip backwards for all players simultaneously.

**Endless Democratic Chaos:** With over 100 unique laws featuring 25+ different effect types including interface transformations, particle systems, color manipulations, motion effects, digital distortions, and atmospheric phenomena, each session becomes a unique collaborative artwork where past democratic decisions continue to influence the present through persistent visual transformations.

## 🎯 Core Game Mechanics

**The Basic Loop:**

1. **60-Second Voting Rounds**: Players vote on 4 randomly selected laws from a pool of 100+ unique options
2. **One Vote Per Player**: Each player can cast exactly one vote per round, creating strategic decision-making
3. **Real-Time Results**: Vote counts update instantly across all players as votes are cast
4. **Immediate Visual Consequences**: The winning law's effect activates immediately, transforming the interface for everyone
5. **Persistent Effects**: Visual effects continue across multiple rounds, creating layered collaborative artwork
6. **Seamless Transitions**: New rounds begin immediately with fresh laws and continued effects

**What Makes Each Round Unique:**

- **Anti-Repetition System**: Fisher-Yates shuffle ensures you rarely see the same laws twice
- **Effect Stacking**: Multiple effects can run simultaneously, creating unexpected visual combinations
- **Democratic Tension**: Watch vote counts change in real-time as the community decides the visual fate
- **Surprise Elements**: Easter eggs, time-based content, and rare laws keep every session fresh

## What Makes This Game Revolutionary

### 🎭 Visual Democracy in Action

Unlike traditional voting games that just tally numbers, Emoji Parliament makes every vote a creative act. When you vote for a law, you're not just expressing a preference - you're actively participating in reshaping a shared digital reality that affects every player simultaneously through the sophisticated EffectEngine system.

### ⚡ True Real-Time Multiplayer Architecture

- **React-Powered Frontend**: Built with React 19+ and TypeScript for responsive, type-safe interactions
- **Express Backend**: Robust server handling vote processing, game state management, and Redis persistence
- **Instant Synchronization**: Vote counts update across all players in real-time with sub-second latency
- **Shared Visual Reality**: When effects activate, they transform the interface for everyone at exactly the same moment
- **Live Tension Building**: Circular countdown timers create shared anticipation as players watch democracy unfold
- **Seamless Continuity**: Rounds flow directly into each other without loading screens or interruptions
- **Resilient Connection**: Automatic reconnection and error recovery ensures no vote is lost

### 🎨 100+ Spectacular Visual Effects That Transform Reality

The game features a comprehensive EffectEngine with 25+ different effect types and over 100 unique law combinations:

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

**Advanced Effects:**

- **⚡ Lightning**: Bright flashing effects with customizable intensity and color
- **🌀 Swirl**: Rotating distortion effects with organic movement patterns
- **📝 Typewriter**: Text appears with classic typewriter animation and cursor
- **🌱 Grow**: Organic scaling animations with natural movement variations
- **🎨 Vintage**: Old film aesthetic with grain, vignette, and sepia tones

### 📱 Mobile-First Democratic Experience

- **Touch-Optimized Components**: 44px minimum touch targets with responsive design
- **Adaptive Layouts**: CSS Grid and Flexbox flowing from single-column mobile to multi-column desktop
- **Performance Intelligence**: Automatically reduces animation complexity on lower-end devices
- **Universal Accessibility**: Safe area CSS support, `prefers-reduced-motion` respect, and screen reader compatibility
- **Network Optimization**: Adaptive polling intervals and request batching for mobile connections

### 🏗️ Revolutionary Technical Architecture

- **Synchronized Reality Engine**: Real-time state synchronization across all players using Redis and Express APIs
- **Effect Persistence System**: Visual effects persist across round transitions, creating evolving collaborative artwork
- **Anti-Repetition Algorithm**: Fisher-Yates shuffle with 40% law tracking prevents repetitive gameplay
- **Atomic Vote Processing**: Redis HINCRBY operations ensure vote integrity and prevent race conditions
- **Circuit Breaker Pattern**: Automatic error recovery and connection resilience for uninterrupted gameplay
- **Dynamic CSS Injection**: Runtime stylesheet generation for complex visual effects without performance impact
- **Responsive Performance Scaling**: Automatic animation complexity adjustment based on device capabilities

### 🥚 Hidden Easter Eggs & Special Features

- **Secret Input Triggers**: Konami Code sequences (↑↑↓↓←→←→BA), rapid clicking patterns on parliament emoji, and secret word detection
- **Time-Based Content**: Special laws and effects that appear during specific times of day (morning coffee laws, midnight spooky sessions)
- **Behavioral Achievements**: Unlock special content through voting patterns (alphabetical voting) and participation milestones (100 rounds, effect collector)
- **Seasonal Transformations**: Dynamic UI changes and themed content based on real-world seasons with particle effects
- **Meme References**: Rare laws with internet culture references (Doge, Stonks, "This is Fine") and special visual effects
- **Developer Tributes**: Hidden content celebrating the AI assistant and Devvit platform that made the game possible

### 🔄 Living, Breathing Democracy

The EffectEngine preserves effects across round transitions, creating an ever-evolving visual landscape where past democratic decisions continue to influence the present through persistent CSS transformations and animations. Effects can stack and interact, creating emergent visual combinations that make each session a unique collaborative digital artwork.

### 🎯 Advanced Effect System Features

- **25+ Core Effect Types**: From simple transforms (flip, rotate, zoom) to complex particle systems (confetti, snow, bubbles) with physics simulation
- **Dynamic Parameters**: Each effect supports customizable intensity, speed, colors, directions, and behavior patterns
- **Hardware Acceleration**: GPU-optimized CSS transforms and animations for smooth 60fps performance
- **Mobile Optimization**: Adaptive effect quality based on device capabilities and network conditions
- **Accessibility Support**: Respects `prefers-reduced-motion` user preferences with graceful fallbacks
- **Memory Management**: Automatic cleanup and resource management prevents memory leaks
- **Cross-Round Persistence**: Effects maintain across round boundaries with duration tracking (10-60 seconds)
- **Anti-Repetition System**: Fisher-Yates shuffle algorithm with 40% law tracking ensures variety in law selection across rounds

## How to Play

### 🗳️ Step-by-Step Democracy in Action

#### **Step 1: Enter the Parliament Chamber**

1. **Find the Game**: Look for the Emoji Parliament post in your Reddit feed
2. **Launch the App**: Click the "Launch App" button to open the React application in full-screen mode
3. **Welcome Screen**: The splash screen displays an engaging parliament-themed welcome with animated emojis (🏛️) and the message "Welcome to Emoji Parliament - The People Rule"
4. **Enter the Game**: Tap/click anywhere on the splash screen or the "Enter Parliament" button to enter the chamber

#### **Step 2: Understand the Parliament Layout**

The game board renders a mobile-first responsive layout with:

- **Header**: Shows "🏛️ Emoji Parliament" and current round number
- **Game Status**: Displays current phase indicator (voting/results) with colored status dot
- **Law Cards Grid**: 4 interactive law cards in a responsive CSS Grid (1-3 columns based on screen size)
- **Timer Sidebar**: Circular SVG countdown timer with progress indicators and time remaining
- **Effect Indicator**: Shows active visual effects with remaining duration and effect name
- **Game Stats**: Displays total laws count and vote totals
- **Leaderboard**: Optional collapsible participant tracking (privacy-protected with anonymized user IDs)

#### **Step 3: Review the Law Proposals**

Each round presents **4 randomly selected laws** from over 100 predefined laws with Fisher-Yates shuffle anti-repetition logic. The game uses sophisticated anti-repetition algorithms to ensure you rarely see the same laws twice in a session.

**Example Laws You Might Encounter:**

**Visual Transformation Laws:**
- 🔄 **"The Great Flip Act"** - Flips the entire interface horizontally or vertically
- 🌙 **"Mandatory Dark Mode Law"** - Transforms the parliament into dark mode with full theme switching
- 🪞 **"Mirror Dimension Act"** - Reflects the interface backwards creating a mirror reality
- 🔍 **"Magnification Act"** - Zooms the interface in or out with smooth scaling transitions
- 🌪️ **"Spinning Parliament Act"** - Rotates the entire interface continuously

**Particle & Animation Laws:**
- 🎉 **"Celebration Protocol"** - Spawns animated confetti particles with realistic physics
- ☔ **"Emoji Rain Act"** - Parliament emojis (🏛️, ⚖️, 🗳️, 👑) cascade down with physics
- ❄️ **"Winter Wonderland Law"** - Snowflakes fall across the parliament chamber
- 🫧 **"Soap Bubble Party"** - Floating bubbles rise with gentle physics and transparency
- ✨ **"Magic Sparkles Decree"** - Twinkling stars appear and disappear with customizable colors

**Color & Visual Effects Laws:**
- 🌈 **"Rainbow Chaos Decree"** - Rapidly cycles hue rotations across all interface elements
- 🕺 **"Parliamentary Disco Decree"** - Rapid background color changes with disco patterns
- 💡 **"Neon Parliament Act"** - Everything glows with cyberpunk neon colors and pulsing effects
- 📸 **"Sepia Nostalgia Law"** - Vintage photograph filter with film grain and vignette
- 🔥 **"Volcanic Parliament Act"** - Fiery effects with flickering colors and heat distortions

**Motion & Physics Laws:**
- 🌍 **"Earthquake Protocol"** - Shakes the entire parliament with configurable seismic intensity
- 💓 **"Heartbeat Parliament"** - Pulses the interface with heartbeat-like scaling and color changes
- 🌊 **"Wave Motion Law"** - Wavy distortions make the interface flow like water
- ⬅️ **"Leftward Drift Act"** - All content slides in configurable directions with variable speeds
- 🌫️ **"Fog of Confusion"** - Applies blur effects with gaussian or motion blur variations

**Digital & Retro Laws:**
- 💊 **"Matrix Reality Law"** - Creates digital rain effects with customizable falling characters
- 🎮 **"Pixel Parliament Act"** - Applies retro pixelation with adjustable pixel size and intensity
- 🎞️ **"Film Noir Drama"** - Black and white cinematography with vintage film effects
- 🌃 **"Neon Cyberpunk Future"** - Multi-colored cyberpunk glow effects with dynamic animations

**Advanced Effect Laws:**
- ⚡ **"Thunderbolt Power Law"** - Bright lightning flashes with customizable intensity and color
- 🌀 **"Tornado Alley Decree"** - Swirling distortion effects with organic rotation patterns
- 📝 **"Typewriter Effect"** - Text appears with classic typewriter animation and blinking cursor
- 🌱 **"Jungle Expedition Law"** - Organic growing animations with natural scaling variations

**Each Law Card Displays:**
- Large emoji button (44px minimum touch target) for voting with hover/active states
- Law title and description with effect preview
- Effect type and duration information
- Real-time vote count with smooth animations
- Visual indicators: "✓ VOTED" when you've voted, "👑 WINNING" when leading

#### **Step 4: Cast Your Democratic Vote**

1. **Choose Wisely**: You can only vote **ONCE per round** - the system enforces this with Redis-backed duplicate prevention
2. **Click to Vote**: Tap the emoji button to cast your vote (optimized for mobile with 44px touch targets)
3. **Instant Feedback**:
   - Your law card highlights with "✓ VOTED" indicator and blue ring border
   - Vote count animates with pulsing effects and scale transforms
   - All other cards become disabled to prevent additional votes
4. **Real-time Updates**: Vote counts update instantly across all players via WebSocket-like realtime events
5. **Winning Indicator**: The leading law shows "👑 WINNING" badge with yellow styling
6. **Vote Persistence**: Your votes are tracked server-side with automatic round-based clearing

#### **Step 5: Experience the Round Timer**

The timer component provides an immersive countdown experience:

- **60-Second Countdown**: Circular SVG progress ring with smooth countdown animation
- **Dynamic Colors with Psychological Tension**:
  - **Green** (60-31s): Calm deliberation period with steady progress
  - **Yellow** (30-11s): Decision time approaching with increased urgency
  - **Red** (10-1s): Final warning with pulsing animations and "⚠️ Final Seconds!" alert
- **Warning States**: Final 10 seconds trigger intense visual feedback and mobile-optimized alerts
- **Mobile Optimization**: Additional linear progress bar and responsive text sizing for small screens
- **Real-time Sync**: Timer synchronizes across all players for shared tension and excitement

#### **Step 6: Witness the Democratic Consequences**

When time reaches zero, the system executes seamless transitions:

1. **Results Phase** (10 seconds):
   - Game transitions to 'results' phase automatically
   - Winning law determined with sophisticated tie-breaking logic
   - Final vote counts displayed with "📊 Results Phase" indicator
   - Winner highlighted with celebration styling and visual emphasis

2. **Effect Application & Synchronization**:
   - The EffectEngine applies the winning law's visual effect using advanced CSS transforms and animations
   - Effects are synchronized across all players simultaneously via real-time broadcasting
   - Hardware-accelerated animations with mobile optimization and accessibility support (respects `prefers-reduced-motion`)
   - Effects can include: confetti explosions, interface transformations, color chaos, particle systems, and more

3. **Seamless Round Transition**:
   - New round begins immediately after results phase (no loading screens or interruptions)
   - Fresh laws selected with Fisher-Yates shuffle and anti-repetition logic (tracks 40% of laws to prevent repetition)
   - Previous effects persist through duration tracking (10-60 seconds depending on the effect)
   - Vote counts reset and user votes cleared automatically for the new round

#### **Step 7: Continue the Evolving Democracy**

1. **New Round Begins**: Fresh law proposals appear instantly with new emoji combinations
2. **Effects Persist**: Active effects maintain across round boundaries via precise duration tracking
3. **Round Progression**: Round number increments automatically with session continuity
4. **Endless Gameplay**: Continuous real-time updates and seamless round transitions maintain engagement
5. **Connection Recovery**: Automatic reconnection with circuit breakers ensures uninterrupted gameplay
6. **Performance Adaptation**: Animation complexity and update intervals adjust based on device capabilities and network conditions
7. **Leaderboard Updates**: Optional privacy-protected leaderboard tracks active participants and vote counts

### 🥚 Hidden Easter Eggs & Special Features

Emoji Parliament includes a sophisticated Easter Egg system with hidden features waiting to be discovered:

**Secret Input Triggers:**
- **Konami Code**: Enter ↑↑↓↓←→←→BA during voting to unlock "God Mode" laws with combined effects
- **Parliament Overload**: Rapidly click the parliament emoji (🏛️) 10 times within 3 seconds for special chaos laws
- **Secret Words**: Type "KIRO" during voting to unlock AI assistant tribute content

**Time-Based Content:**
- **Midnight Sessions**: Play at exactly midnight (00:00) for spooky-themed laws and dark effects
- **Morning Laws**: Coffee and breakfast-themed laws appear during 6-10 AM sessions
- **Lunch Break**: Food-themed laws show up during 12-2 PM lunch hours
- **Evening Sessions**: Happy hour and relaxation laws appear during 6-8 PM
- **Night Owl**: Special late-night content for 10 PM - 2 AM sessions

**Achievement System:**
- **Democracy Veteran**: Participate in 100 voting rounds
- **Effect Collector**: Experience all 25+ different visual effects
- **Alphabetical Voter**: Vote for laws in alphabetical order for 3 consecutive rounds
- **Tie Breaker**: Cast the deciding vote in 10 close elections
- **Easter Egg Hunter**: Discover multiple hidden features

**Seasonal Transformations:**
- **Spring**: Cherry blossom effects and flower-themed content
- **Summer**: Beach themes and warm color palettes
- **Autumn**: Falling leaves effects and harvest themes
- **Winter**: Snow effects and holiday-themed laws

### 🎯 Pro Democracy Tips

- **Strategic Voting**: Consider how effects might combine with existing ones for compound visual chaos
- **Mobile Optimization**: Game works perfectly on mobile with 44px touch targets and adaptive performance
- **Connection Recovery**: Automatic reconnection with circuit breakers ensures seamless gameplay continuation
- **Effect Timing**: Effects last 10-60 seconds depending on the law, with cross-round persistence tracking
- **Community Impact**: Your vote affects everyone playing simultaneously via real-time synchronization
- **Visual Accessibility**: Game respects "prefers-reduced-motion" settings with graceful fallbacks
- **One Vote Rule**: You can only vote once per round, enforced with Redis-backed duplicate prevention
- **Anti-Repetition**: Fisher-Yates shuffle with 40% law tracking ensures variety across sessions
- **Round Sync**: Vote clearing handled automatically with server-side state management
- **Performance Scaling**: Game adapts animation complexity based on device capabilities and network conditions
- **Easter Egg Hunting**: Experiment with different input patterns and play at various times to discover hidden content
- **Achievement Progress**: Participate regularly to unlock achievements and track your democratic journey

## 🎮 How to Play Emoji Parliament

### Getting Started

1. **Find the Game**: Look for the Emoji Parliament post in your Reddit feed
2. **Launch the App**: Click the "Launch App" button to open the React application in full-screen mode
3. **Welcome Screen**: The splash screen displays an engaging parliament-themed welcome with animated emojis (🏛️) and the message "Welcome to Emoji Parliament - The People Rule"
4. **Enter the Game**: Tap/click anywhere on the splash screen to enter the parliament chamber

### Understanding the Interface

The game board renders a mobile-first responsive layout with:

- **Header**: Shows "🏛️ Emoji Parliament" and current round number
- **Game Status**: Displays current phase indicator (voting/results) with colored status dot
- **Law Cards Grid**: 4 interactive law cards in a responsive CSS Grid (1-3 columns based on screen size)
- **Timer Sidebar**: Circular SVG countdown timer with progress indicators
- **Effect Indicator**: Shows active visual effects with remaining duration
- **Game Stats**: Displays total laws count and vote totals
- **Leaderboard**: Optional collapsible participant tracking (privacy-protected)

### The Voting Process

#### Step 1: Review the Law Proposals

Each round presents **4 randomly selected laws** from over 100 predefined laws with Fisher-Yates shuffle anti-repetition logic. Each Law Card displays:

- Large emoji button (44px minimum touch target) for voting with hover/active states
- Law title and description
- Effect type and duration preview
- Real-time vote count with animation
- Visual indicators: "✓ VOTED" when you've voted, "👑 WINNING" when leading

#### Step 2: Cast Your Democratic Vote

1. **Choose Wisely**: You can only vote **ONCE per round** - the system enforces this with duplicate prevention
2. **Click to Vote**: Tap the emoji button to cast your vote (debounced for mobile)
3. **Instant Feedback**:
   - Your law card highlights with "✓ VOTED" indicator and blue ring border
   - Vote count animates with pulsing effects and scale transforms
   - All other cards become disabled to prevent additional votes
4. **Real-time Updates**: Vote counts update instantly across all players
5. **Winning Indicator**: The leading law shows "👑 WINNING" badge with yellow styling

#### Step 3: Experience the Round Timer

The timer component provides an immersive countdown experience:

- **60-Second Countdown**: Circular SVG progress ring counting down
- **Dynamic Colors with Psychological Tension**:
  - **Green** (60-31s): Calm deliberation period
  - **Yellow** (30-11s): Decision time approaching
  - **Red** (10-1s): Final warning with pulsing animations
- **Warning States**: Final 10 seconds trigger "⚠️ Final Seconds!" with pulsing animations
- **Mobile Optimization**: Additional linear progress bar and responsive text sizing for small screens

#### Step 4: Witness the Democratic Consequences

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

### Example Laws You Might Encounter

**Visual Transformation Laws:**

- 🔄 **"The Great Flip Act"** - Flips the entire interface horizontally or vertically with smooth CSS transforms
- 🌙 **"Mandatory Dark Mode Law"** - Transforms the parliament into dark mode with full theme switching
- 🪞 **"Mirror Dimension Act"** - Reflects the interface backwards creating a mirror reality
- 🔍 **"Magnification Act"** - Zooms the interface in or out with smooth scaling transitions
- 🌪️ **"Spinning Parliament Act"** - Rotates the entire interface continuously with configurable speed

**Particle & Animation Laws:**

- 🎉 **"Celebration Protocol"** - Spawns animated confetti particles with realistic physics simulation
- ☔ **"Emoji Rain Act"** - Parliament emojis (🏛️, ⚖️, 🗳️, 👑) cascade down with physics
- ❄️ **"Winter Wonderland Law"** - Snowflakes fall across the parliament chamber with varying sizes
- 🫧 **"Soap Bubble Party"** - Floating bubbles rise with gentle physics and transparency effects
- ✨ **"Magic Sparkles Decree"** - Twinkling stars appear and disappear with customizable colors

**Color & Visual Effects Laws:**

- 🌈 **"Rainbow Chaos Decree"** - Rapidly cycles hue rotations across all interface elements
- 🕺 **"Parliamentary Disco Decree"** - Rapid background color changes with disco patterns
- 💡 **"Neon Parliament Act"** - Everything glows with cyberpunk neon colors and pulsing effects
- 📸 **"Sepia Nostalgia Law"** - Vintage photograph filter with film grain and vignette
- 🔥 **"Volcanic Parliament Act"** - Fiery effects with flickering colors and heat distortions

**Motion & Physics Laws:**

- 🌍 **"Earthquake Protocol"** - Shakes the entire parliament with configurable seismic intensity
- 💓 **"Heartbeat Parliament"** - Pulses the interface with heartbeat-like scaling and color changes
- 🌊 **"Wave Motion Law"** - Wavy distortions make the interface flow like water with amplitude control
- ⬅️ **"Leftward Drift Act"** - All content slides in configurable directions with variable speeds
- 🌫️ **"Fog of Confusion"** - Applies blur effects with gaussian or motion blur variations

**Digital & Retro Laws:**

- 💊 **"Matrix Reality Law"** - Creates digital rain effects with customizable falling characters
- 🎮 **"Pixel Parliament Act"** - Applies retro pixelation with adjustable pixel size and intensity
- 🎞️ **"Film Noir Drama"** - Black and white cinematography with vintage film effects
- 🌃 **"Neon Cyberpunk Future"** - Multi-colored cyberpunk glow effects with dynamic animations

### Continuous Gameplay

1. **New Round Begins**: Fresh law proposals appear instantly
2. **Effects Persist**: Active effects maintain across round boundaries via duration tracking
3. **Round Progression**: Round number increments automatically
4. **Endless Gameplay**: Continuous polling and real-time updates maintain the experience
5. **Connection Recovery**: Automatic reconnection ensures seamless gameplay continuation
6. **Performance Adaptation**: Animation complexity adjusts based on device capabilities

## Technology Stack

- **[Devvit Web](https://developers.reddit.com/)**: Reddit's developer platform with real-time capabilities and Redis integration
- **[React 19+](https://react.dev/)**: Frontend UI framework with hooks-based architecture and TypeScript integration
- **[Express](https://expressjs.com/)**: Backend API server with comprehensive error handling and middleware
- **[Redis](https://redis.io/)**: Game state persistence, atomic vote operations, and leaderboard management via Devvit
- **[Vite](https://vite.dev/)**: Lightning-fast build system with hot reloading for both client and server development
- **[Tailwind CSS](https://tailwindcss.com/)**: Mobile-first responsive styling with custom utilities for touch interactions
- **[TypeScript](https://www.typescriptlang.org/)**: Strict type checking across client, server, and shared code modules

### Architecture Highlights

- **Modular Effect System**: 25+ distinct visual effect implementations (shake, confetti, matrix, pixelate, etc.) with hardware acceleration
- **Real-time Synchronization**: Instant vote updates and effect synchronization via Devvit's realtime API and polling fallbacks
- **Anti-Repetition Algorithm**: Fisher-Yates shuffle with 40% law tracking ensures variety across 100+ unique laws
- **Mobile-First Design**: Responsive components with 44px touch targets and adaptive performance scaling
- **Error Recovery**: Comprehensive error handling with circuit breakers, automatic reconnection, and graceful degradation
- **Easter Egg Framework**: Extensible system for hidden features (Konami codes, time-based content, achievements)

### Key Components

**Client Architecture:**
- **App.tsx**: Main application orchestrator with game state management and realtime subscriptions
- **EffectEngine.tsx**: Sophisticated visual effects system with 25+ effect implementations
- **GameBoard.tsx**: Responsive layout manager with mobile-first design
- **LawCard.tsx**: Interactive voting cards with touch-optimized buttons and real-time animations
- **RoundTimer.tsx**: Circular SVG countdown timer with dynamic colors and mobile optimization
- **Custom Hooks**: useGameState, useVoting, useRealtime, useEffects for clean state management

**Server Architecture:**
- **GameStateManager**: Centralized game state with Redis persistence and atomic operations
- **RoundManager**: Round lifecycle management with seamless transitions
- **EffectManager**: Visual effect coordination and cleanup
- **LeaderboardManager**: Privacy-protected participant tracking with anonymized IDs
- **RealtimeManager**: Event broadcasting for synchronized multiplayer experience

**Shared Types & Utilities:**
- **Comprehensive TypeScript interfaces** for type-safe client-server communication
- **Game utilities** for law selection, effect management, and vote validation
- **Performance utilities** for mobile optimization and adaptive rendering

## Client Architecture & Components

### React Application Structure

The client is built as a modern React application with the following key components:

**Core Components:**

- **App.tsx**: Main application component with game state management and realtime subscriptions
- **SplashScreen.tsx**: Engaging welcome screen with animated parliament emoji and game instructions
- **GameBoard.tsx**: Main game layout with responsive design and effect integration
- **LawCard.tsx**: Interactive voting cards with touch-optimized buttons and real-time vote counts
- **RoundTimer.tsx**: Circular SVG countdown timer with dynamic colors and mobile optimization
- **EffectEngine.tsx**: Sophisticated visual effects system with 25+ effect implementations

**Specialized Components:**

- **ErrorBoundary.tsx**: React error boundary with graceful error handling and recovery options
- **ErrorRecovery.tsx**: User-friendly error recovery interface with retry mechanisms
- **NetworkStatus.tsx**: Connection monitoring with automatic reconnection and user feedback
- **LoadingSpinner.tsx**: Adaptive loading states with skeleton components for better UX
- **Leaderboard.tsx**: Optional participant tracking with privacy-focused design
- **MobileNotification.tsx**: Touch-friendly notification system with gesture support

**Custom Hooks:**

- **useGameState.ts**: Game state management with polling, caching, and error recovery
- **useVoting.ts**: Vote submission with duplicate prevention and rate limiting
- **useRealtime.ts**: Real-time event handling with automatic fallback to polling
- **useEffects.ts**: Effect lifecycle management with persistence across rounds
- **usePerformance.ts**: Device capability detection and adaptive performance scaling
- **useLeaderboard.ts**: Participant tracking with configurable privacy settings

### Advanced Effect System Architecture

#### Core EffectEngine Features

- **25+ Effect Types**: Complete visual transformation system with modular architecture
- **Dynamic Parameters**: Each effect supports customizable intensity, speed, colors, direction, and behavior patterns
- **Hardware Acceleration**: GPU-optimized CSS transforms, animations, and filters for 60fps performance
- **Cross-Platform Optimization**: Adaptive effect quality based on device capabilities and network conditions
- **Accessibility Compliance**: Full support for `prefers-reduced-motion` with graceful fallbacks
- **Memory Management**: Automatic cleanup, resource pooling, and lifecycle management prevents memory leaks
- **Runtime CSS Injection**: Dynamic stylesheet generation and DOM manipulation for complex effects

#### Effect Categories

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
- **Anti-Repetition Logic**: Fisher-Yates shuffle algorithm with 40% law tracking ensures variety across rounds
- **Cross-Round Persistence**: Effects maintain across round boundaries creating evolving visual landscapes
- **Leaderboard System**: Privacy-protected participant tracking with real-time vote statistics
- **Easter Egg System**: Hidden features, special interactions, and surprise elements for enhanced engagement

---

**Built with ❤️ for Reddit's Developer Platform**
