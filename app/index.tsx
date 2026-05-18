import * as Location from "expo-location";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AirQualityCard } from "@/components/AirQualityCard";
import { StatusMessage } from "@/components/StatusMessage";
import { CITIES } from "@/constants/cities";
import { fetchAirQuality, NoAirQualityDataError } from "@/lib/airQualityApi";
import type { AirQualityResult, City } from "@/types/airQuality";

type LocationStatus =
  | "idle"
  | "loading"
  | "ready"
  | "permission-denied"
  | "no-data"
  | "error";

export default function HomeScreen() {
  const [locationStatus, setLocationStatus] = useState<LocationStatus>("idle");
  const [locationResult, setLocationResult] = useState<AirQualityResult | null>(
    null,
  );
  const [locationError, setLocationError] = useState<string | null>(null);

  const [selectedCity, setSelectedCity] = useState<City>(CITIES[0]);
  const [cityResult, setCityResult] = useState<AirQualityResult | null>(null);
  const [cityLoading, setCityLoading] = useState(false);
  const [cityError, setCityError] = useState<string | null>(null);

  const [refreshing, setRefreshing] = useState(false);

  const loadCurrentLocationAirQuality = useCallback(
    async (showLoader = true) => {
      if (showLoader) {
        setLocationStatus("loading");
      }

      setLocationError(null);

      try {
        const permission = await Location.requestForegroundPermissionsAsync();

        if (permission.status !== Location.PermissionStatus.GRANTED) {
          setLocationStatus("permission-denied");
          setLocationResult(null);
          return;
        }

        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        const result = await fetchAirQuality(
          {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
          "Twoja lokalizacja",
        );

        setLocationResult(result);
        setLocationStatus("ready");
      } catch (error) {
        setLocationResult(null);

        if (error instanceof NoAirQualityDataError) {
          setLocationStatus("no-data");
          setLocationError(error.message);
          return;
        }

        setLocationStatus("error");
        setLocationError(
          "Wystąpił problem z pobraniem lokalizacji lub danych jakości powietrza.",
        );
      }
    },
    [],
  );

  const loadCityAirQuality = useCallback(async (city: City) => {
    setCityLoading(true);
    setCityError(null);

    try {
      const result = await fetchAirQuality(
        {
          latitude: city.latitude,
          longitude: city.longitude,
        },
        city.name,
      );

      setCityResult(result);
    } catch (error) {
      setCityResult(null);

      if (error instanceof NoAirQualityDataError) {
        setCityError("Brak danych jakości powietrza dla wybranego miasta.");
      } else {
        setCityError("Nie udało się pobrać danych dla wybranego miasta.");
      }
    } finally {
      setCityLoading(false);
    }
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);

    await Promise.all([
      loadCurrentLocationAirQuality(false),
      loadCityAirQuality(selectedCity),
    ]);

    setRefreshing(false);
  }, [loadCurrentLocationAirQuality, loadCityAirQuality, selectedCity]);

  useEffect(() => {
    void loadCurrentLocationAirQuality();
  }, [loadCurrentLocationAirQuality]);

  useEffect(() => {
    void loadCityAirQuality(selectedCity);
  }, [loadCityAirQuality, selectedCity]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Jakość powietrza</Text>
          <Text style={styles.subtitle}>
            Aplikacja pobiera Twoją lokalizację GPS i pokazuje aktualne
            wskaźniki jakości powietrza.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lokalizacja użytkownika</Text>

          {locationStatus === "loading" || locationStatus === "idle" ? (
            <View style={styles.loader}>
              <ActivityIndicator size="large" />
              <Text style={styles.loaderText}>Pobieranie danych...</Text>
            </View>
          ) : null}

          {locationStatus === "permission-denied" ? (
            <StatusMessage
              title="Brak uprawnień do lokalizacji"
              message="Nadaj aplikacji dostęp do lokalizacji w ustawieniach telefonu i odśwież widok."
            />
          ) : null}

          {locationStatus === "no-data" ? (
            <StatusMessage
              title="Brak danych dla lokalizacji"
              message={
                locationError ?? "API nie zwróciło danych dla tego miejsca."
              }
            />
          ) : null}

          {locationStatus === "error" ? (
            <StatusMessage
              title="Błąd połączenia"
              message={locationError ?? "Spróbuj ponownie później."}
            />
          ) : null}

          {locationStatus === "ready" && locationResult ? (
            <AirQualityCard result={locationResult} />
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Porównanie z wybranym miastem</Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.cityList}
          >
            {CITIES.map((city) => {
              const isActive = city.id === selectedCity.id;

              return (
                <Pressable
                  key={city.id}
                  onPress={() => setSelectedCity(city)}
                  style={[
                    styles.cityButton,
                    isActive && styles.cityButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.cityButtonText,
                      isActive && styles.cityButtonTextActive,
                    ]}
                  >
                    {city.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {cityLoading ? (
            <View style={styles.loader}>
              <ActivityIndicator />
              <Text style={styles.loaderText}>Pobieranie miasta...</Text>
            </View>
          ) : null}

          {cityError ? (
            <StatusMessage
              title="Problem z danymi miasta"
              message={cityError}
            />
          ) : null}

          {!cityLoading && cityResult ? (
            <AirQualityCard result={cityResult} />
          ) : null}
        </View>

        <Text style={styles.footer}>
          Odśwież widok przeciągając ekran w dół.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  content: {
    padding: 20,
    gap: 24,
  },
  header: {
    gap: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: "900",
    color: "#111827",
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: "#4b5563",
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
  },
  loader: {
    padding: 20,
    borderRadius: 18,
    backgroundColor: "#ffffff",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  loaderText: {
    fontSize: 14,
    color: "#4b5563",
  },
  cityList: {
    gap: 8,
    paddingVertical: 2,
  },
  cityButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  cityButtonActive: {
    backgroundColor: "#111827",
    borderColor: "#111827",
  },
  cityButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#374151",
  },
  cityButtonTextActive: {
    color: "#ffffff",
  },
  footer: {
    textAlign: "center",
    color: "#6b7280",
    fontSize: 13,
    paddingBottom: 20,
  },
});
