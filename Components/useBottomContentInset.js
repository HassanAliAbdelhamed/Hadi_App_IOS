import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAudio } from "./audioContext";

// Collapsed MiniPlayer bar height plus a little breathing room.
const MINI_PLAYER_SPACE = 72;

/**
 * Bottom padding for scrollable content so the last item is never hidden
 * behind the MiniPlayer or the home indicator.
 *
 * Pass `hasTabBar: true` on tab screens: the tab bar already covers the
 * bottom safe-area inset there.
 */
export default function useBottomContentInset({ hasTabBar = false, extra = 16 } = {}) {
  const insets = useSafeAreaInsets();
  const { currentAudio, currentInfo } = useAudio() || {};
  const isMiniPlayerVisible = Boolean(currentAudio && currentInfo);

  return (hasTabBar ? 0 : insets.bottom) + (isMiniPlayerVisible ? MINI_PLAYER_SPACE : 0) + extra;
}
