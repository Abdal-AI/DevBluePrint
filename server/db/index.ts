import { config } from '../config.js';
import { DevFileRepository } from './devStore.js';
import { PostgresRepository } from './postgres.js';
import type { DevBlueprintRepository } from './types.js';

let repository: DevBlueprintRepository | null = null;

export function getRepository(): DevBlueprintRepository {
  if (!repository) {
    repository =
      config.modes.database === 'postgres'
        ? new PostgresRepository()
        : new DevFileRepository();
  }
  return repository;
}

export async function initDatabase(): Promise<DevBlueprintRepository> {
  const repo = getRepository();
  await repo.init();
  return repo;
}
