import { context, reddit } from '@devvit/web/server';

export const createPost = async () => {
  const { subredditName } = context;
  if (!subredditName) {
    throw new Error('subredditName is required');
  }

  // Generate a random session number for uniqueness
  const sessionNumber = Math.floor(Math.random() * 1000) + 1;

  // Create dynamic descriptions based on time of day
  const hour = new Date().getHours();
  let timeBasedDescription = '';
  let sessionEmoji = '';

  if (hour < 12) {
    timeBasedDescription = 'Morning Parliamentary Session';
    sessionEmoji = '🌅';
  } else if (hour < 17) {
    timeBasedDescription = 'Afternoon Legislative Assembly';
    sessionEmoji = '☀️';
  } else {
    timeBasedDescription = 'Evening Democracy Forum';
    sessionEmoji = '🌆';
  }

  // Fun random elements for variety
  const chaosLevels = [
    { level: 'Mild Chaos', emoji: '😊' },
    { level: 'Moderate Mayhem', emoji: '🤪' },
    { level: 'Complete Pandemonium', emoji: '🤯' },
    { level: 'Organized Anarchy', emoji: '🧐' },
    { level: 'Delightful Disorder', emoji: '🎭' },
  ];
  const chaosIndex = Math.max(
    0,
    Math.min(chaosLevels.length - 1, Math.floor(Math.random() * chaosLevels.length))
  );
  const currentChaos = chaosLevels[chaosIndex]!;

  // Dynamic motivational phrases
  const motivationalPhrases = [
    'Your vote shapes emoji civilization!',
    'Democracy needs your voice!',
    'Every vote counts in Parliament!',
    'Join the democratic revolution!',
    'The most entertaining legislature ever!',
  ];
  const phraseIndex = Math.max(
    0,
    Math.min(motivationalPhrases.length - 1, Math.floor(Math.random() * motivationalPhrases.length))
  );
  const randomPhrase = motivationalPhrases[phraseIndex]!;

  return await reddit.submitCustomPost({
    splash: {
      // Custom Splash Screen Configuration for Emoji Parliament
      appDisplayName: '🏛️ Emoji Parliament',
      // Use the existing PNG icon to avoid MIME type issues
      appIconUri: 'default-icon.png',
      // Keep the default background but optimize text for visibility
      backgroundUri: 'default-splash.png',
      // Short, action-oriented button label
      buttonLabel: `${sessionEmoji} ENTER PARLIAMENT`,
      // Very short, high-contrast description for maximum readability
      description: `${currentChaos.emoji} ${currentChaos.level} Expected!\n\n${randomPhrase}`,
      // Short, punchy heading that stands out
      heading: 'DEMOCRACY AWAITS',
    },
    postData: {
      gameState: 'initial',
      roundNumber: 1,
      sessionNumber,
      createdAt: Date.now(),
      chaosLevel: currentChaos.level,
      timeOfDay: timeBasedDescription,
      motivationalPhrase: randomPhrase,
      sessionEmoji,
    },
    subredditName,
    title: `${sessionEmoji} ${timeBasedDescription} #${sessionNumber} - ${currentChaos.level} Expected! 🏛️`,
  });
};
