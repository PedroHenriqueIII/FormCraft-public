import { BaseProvider, IntegrationConfig, IntegrationResponse } from './interfaces';
import { decryptCredential } from './encryption';

export class GoogleSheetsProvider extends BaseProvider {
  private credentialId?: string;
  private spreadsheetId?: string;
  private sheetName?: string;
  private decryptedConfig?: Record<string, unknown>;

  async connect(): Promise<boolean> {
    if (!this.decryptedConfig) {
      return false;
    }
    this.connected = true;
    return true;
  }

  configure(credentialId: string, encryptedPayload: string): void {
    this.credentialId = credentialId;
    const decrypted = decryptCredential(encryptedPayload);
    this.decryptedConfig = decrypted.config;
  }

  setSpreadsheetConfig(spreadsheetId: string, sheetName?: string): void {
    this.spreadsheetId = spreadsheetId;
    this.sheetName = sheetName || 'Sheet1';
  }

  async onResponse(
    data: Record<string, unknown>,
    config: IntegrationConfig
  ): Promise<IntegrationResponse> {
    const sheetId = config.sheetId || this.spreadsheetId;
    const sheetName = config.sheetName || this.sheetName || 'Sheet1';
    const fieldMapping = config.fieldMapping || {};

    if (!sheetId) {
      return { success: false, error: 'Spreadsheet ID not configured' };
    }

    const mappedData: Record<string, unknown> = {};
    for (const [formField, sheetColumn] of Object.entries(fieldMapping)) {
      if (data[formField] !== undefined) {
        mappedData[sheetColumn as string] = data[formField];
      }
    }

    const values = Object.values(mappedData);
    const range = `${sheetName}!A1`;

    const appendData = async () => {
      const response = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}:append?valueInputOption=USER_ENTERED`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.decryptedConfig?.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            values: [values],
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Google Sheets API error: ${errorText}`);
      }

      return response.json();
    };

    try {
      const result = await appendData();
      return { success: true, data: result };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return { success: false, error: errorMessage };
    }
  }

  async disconnect(): Promise<void> {
    this.connected = false;
  }
}

export const googleSheetsProvider = new GoogleSheetsProvider();