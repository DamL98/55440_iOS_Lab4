import type {
    AirQualityApiResponse,
    AirQualityResult,
    Coordinates,
} from "@/types/airQuality";

const API_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";

const CURRENT_PARAMETERS = [
  "pm10",
  "pm2_5",
  "carbon_monoxide",
  "nitrogen_dioxide",
  "ozone",
  "european_aqi",
].join(",");

export class NoAirQualityDataError extends Error {
  constructor() {
    super("Brak danych jakości powietrza dla tej lokalizacji.");
    this.name = "NoAirQualityDataError";
  }
}

function hasAnyUsefulData(data: AirQualityApiResponse): boolean {
  const current = data.current;

  if (!current) {
    return false;
  }

  return [
    current.pm10,
    current.pm2_5,
    current.carbon_monoxide,
    current.nitrogen_dioxide,
    current.ozone,
    current.european_aqi,
  ].some((value) => typeof value === "number");
}

export async function fetchAirQuality(
  coordinates: Coordinates,
  label: string,
): Promise<AirQualityResult> {
  const params = new URLSearchParams({
    latitude: String(coordinates.latitude),
    longitude: String(coordinates.longitude),
    current: CURRENT_PARAMETERS,
    timezone: "auto",
  });

  const response = await fetch(`${API_URL}?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Nie udało się pobrać danych z API.");
  }

  const data = (await response.json()) as AirQualityApiResponse;

  if (!hasAnyUsefulData(data)) {
    throw new NoAirQualityDataError();
  }

  return {
    label,
    coordinates,
    current: data.current ?? {},
    units: data.current_units ?? {},
    fetchedAt: new Date().toISOString(),
  };
}
