export interface ChannelConfig {
  id: 1 | 2 | 3 | 4;
  label: "CH1" | "CH2" | "CH3" | "CH4";
  color: string;
  enabled: boolean;
  signalId: string;
  voltDiv: number;
  coupling: "DC" | "AC";
  offsetDiv: number;
}

export interface TriggerConfig {
  channel: 1 | 2 | 3 | 4;
  edge: "rising" | "falling";
  levelV: number;
}

export interface SavedCapture {
  id: string;
  timestamp: string;
  vehicleId: string;
  timeDivMs: number;
  channels: { label: string; signalId: string; voltDiv: number }[];
  pngDataUrl: string;
}

export const DEFAULT_CHANNELS: ChannelConfig[] = [
  { id: 1, label: "CH1", color: "#38bdf8", enabled: true, signalId: "ckp", voltDiv: 2, coupling: "DC", offsetDiv: 1.5 },
  { id: 2, label: "CH2", color: "#facc15", enabled: true, signalId: "cmp", voltDiv: 2, coupling: "DC", offsetDiv: -1.5 },
  { id: 3, label: "CH3", color: "#34d399", enabled: false, signalId: "tps", voltDiv: 1, coupling: "DC", offsetDiv: 0 },
  { id: 4, label: "CH4", color: "#fb7185", enabled: false, signalId: "can_diff", voltDiv: 1, coupling: "DC", offsetDiv: -2 },
];
