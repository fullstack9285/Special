import {
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
} from '@microsoft/signalr';

export type HubName = 'live-class' | 'notifications';

export interface ConnectionOptions {
  queryParams?: Record<string, string>;
  onReconnecting?: () => void;
  onReconnected?: () => void;
  onClose?: (error?: Error) => void;
}

export interface SignalRManager {
  connect(hub: HubName, options?: ConnectionOptions): Promise<HubConnection>;
  disconnect(hub: HubName): Promise<void>;
  getConnection(hub: HubName): HubConnection | null;
}

const HUB_URLS: Record<HubName, string> = {
  'live-class': '/hubs/live-class',
  notifications: '/hubs/notifications',
};

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

function getBaseUrl(): string {
  // Strip trailing /api if present (api.ts appends it, but hubs are at root)
  return BASE_URL.replace(/\/api\/?$/, '');
}

function createSignalRManager(): SignalRManager {
  const connections = new Map<HubName, HubConnection>();

  async function connect(
    hub: HubName,
    options?: ConnectionOptions
  ): Promise<HubConnection> {
    const existing = connections.get(hub);
    if (existing && existing.state !== HubConnectionState.Disconnected) {
      return existing;
    }

    const baseUrl = getBaseUrl();
    let url = `${baseUrl}${HUB_URLS[hub]}`;

    if (options?.queryParams) {
      const params = new URLSearchParams(options.queryParams).toString();
      url += `?${params}`;
    }

    const connection = new HubConnectionBuilder()
      .withUrl(url, {
        accessTokenFactory: () => {
          return localStorage.getItem('token') || '';
        },
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(LogLevel.Warning)
      .build();

    if (options?.onReconnecting) {
      connection.onreconnecting(options.onReconnecting);
    }

    if (options?.onReconnected) {
      connection.onreconnected(options.onReconnected);
    }

    if (options?.onClose) {
      connection.onclose(options.onClose);
    }

    await connection.start();
    connections.set(hub, connection);

    return connection;
  }

  async function disconnect(hub: HubName): Promise<void> {
    const connection = connections.get(hub);
    if (!connection) return;

    await connection.stop();
    connections.delete(hub);
  }

  function getConnection(hub: HubName): HubConnection | null {
    return connections.get(hub) ?? null;
  }

  return { connect, disconnect, getConnection };
}

const signalrManager = createSignalRManager();

export default signalrManager;
export type { HubConnection };
