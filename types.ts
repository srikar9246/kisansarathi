
export interface AgriTool {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;
  angle: number;
}

export interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  soilMoisture: number;
}
