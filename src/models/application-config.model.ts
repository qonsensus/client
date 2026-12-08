export interface ServerInstance {
  id: string;
  name: string;
  url: string;
  lastUsed: string;
  createdAt: string;
}

export interface ApplicationConfig {
  lastUpdated: Date;
  instances: ServerInstance[];
}
