export interface ServerInstance {
  id: string;
  name: string;
  url: string;
  lastUsed: number;
  createdAt: number;
}

export interface ApplicationConfig {
  lastUpdated: number;
  authToken: string;
  instances: ServerInstance[];
}
