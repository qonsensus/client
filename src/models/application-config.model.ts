export interface ServerInstance {
  id: string;
  name: string;
  url: string;
  lastUsed: Date;
  createdAt: Date;
}

export interface ApplicationConfig {
  lastUpdated: Date;
  instances: ServerInstance[];
}
