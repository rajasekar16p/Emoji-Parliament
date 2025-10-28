import { useEffect, useRef, useCallback } from 'react';
import { context } from '@devvit/web/client';
import { getUserFriendlyErrorMessage } from '../utils/errorHandling';
import type { 
  RealtimeEvent, 
  VoteUpdateEvent, 
  RoundEndEvent, 
  RoundStartEvent, 
  GameStateUpdateEvent,
  RoundTimerEvent,
  EffectUpdateEvent 
} from '../../shared/types/realtime';

interface RealtimeCallbacks {
  onVoteUpdate?: (event: VoteUpdateEvent) => void;
  onRoundEnd?: (event: RoundEndEvent) => void;
  onRoundStart?: (event: RoundStartEvent) => void;
  onGameStateUpdate?: (event: GameStateUpdateEvent) => void;
  onTimerUpdate?: (event: RoundTimerEvent) => void;
  onEffectUpdate?: (event: EffectUpdateEvent) => void;
  onError?: (error: string) => void;
  onConnectionChange?: (connected: boolean) => void;
}

export const useRealtime = (callbacks: RealtimeCallbacks) => {
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;
  const isConnectedRef = useRef(false);

  const handleRealtimeEvent = useCallback((event: any) => {
    try {
      // Validate event structure
      if (!event || typeof event !== 'object' || !event.type) {
        console.warn('Invalid realtime event received:', event);
        return;
      }

      const realtimeEvent = event as RealtimeEvent;

      switch (realtimeEvent.type) {
        case 'vote_update':
          callbacks.onVoteUpdate?.(realtimeEvent);
          break;
          
        case 'round_end':
          callbacks.onRoundEnd?.(realtimeEvent);
          break;
          
        case 'round_start':
          callbacks.onRoundStart?.(realtimeEvent);
          break;
          
        case 'game_state_update':
          callbacks.onGameStateUpdate?.(realtimeEvent);
          break;
          
        case 'round_timer':
          callbacks.onTimerUpdate?.(realtimeEvent);
          break;
          
        case 'effect_update':
          callbacks.onEffectUpdate?.(realtimeEvent);
          break;
          
        default:
          console.warn('Unknown realtime event type:', realtimeEvent.type);
      }
    } catch (error) {
      console.error('Error handling realtime event:', error);
      callbacks.onError?.('Failed to process realtime update');
    }
  }, [callbacks]);

  const connectToRealtime = useCallback(() => {
    try {
      // Check if realtime is available in context
      if (!context || !('realtime' in context) || !context.realtime) {
        console.warn('Realtime not available in context');
        callbacks.onError?.('Real-time updates not available');
        return;
      }

      // Subscribe to game events
      const unsubscribe = (context as any).realtime.subscribe('game_events', handleRealtimeEvent);
      unsubscribeRef.current = unsubscribe;
      
      isConnectedRef.current = true;
      reconnectAttemptsRef.current = 0; // Reset retry count on successful connection
      callbacks.onConnectionChange?.(true);
      
      console.log('Connected to realtime game events');
      
    } catch (error) {
      console.error('Error connecting to realtime:', error);
      isConnectedRef.current = false;
      callbacks.onConnectionChange?.(false);
      
      const friendlyMessage = getUserFriendlyErrorMessage(error instanceof Error ? error : new Error(String(error)));
      callbacks.onError?.(friendlyMessage);
      
      // Attempt to reconnect with exponential backoff
      if (reconnectAttemptsRef.current < maxReconnectAttempts) {
        const retryDelay = Math.pow(2, reconnectAttemptsRef.current) * 1000; // 1s, 2s, 4s, 8s, 16s
        reconnectAttemptsRef.current++;
        
        console.log(`Attempting to reconnect to realtime in ${retryDelay}ms (attempt ${reconnectAttemptsRef.current}/${maxReconnectAttempts})`);
        
        reconnectTimeoutRef.current = setTimeout(() => {
          connectToRealtime();
        }, retryDelay);
      } else {
        console.error('Max reconnection attempts reached');
        callbacks.onError?.('Unable to establish real-time connection after multiple attempts');
      }
    }
  }, [handleRealtimeEvent, callbacks]);

  const disconnect = useCallback(() => {
    if (unsubscribeRef.current) {
      try {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
        isConnectedRef.current = false;
        callbacks.onConnectionChange?.(false);
        console.log('Disconnected from realtime');
      } catch (error) {
        console.error('Error disconnecting from realtime:', error);
      }
    }

    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
  }, [callbacks]);

  // Manual reconnection function
  const reconnect = useCallback(() => {
    disconnect();
    reconnectAttemptsRef.current = 0; // Reset retry count for manual reconnection
    connectToRealtime();
  }, [disconnect, connectToRealtime]);

  // Connection health check
  const checkConnection = useCallback(() => {
    return isConnectedRef.current;
  }, []);

  // Set up realtime connection
  useEffect(() => {
    connectToRealtime();

    // Cleanup on unmount
    return () => {
      disconnect();
    };
  }, [connectToRealtime, disconnect]);

  // Periodic connection health check
  useEffect(() => {
    const healthCheckInterval = setInterval(() => {
      if (!isConnectedRef.current && reconnectAttemptsRef.current < maxReconnectAttempts) {
        console.log('Connection health check failed, attempting reconnection...');
        connectToRealtime();
      }
    }, 15000); // Check every 15 seconds

    return () => clearInterval(healthCheckInterval);
  }, [connectToRealtime]);

  return {
    reconnect,
    disconnect,
    checkConnection,
    isConnected: isConnectedRef.current,
  };
};
