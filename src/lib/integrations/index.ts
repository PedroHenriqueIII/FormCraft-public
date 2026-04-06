export * from './encryption';
export * from './interfaces';
export * from './postgres-pool-manager';
export * from './postgres-provider';
export * from './google-sheets-provider';
export * from './webhook-provider';

import { PostgresProvider, postgresProvider } from './postgres-provider';
import { GoogleSheetsProvider, googleSheetsProvider } from './google-sheets-provider';
import { WebhookProvider, webhookProvider } from './webhook-provider';
import { IIntegrationProvider } from './interfaces';

export type ProviderType = 'postgres' | 'google_sheets' | 'webhook';

const providers: Record<ProviderType, IIntegrationProvider> = {
  postgres: postgresProvider,
  google_sheets: googleSheetsProvider,
  webhook: webhookProvider,
};

export function getProvider(type: ProviderType): IIntegrationProvider {
  return providers[type];
}

export function createProvider(
  type: ProviderType,
  credentialId: string,
  encryptedPayload: string
): IIntegrationProvider {
  const provider = providers[type];
  
  if (provider instanceof PostgresProvider) {
    provider.configure(credentialId, encryptedPayload);
  } else if (provider instanceof GoogleSheetsProvider) {
    provider.configure(credentialId, encryptedPayload);
  } else if (provider instanceof WebhookProvider) {
    provider.configure(credentialId, encryptedPayload);
  }

  return provider;
}