export interface TelemetryData {
  waterPercentage: number;
  uncleanedValue?: string; // Raw payload data
  lastUpdated: string | null;
  timestamp: Date | null;
  isSimulated: boolean;
  channelName: string;
  fieldLabel: string;
  sensorDistanceCm: number; // calculated distance (e.g. 400cm max height height sensor)
  waterVolumeLitres: number; // calculated volume (e.g. 5000L tank capacity)
}

export type TankStatusType = 'low' | 'normal' | 'full';

export interface AlertLog {
  id: string;
  type: 'warning' | 'info' | 'success';
  message: string;
  timestamp: Date;
  read: boolean;
}

export type SidebarTab = 'dashboard' | 'cloud' | 'alerts';
