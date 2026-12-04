// context/audioContext.js
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import TrackPlayer, {
  useProgress,
  State,
  usePlaybackState,
  Event,
  useTrackPlayerEvents,
} from "react-native-track-player";

import { Alert } from 'react-native';
import { ensurePlayerReady } from '../service/playerSession';

const AudioContext = createContext();
const PLAYER_EVENTS = [Event.PlaybackActiveTrackChanged, Event.PlaybackError];

export const AudioProvider = ({ children }) => {
  const [playerReady, setPlayerReady] = useState(false);
  const playbackState = usePlaybackState();
  const [currentInfo, setCurrentInfo] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const progress = useProgress();


  const updateCurrentInfo = useCallback((track) => {
    if (!track) {
      setCurrentInfo(null);
      return;
    }

    setCurrentInfo({
      id: track.id,
      qareID: track.qId,
      rwayahID: track.rwayahId,
      title: track.title,
      image: track.artwork,
      qaree: track.artist,
      isLiveStream: Boolean(track.isLiveStream),
    });
  }, []);

  useEffect(() => {
    let active = true;
    ensurePlayerReady()
      .then(() => { if (active) setPlayerReady(true); })
      .catch((error) => console.warn('Audio initialization failed:', error.message));
    return () => { active = false; };
  }, []);

  useTrackPlayerEvents(PLAYER_EVENTS, (event) => {
    if (event.type === Event.PlaybackError) {
      Alert.alert('تعذر تشغيل الصوت', 'تعذر تحميل التلاوة. تحقق من اتصال الإنترنت ثم حاول مرة أخرى.');
      return;
    }
    updateCurrentInfo(event.track);
  });

  // Fetch current track info when player is ready
  useEffect(() => {
    if (!playerReady) return;

    const fetchTrack = async () => {
      try {
        // RNTP v5: use getActiveTrack() instead of deprecated getCurrentTrack()
        const track = await TrackPlayer.getActiveTrack();
        if (track) {
          updateCurrentInfo(track);
        }
      } catch (e) {
        console.warn("Error fetching current track:", e.message);
      }
    };

    fetchTrack();
  }, [playerReady, updateCurrentInfo]);

  const togglePlayPause = useCallback(async () => {
    try {
      await ensurePlayerReady();
      if (playbackState?.state === State.Playing) {
        await TrackPlayer.pause();
      } else {
        if (playbackState?.state === State.Error) await TrackPlayer.retry();
        await TrackPlayer.play();
      }
    } catch (e) {
      console.warn("Error toggling play/pause:", e.message);
    }
  }, [playbackState?.state]);

  const seekTo = useCallback(async (value) => {
    try {
      if (currentInfo?.isLiveStream || !Number.isFinite(value)) return;
      const limit = progress.duration > 0 ? progress.duration : Math.max(0, value);
      await TrackPlayer.seekTo(Math.min(limit, Math.max(0, value)));
    } catch (e) {
      console.warn("Error seeking:", e.message);
    }
  }, [currentInfo?.isLiveStream, progress.duration]);

  const isPlaying = playbackState?.state === State.Playing;
  const contextValue = useMemo(() => ({
    isPlaying,
    togglePlayPause,
    currentAudio: currentInfo !== null,
    currentInfo,
    position: progress.position,
    duration: progress.duration,
    seekTo,
    isExpanded,
    setIsExpanded,
  }), [
    isPlaying,
    togglePlayPause,
    currentInfo,
    progress.position,
    progress.duration,
    seekTo,
    isExpanded,
  ]);

  return (
    <AudioContext.Provider value={contextValue}>
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) {
    console.warn("useAudio must be used within AudioProvider");
    return {
      isPlaying: false,
      togglePlayPause: () => { },
      currentAudio: false,
      currentInfo: null,
      position: 0,
      duration: 0,
      seekTo: () => { },
      isExpanded: false,
      setIsExpanded: () => { },
    };
  }
  return context;
};
