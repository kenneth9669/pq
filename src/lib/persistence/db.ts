import {
  IDB_STORES,
  PRETTY_DB_NAME,
  PRETTY_DB_VERSION,
  type StorageQuotaInfo,
} from "@/types/persistence";

let overrideIdbFactory: IDBFactory | null = null;

export function setIndexedDbFactoryForTesting(factory: IDBFactory | null): void {
  overrideIdbFactory = factory;
}

export function getIndexedDbFactory(): IDBFactory | null {
  if (overrideIdbFactory) {
    return overrideIdbFactory;
  }
  if (typeof globalThis !== "undefined" && "indexedDB" in globalThis && globalThis.indexedDB) {
    return globalThis.indexedDB;
  }
  return null;
}

export function isQuotaExceededError(err: unknown): boolean {
  if (!err || typeof err !== "object") {
    return false;
  }
  const maybeErr = err as { name?: string; message?: string; code?: number };
  return (
    maybeErr.name === "QuotaExceededError" ||
    maybeErr.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
    maybeErr.code === 22 ||
    maybeErr.code === 1014 ||
    (typeof maybeErr.message === "string" &&
      maybeErr.message.toLowerCase().includes("quota"))
  );
}

/**
 * Opens the versioned PRETTY IndexedDB database, creating or upgrading
 * `creations` and `assets` object stores and indexes cleanly.
 */
export function openPrettyDatabase(
  factoryArg?: IDBFactory | null,
  version: number = PRETTY_DB_VERSION
): Promise<IDBDatabase> {
  const factory = factoryArg ?? getIndexedDbFactory();
  if (!factory) {
    return Promise.reject(
      new Error("Local IndexedDB storage is unavailable in this browser.")
    );
  }

  return new Promise((resolve, reject) => {
    const request = factory.open(PRETTY_DB_NAME, version);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORES.creations)) {
        const creationsStore = db.createObjectStore(IDB_STORES.creations, {
          keyPath: "id",
        });
        creationsStore.createIndex("updatedAt", "updatedAt", { unique: false });
        creationsStore.createIndex("isDraft", "isDraft", { unique: false });
      }
      if (!db.objectStoreNames.contains(IDB_STORES.assets)) {
        const assetsStore = db.createObjectStore(IDB_STORES.assets, {
          keyPath: "assetKey",
        });
        assetsStore.createIndex("creationId", "creationId", { unique: false });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(
        request.error ?? new Error("Failed to open local creations database.")
      );
    };
  });
}

export async function estimateBrowserStorageQuota(): Promise<StorageQuotaInfo> {
  if (
    typeof navigator === "undefined" ||
    !navigator.storage ||
    typeof navigator.storage.estimate !== "function"
  ) {
    return {
      supported: false,
      usageBytes: 0,
      quotaBytes: 0,
      percentUsed: 0,
      nearLimit: false,
    };
  }

  try {
    const estimate = await navigator.storage.estimate();
    const usageBytes = estimate.usage ?? 0;
    const quotaBytes = estimate.quota ?? 0;
    const percentUsed =
      quotaBytes > 0 ? Math.min(100, Math.round((usageBytes / quotaBytes) * 100)) : 0;
    return {
      supported: true,
      usageBytes,
      quotaBytes,
      percentUsed,
      nearLimit: percentUsed >= 80,
    };
  } catch {
    return {
      supported: false,
      usageBytes: 0,
      quotaBytes: 0,
      percentUsed: 0,
      nearLimit: false,
    };
  }
}
