import TrackPlayer from "react-native-track-player";
import { Alert } from 'react-native';
import { enqueueUpcomingSurahs } from "../service/surahPlayback";
import {
  beginPlaybackGeneration, ensurePlayerReady, isCurrentGeneration, runPlayerMutation,
} from '../service/playerSession';

export default async function playTrack({
  swaraId,
  qareId,
  rwayahId,
  rwayahName,
  surahNumber,
  audioBaseUrl,
  audioSrc,
  image,
  SwaraTitle,
  QareTitle,
}) {
  const generation = beginPlaybackGeneration();
  try {
    if (!audioSrc || swaraId == null) {
      throw new Error('Missing audio URL or surah ID');
    }

    await ensurePlayerReady();

    const currentTrack = {
      id: swaraId,
      qId: qareId,
      rwayahId,
      rwayahName,
      surahNumber: surahNumber ?? swaraId,
      audioBaseUrl,
      url: audioSrc,
      title: SwaraTitle,
      artist: QareTitle,
      artwork: image,
      isLiveStream: QareTitle === 'مباشر',
    };

    const started = await runPlayerMutation(async () => {
      if (!isCurrentGeneration(generation)) return false;
      await TrackPlayer.reset();
      if (!isCurrentGeneration(generation)) return false;
      await TrackPlayer.add([currentTrack]);
      if (!isCurrentGeneration(generation)) return false;
      await TrackPlayer.play();
      return true;
    });
    if (!started) return false;

    if (qareId != null) {
      enqueueUpcomingSurahs(currentTrack, generation).catch((error) => {
        console.warn("Error queueing upcoming Surahs:", error.message);
      });
    }
    return true;
  } catch (e) {
    console.warn("Error playing audio:", e.message);
    if (isCurrentGeneration(generation)) {
      Alert.alert('تعذر تشغيل الصوت', 'تحقق من اتصال الإنترنت ثم حاول تشغيل التلاوة مرة أخرى.');
    }
    return false;
  }
}
