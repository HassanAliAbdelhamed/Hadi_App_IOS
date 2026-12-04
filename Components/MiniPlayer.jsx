import React, { useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  useWindowDimensions,
  Modal,
  ScrollView,
  BackHandler,
} from "react-native";
import Slider from "@react-native-community/slider";
import { Ionicons, SimpleLineIcons } from "@expo/vector-icons";
import { useAudio } from "./audioContext";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

export default function MiniPlayer({ tabBarHeight = 65 }) {

  const navigate = useNavigation();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const coverSize = Math.min(width - 48, height * 0.38, 420);
  const audioContext = useAudio();

  // Safely destructure with defaults
  const {
    isPlaying = false,
    togglePlayPause = () => { },
    currentAudio = false,
    currentInfo = null,
    position = 0,
    duration = 0,
    seekTo = () => { },
    isExpanded = false,
    setIsExpanded = () => { },
  } = audioContext || {};

  // Handle back button press when full screen is open
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (isExpanded) {
        setIsExpanded(false);
        return true; // Prevent default back behavior
      }
      return false; // Allow default back behavior
    });

    return () => backHandler.remove();
  }, [isExpanded, setIsExpanded]);

  if (!currentAudio || !currentInfo) return null;

  const { qareID, title, image, qaree } = currentInfo;

  const toggleExpand = () => setIsExpanded(!isExpanded);

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours}:${minutes < 10 ? "0" : ""}${minutes}:${remainingSeconds < 10 ? "0" : ""}${remainingSeconds}`;
    } else {
      return `${minutes}:${remainingSeconds < 10 ? "0" : ""}${remainingSeconds}`;
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={!isExpanded ? toggleExpand : undefined}
      style={[
        styles.container,
        !isExpanded && { bottom: tabBarHeight + insets.bottom },
      ]}
    >
      {isExpanded ? (
        <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setIsExpanded(false)}>
        <SafeAreaProvider>
        <SafeAreaView style={styles.modalSurface}>
        <ScrollView contentContainerStyle={styles.fullContainer}>
          {/* زر الرجوع */}
          <TouchableOpacity accessibilityLabel="إغلاق المشغل" accessibilityRole="button" style={styles.backButton} onPress={toggleExpand}>
            <SimpleLineIcons name="arrow-down" size={30} color="white" />
          </TouchableOpacity>

          {/* عنوان السورة واسم القارئ */}
          <View style={styles.header}>
            <Text style={styles.fullTitle}>{title}</Text>
            <Text style={styles.subTitle}>{qaree}</Text>
          </View>

          {/* صورة الغلاف */}
          <Image source={{ uri: image }} style={[styles.fullCover, { width: coverSize, height: coverSize }]} />

          {/* شريط التمرير */}
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={duration}
            value={position}
            onSlidingComplete={seekTo}
            minimumTrackTintColor="#1DB954"
            maximumTrackTintColor="#888"
            thumbTintColor="#1DB954"
            // RTL support - reverse the slider direction
            inverted={true}
            disabled={currentInfo.isLiveStream || duration <= 0}
            accessibilityLabel="موضع التشغيل"
          />

          {/* الوقت */}
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>{formatTime(position)}</Text>
            <Text style={styles.timeText}>{currentInfo.isLiveStream ? 'مباشر' : formatTime(duration)}</Text>
          </View>

          {/* أزرار التحكم */}
          <View style={styles.buttonRow}>

            <TouchableOpacity accessibilityLabel="رجوع عشر ثوانٍ" disabled={currentInfo.isLiveStream} onPress={() => seekTo(position - 10)}>
              <Ionicons name="play-forward" size={40} color="white" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.playButton}
              onPress={togglePlayPause}
              accessibilityLabel={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
            >
              <Ionicons
                name={isPlaying ? "pause" : "play"}
                size={40}
                color="white"
              />
            </TouchableOpacity>

            <TouchableOpacity accessibilityLabel="تقديم عشر ثوانٍ" disabled={currentInfo.isLiveStream} onPress={() => seekTo(position + 10)}>
              <Ionicons name="play-back" size={40} color="white" />
            </TouchableOpacity>


          </View>
        </ScrollView>
        </SafeAreaView>
        </SafeAreaProvider>
        </Modal>
      ) : (
        <View style={styles.miniContent} className="w-full">

          <View style={styles.left}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.PressableImage}
            onPress={() => {
              qaree !== "مباشر" &&
                qareID != null && navigate.navigate("qarePage", { id: qareID });
            }}
          >
            <Image source={{ uri: image }} style={styles.cover} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              togglePlayPause();
            }}
            style={styles.iconWrapper}
          >
            <Ionicons
              name={isPlaying ? "pause" : "play"}
              size={26}
              color="white"
            />
          </TouchableOpacity>

        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    width: '100%',
    backgroundColor: "#1c1c1c",
    borderTopColor: "#333",
    borderTopWidth: 1,
    zIndex: 100,
  },
  modalSurface: { flex: 1, backgroundColor: '#27292f' },

  miniContent: {
    position: "relative",
    paddingVertical: 1,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    display: "flex",
    backgroundColor: "#27292f",
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderWidth: 1,
    borderStyle: "solid",
    borderTopColor: "#639c6d",
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    // flex: 1,
    gap: 12,
  },
  cover: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: "#639c6d",
    borderStyle: "solid",
  },
  PressableImage: {
    position: "absolute",
    width: 40,
    top: -25,
    left: '45%',
    marginHorizontal: 8,
  },
  title: {
    color: "white",
    fontSize: 14,
    flexShrink: 1,
    fontFamily: "Cairo",
  },
  iconWrapper: {
    padding: 8,
  },
  fullContainer: {
    flexGrow: 1,
    backgroundColor: "#27292f",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
  backButton: {
    alignSelf: 'flex-end',
    marginBottom: 8,
    zIndex: 10,
    backgroundColor: "#27292f",
    borderRadius: 30,
    padding: 8,
    // borderRadius
  },
  header: {
    alignItems: "center",
    marginBottom: 20,
  },
  fullTitle: {
    color: "white",
    fontSize: 28,
    textAlign: "center",
    marginBottom: 8,
    fontFamily: "Noto",
  },
  subTitle: {
    color: "#ccc",
    fontSize: 18,
    fontFamily: "Cairo",
    textAlign: "center",
  },
  fullCover: {
    borderRadius: 20,
    marginBottom: 30,
    alignSelf: "center",
  },
  slider: {
    width: "100%",
    height: 40,
    marginTop: 30,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: -10,
    marginBottom: 10,
  },
  timeText: {
    color: "#bbb",
    fontSize: 14,
    fontFamily: "Cairo",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginTop: 20,
  },
  playButton: {
    backgroundColor: "#1DB954",
    borderRadius: 50,
    padding: 20,
  },
});
