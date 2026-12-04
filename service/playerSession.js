import TrackPlayer, { Capability } from 'react-native-track-player';

let setupPromise;
let mutationTail = Promise.resolve();
let generation = 0;

export function beginPlaybackGeneration() {
  return ++generation;
}

export function getPlaybackGeneration() {
  return generation;
}

export function isCurrentGeneration(value) {
  return value === generation;
}

// Queue replacement and background queue additions must never interleave.
export function runPlayerMutation(operation) {
  const result = mutationTail.then(operation);
  mutationTail = result.catch(() => {});
  return result;
}

export function ensurePlayerReady() {
  if (!setupPromise) {
    setupPromise = (async () => {
      try {
        await TrackPlayer.getActiveTrack();
      } catch {
        try {
          await TrackPlayer.setupPlayer({ autoHandleInterruptions: true });
        } catch (error) {
          if (error.code !== 'player_already_initialized') throw error;
        }
      }
      await TrackPlayer.updateOptions({
        capabilities: [
          Capability.Play, Capability.Pause, Capability.Stop, Capability.SeekTo,
          Capability.SkipToNext, Capability.SkipToPrevious,
        ],
        compactCapabilities: [Capability.Play, Capability.Pause, Capability.SkipToNext],
        android: { appKilledPlaybackBehavior: 'continue-playback' },
      });
    })().catch((error) => {
      setupPromise = undefined;
      throw error;
    });
  }
  return setupPromise;
}
