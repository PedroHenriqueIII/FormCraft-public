import { BaseProvider, IntegrationConfig, IntegrationResponse } from './interfaces';
import { decryptCredential } from './encryption';

export class WebhookProvider extends BaseProvider {
  private credentialId?: string;
  private webhookUrl?: string;
  private decryptedConfig?: Record<string, unknown>;

  async connect(): Promise<boolean> {
    if (!this.webhookUrl) {
      return false;
    }
    this.connected = true;
    return true;
  }

  configure(credentialId: string, encryptedPayload: string): void {
    this.credentialId = credentialId;
    const decrypted = decryptCredential(encryptedPayload);
    this.decryptedConfig = decrypted.config;
    this.webhookUrl = decrypted.config.url as string;
  }

  async onResponse(
    data: Record<string, unknown>,
    config: IntegrationConfig
  ): Promise<IntegrationResponse> {
    const url = config.url || this.webhookUrl;
    const method = config.method || 'POST';
    const headers = config.headers || {
      'Content-Type': 'application/json',
    };

    if (!url) {
      return { success: false, error: 'Webhook URL not configured' };
    }

    try {
      const customHeaders = typeof this.decryptedConfig?.headers === 'object' 
        ? this.decryptedConfig.headers as Record<string, string> 
        : {};

      const response = await fetch(url, {
        method,
        headers: {
          ...headers,
          ...customHeaders,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorText = await response.text();
        return {
          success: false,
          error: `Webhook failed with status ${response.status}: ${errorText}`,
        };
      }

      let responseData: unknown;
      const contentType = response.headers.get('content-type');
      if (contentType?.includes('application/json')) {
        responseData = await response.json();
      } else {
        responseData = await response.text();
      }

      return { success: true, data: responseData };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return { success: false, error: errorMessage };
    }
  }

  async disconnect(): Promise<void> {
    this.connected = false;
  }
}

export const webhookProvider = new WebhookProvider();