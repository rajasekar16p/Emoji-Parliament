import { context, reddit } from '@devvit/web/server';

export const createPost = async () => {
  const { subredditName } = context;
  if (!subredditName) {
    throw new Error('subredditName is required');
  }

  return await reddit.submitCustomPost({
    splash: {
      // Splash Screen Configuration
      appDisplayName: '🏛️ Emoji Parliament',
      backgroundUri: 'default-splash.png',
      buttonLabel: '🗳️ Enter Parliament',
      description: 'Vote on ridiculous laws and watch democracy in action!',
      heading: 'Welcome to Emoji Parliament — The People Rule',
      appIconUri: 'default-icon.png',
    },
    postData: {
      gameState: 'initial',
      roundNumber: 1,
    },
    subredditName: subredditName,
    title: '🏛️ Emoji Parliament - Vote on Laws!',
  });
};
