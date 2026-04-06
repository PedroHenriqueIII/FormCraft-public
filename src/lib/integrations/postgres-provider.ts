import { PoolConfig } from 'pg';
import { BaseProvider, IntegrationConfig, IntegrationResponse } from './interfaces';
import { getPool, closePool } from './postgres-pool-manager';
import { decryptCredential } from './encryption';

export class PostgresProvider extends BaseProvider {
  private poolConfig?: PoolConfig;
  private credentialId?: string;

  async connect(): Promise<boolean> {
    if (!this.credentialId || !this.poolConfig) {
      throw new Error('PostgresProvider not configured');
    }
    const pool = getPool(this.credentialId, this.poolConfig);
    try {
      const client = await pool.connect();
      client.release();
      this.connected = true;
      return true;
    } catch {
      this.connected = false;
      return false;
    }
  }

  configure(credentialId: string, encryptedPayload: string): void {
    this.credentialId = credentialId;
    const decrypted = decryptCredential(encryptedPayload);
    this.poolConfig = {
      host: decrypted.config.host as string,
      port: decrypted.config.port as number,
      database: decrypted.config.database as string,
      user: decrypted.config.user as string,
      password: decrypted.config.password as string,
      ssl: decrypted.config.ssl ? { rejectUnauthorized: false } : false,
    };
  }

  async onResponse(
    data: Record<string, unknown>,
    config: IntegrationConfig
  ): Promise<IntegrationResponse> {
    if (!this.credentialId || !this.poolConfig) {
      return { success: false, error: 'Provider not configured' };
    }

    const pool = getPool(this.credentialId, this.poolConfig);
    const tableName = config.tableName;
    const fieldMapping = config.fieldMapping || {};

    if (!tableName) {
      return { success: false, error: 'Table name not specified in config' };
    }

    const mappedData: Record<string, unknown> = {};
    for (const [formField, dbColumn] of Object.entries(fieldMapping)) {
      if (data[formField] !== undefined) {
        mappedData[dbColumn as string] = data[formField];
      }
    }

    const columns = Object.keys(mappedData).join(', ');
    const values = Object.values(mappedData);
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');

    const query = `INSERT INTO ${tableName} (${columns}) VALUES (${placeholders}) RETURNING *`;

    try {
      const result = await pool.query(query, values);
      return { success: true, data: result.rows[0] };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return { success: false, error: errorMessage };
    }
  }

  async disconnect(): Promise<void> {
    if (this.credentialId) {
      await closePool(this.credentialId);
    }
    this.connected = false;
  }
}

export const postgresProvider = new PostgresProvider();