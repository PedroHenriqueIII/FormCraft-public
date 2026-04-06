import { Pool, PoolConfig } from 'pg';

const pools = new Map<string, Pool>();

export function getPool(credentialId: string, config: PoolConfig): Pool {
  let pool = pools.get(credentialId);

  if (!pool) {
    pool = new Pool({
      ...config,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });
    pools.set(credentialId, pool);
  }

  return pool;
}

export function closePool(credentialId: string): Promise<void> {
  const pool = pools.get(credentialId);
  if (pool) {
    pools.delete(credentialId);
    return pool.end();
  }
  return Promise.resolve();
}

export function closeAllPools(): Promise<void[]> {
  const closePromises = Array.from(pools.keys()).map((key) => closePool(key));
  return Promise.all(closePromises);
}