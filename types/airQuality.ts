export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type AirQualityCurrent = {
  time?: string;
  interval?: number;
  pm10?: number | null;
  pm2_5?: number | null;
  carbon_monoxide?: number | null;
  nitrogen_dioxide?: number | null;
  ozone?: number | null;
  european_aqi?: number | null;
};

export type AirQualityUnits = Partial<Record<keyof AirQualityCurrent, string>>;

export type AirQualityApiResponse = {
  latitude: number;
  longitude: number;
  timezone?: string;
  current?: AirQualityCurrent;
  current_units?: AirQualityUnits;
};

export type AirQualityResult = {
  label: string;
  coordinates: Coordinates;
  current: AirQualityCurrent;
  units: AirQualityUnits;
  fetchedAt: string;
};

export type City = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
};
