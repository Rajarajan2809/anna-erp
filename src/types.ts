export interface Project {
  id: string;
  name: string;
  description: string;
  techStack: string;
  status: "Planning" | "In Progress" | "Completed";
  createdAt: string;
}

export interface SchemaField {
  name: string;
  type: "String" | "Number" | "Boolean" | "Date" | "ObjectId" | "Array";
  required: boolean;
  unique: boolean;
}

export interface DatabaseSchema {
  id: string;
  name: string;
  fields: SchemaField[];
  createdAt: string;
}

export interface MemoryStats {
  totalMB: number;
  usedMB: number;
  freeMB: number;
  percentUsed: number;
}

export interface DatabaseState {
  totalProjects: number;
  totalSchemas: number;
  dbSize: number;
}

export interface EnvCheck {
  hasGeminiKey: boolean;
  hasAppUrl: boolean;
}

export interface ServerStats {
  uptime: string;
  platform: string;
  cpuModel: string;
  cpuCount: number;
  memory: MemoryStats;
  nodeVersion: string;
  envCheck: EnvCheck;
  databaseState: DatabaseState;
}

export interface MernUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  createdAt: string;
}

export interface ContributionRecord {
  id: string;
  userId: string;
  type: "credit" | "debit";
  amount: number;
  description: string;
  date: string;
}
