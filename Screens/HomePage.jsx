import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useCallback, useEffect, useState } from "react";
import AllColors from "../assets/Colors";
import QaraCard from "../Components/qareCard";
import { getMostListenedQuraa, getQuraaByNationality } from "../assets/Apis/quraaApi";
import { SafeAreaView } from "react-native-safe-area-context";
import QuraaMostListened from "../Components/QuraaMostListened";
import Header from "../Components/Header";
import TodayRecitationCard from "../Components/TodayRecitationCard";
import OfflineState from "../Components/OfflineState";
import useBottomContentInset from "../Components/useBottomContentInset";

const NATIONALITY_EGYPT_ID = 4;
const NATIONALITY_SAUDI_ID = 1;
const NATIONALITY_SUDAN_ID = 7;

export default function HomeScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const bottomContentInset = useBottomContentInset({ hasTabBar: true });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false); 
  const [partialError, setPartialError] = useState(false);

  const [mostListenedQuraa, setmostListenedQuraa] = useState([]);
  const [egyptianQuraa, setEgyptianQuraa] = useState([]);
  const [saudiQuraa, setSaudiQuraa] = useState([]);
  const [sudaneseQuraa, setSudaneseQuraa] = useState([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(false); 
    setPartialError(false);

    try {
      const results = await Promise.allSettled([

        getMostListenedQuraa(),
        getQuraaByNationality(NATIONALITY_EGYPT_ID),
        getQuraaByNationality(NATIONALITY_SAUDI_ID),
        getQuraaByNationality(NATIONALITY_SUDAN_ID),
      ]);
      const setters = [setmostListenedQuraa, setEgyptianQuraa, setSaudiQuraa, setSudaneseQuraa];
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') setters[index](result.value);
      });
      const failed = results.filter(result => result.status === 'rejected').length;
      setError(failed === results.length);
      setPartialError(failed > 0 && failed < results.length);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const refreshHandler = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const renderEgyptianQari = useCallback(({ item }) => (
    <QuraaMostListened cardinfo={item} horizontal />
  ), []);

  const renderQari = useCallback(({ item }) => (
    <QaraCard cardinfo={item} horizontal facIconState={false} />
  ), []);

  return (
    <SafeAreaView edges={[]} style={{ flex: 1, backgroundColor: AllColors.BlackBackgroundColor }}>
      <ScrollView
        style={Styles.container}
        contentContainerStyle={{ paddingBottom: bottomContentInset }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />
        }
      >
        <Header />

        {loading ? (
          <View style={Styles.centerContainer}>
            <ActivityIndicator size="large" color={AllColors.greenColor} />
            <Text style={Styles.statusText}>جاري التحميل...</Text>
          </View>
        ) : error ? (
          <OfflineState onRetry={loadData} message="تعذر الاتصال بالإنترنت" />
        ) : (
          <>
            {partialError && <TouchableOpacity onPress={loadData}>
              <Text style={Styles.statusText}>تعذر تحميل بعض الأقسام. اضغط لإعادة المحاولة.</Text>
            </TouchableOpacity>}
            <TodayRecitationCard/>
            {mostListenedQuraa.length > 0 && (
              <View style={Styles.sectionContainer}>
                <View style={Styles.sectionHeaderRow}>
                  <TouchableOpacity>
                    {/* <Text style={Styles.showAllText}>عرض الكل</Text> */}
                  </TouchableOpacity>
                  <Text style={Styles.sectionTitle}>القرآء الأكثر استماع</Text>
                </View>
                <FlatList
                  data={mostListenedQuraa}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item, index) => `${item.id ?? index}`}
                  renderItem={renderEgyptianQari}
                  contentContainerStyle={{ paddingHorizontal: 8 }}
                />
              </View>
            )}

            {egyptianQuraa.length > 0 && (
              <View style={Styles.sectionContainer}>
                <View style={Styles.sectionHeaderRow}>
                  <TouchableOpacity>
                    {/* <Text style={Styles.showAllText}>عرض الكل</Text> */}
                  </TouchableOpacity>
                  <Text style={Styles.sectionTitle}>قراء مصريين</Text>
                </View>
                <FlatList
                  data={egyptianQuraa}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item, index) => `${item.id ?? index}`}
                  renderItem={renderQari}
                  contentContainerStyle={{ paddingHorizontal: 8 }}
                />
              </View>
            )}

            {saudiQuraa.length > 0 && (
              <View style={Styles.sectionContainer}>
                <View style={Styles.sectionHeaderRow}>
                  <TouchableOpacity>
                    {/* <Text style={Styles.showAllText}>عرض الكل</Text> */}
                  </TouchableOpacity>
                  <Text style={Styles.sectionTitle}>قراء سعوديين</Text>
                </View>
                <FlatList
                  data={saudiQuraa}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => `saudi-${item.id}`}
                  renderItem={renderQari}
                  contentContainerStyle={{ paddingHorizontal: 8 }}
                />
              </View>
            )}

            {/* قراء سودانيين */}
            {sudaneseQuraa.length > 0 && (
              <View style={Styles.sectionContainer}>
                <View style={Styles.sectionHeaderRow}>
                  <TouchableOpacity>
                    {/* <Text style={Styles.showAllText}>عرض الكل</Text> */}
                  </TouchableOpacity>
                  <Text style={Styles.sectionTitle}>قراء سودانيين</Text>
                </View>
                <FlatList
                  data={sudaneseQuraa}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => `sudan-${item.id}`}
                  renderItem={renderQari}
                  contentContainerStyle={{ paddingHorizontal: 8 }}
                />
              </View>
            )}

            {/* قراء فلسطينيين
            {palestinianQuraa.length > 0 && (
              <View style={Styles.sectionContainer}>
                <View style={Styles.sectionHeaderRow}>
                  <TouchableOpacity>
                    <Text style={Styles.showAllText}>عرض الكل</Text>
                  </TouchableOpacity>
                  <Text style={Styles.sectionTitle}>قراء فلسطينيين</Text>
                </View>
                <FlatList
                  data={palestinianQuraa}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => `palestine-${item.id}`}
                  renderItem={renderQari}
                  contentContainerStyle={{ paddingHorizontal: 8 }}
                />
              </View>
            )} */}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const Styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AllColors.BlackBackgroundColor,
    direction: "rtl",
  },
  sectionContainer: {
    marginTop: 20,
    marginBottom: 8,
  },
  sectionHeaderRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 10,
    marginTop: 10,
  },
  sectionTitle: {
    color: "white",
    fontSize: 18,
    fontFamily: "Cairo",
  },
  showAllText: {
    color: AllColors.greenColor,
    fontSize: 13,
    fontFamily: "Cairo",
  },
  listContainer: {
    paddingBottom: 20,
  },
  // الأنماط المضافة لحالات التحميل والخطأ
  centerContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 50,
  },
  statusText: {
    color: "white",
    fontSize: 16,
    fontFamily: "Cairo",
    marginTop: 12,
  },
  errorText: {
    color: "#ff6b6b",
    fontSize: 15,
    fontFamily: "Cairo",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 24,
  },
  retryButton: {
    backgroundColor: AllColors.greenColor,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "white",
    fontSize: 14,
    fontFamily: "Cairo",
    fontWeight: "bold",
  },
});
