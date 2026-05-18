import { StyleSheet, Text, View } from "react-native";

import type { AirQualityResult } from "@/types/airQuality";

type AirQualityCardProps = {
  result: AirQualityResult;
};

type NumericAirQualityKey =
  | "pm10"
  | "pm2_5"
  | "carbon_monoxide"
  | "nitrogen_dioxide"
  | "ozone";

type Indicator = {
  key: NumericAirQualityKey;
  label: string;
};

const INDICATORS: Indicator[] = [
  {
    key: "pm2_5",
    label: "PM2.5",
  },
  {
    key: "pm10",
    label: "PM10",
  },
  {
    key: "carbon_monoxide",
    label: "Tlenek węgla",
  },
  {
    key: "nitrogen_dioxide",
    label: "Dwutlenek azotu",
  },
  {
    key: "ozone",
    label: "Ozon",
  },
];

function formatValue(value: number | null | undefined, unit?: string): string {
  if (typeof value !== "number") {
    return "brak danych";
  }

  const roundedValue = Math.round(value * 10) / 10;

  return unit ? `${roundedValue} ${unit}` : String(roundedValue);
}

function getEuropeanAqiLabel(value?: number | null): string {
  if (typeof value !== "number") {
    return "Brak indeksu AQI";
  }

  if (value <= 20) return "Dobra jakość";
  if (value <= 40) return "Przeciętna jakość";
  if (value <= 60) return "Umiarkowana jakość";
  if (value <= 80) return "Zła jakość";
  if (value <= 100) return "Bardzo zła jakość";

  return "Ekstremalnie zła jakość";
}

export function AirQualityCard({ result }: AirQualityCardProps) {
  const europeanAqi = result.current.european_aqi;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.label}>{result.label}</Text>
          <Text style={styles.coordinates}>
            {result.coordinates.latitude.toFixed(4)},{" "}
            {result.coordinates.longitude.toFixed(4)}
          </Text>
        </View>

        <View style={styles.aqiBox}>
          <Text style={styles.aqiValue}>
            {typeof europeanAqi === "number" ? Math.round(europeanAqi) : "--"}
          </Text>
          <Text style={styles.aqiLabel}>EAQI</Text>
        </View>
      </View>

      <Text style={styles.summary}>{getEuropeanAqiLabel(europeanAqi)}</Text>

      <View style={styles.rows}>
        {INDICATORS.map((indicator) => (
          <View key={indicator.key} style={styles.row}>
            <Text style={styles.rowLabel}>{indicator.label}</Text>
            <Text style={styles.rowValue}>
              {formatValue(
                result.current[indicator.key],
                result.units[indicator.key],
              )}
            </Text>
          </View>
        ))}
      </View>

      {result.current.time ? (
        <Text style={styles.time}>Czas pomiaru: {result.current.time}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderRadius: 22,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    gap: 14,
    shadowColor: "#000000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
  },
  label: {
    fontSize: 19,
    fontWeight: "800",
    color: "#111827",
  },
  coordinates: {
    marginTop: 4,
    fontSize: 13,
    color: "#6b7280",
  },
  aqiBox: {
    minWidth: 72,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: "#eff6ff",
    alignItems: "center",
  },
  aqiValue: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1d4ed8",
  },
  aqiLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#2563eb",
  },
  summary: {
    fontSize: 15,
    fontWeight: "700",
    color: "#374151",
  },
  rows: {
    gap: 8,
  },
  row: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
  },
  rowLabel: {
    fontSize: 14,
    color: "#4b5563",
  },
  rowValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
    textAlign: "right",
    flexShrink: 1,
  },
  time: {
    fontSize: 12,
    color: "#6b7280",
  },
});
