export interface IntegrationConfig {
  fieldMapping?: Record<string, string>;
  tableName?: string;
  sheetId?: string;
  sheetName?: string;
  url?: string;
  method?: string;
  headers?: Record<string, string>;
}

export interface IntegrationResponse {
  success: boolean;
  message?: string;
  error?: string;
  data?: unknown;
}

export interface IIntegrationProvider {
  connect(): Promise<boolean>;
  onResponse(data: Record<string, unknown>, config: IntegrationConfig): Promise<IntegrationResponse>;
  disconnect(): Promise<void>;
}

export abstract class BaseProvider implements IIntegrationProvider {
  protected connected = false;

  abstract connect(): Promise<boolean>;
  abstract onResponse(data: Record<string, unknown>, config: IntegrationConfig): Promise<IntegrationResponse>;
  abstract disconnect(): Promise<void>;

  isConnected(): boolean {
    return this.connected;
  }
}