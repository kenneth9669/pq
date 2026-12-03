import { openPrettyDatabase } from "@/lib/persistence/db";
import {
  buildPhotoAssetKey,
  buildStickerAssetKey,
} from "@/lib/persistence/serializer";
import {
  DEFAULT_CREATION_NAME,
  IDB_STORES,
  type CreationListItem,
  type CreationSortOrder,
  type StoredAssetRecord,
  type StoredCreationRecord,
} from "@/types/persistence";

function createCreationId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `creation-${crypto.randomUUID()}`;
  }
  return `creation-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function requestToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB request failed"));
  });
}

function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("IndexedDB transaction failed"));
    tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
  });
}

function toListItem(record: StoredCreationRecord): CreationListItem {
  return {
    id: record.id,
    isDraft: record.isDraft,
    name: record.name,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    photoCount: record.photoCount,
    layoutSummary: record.layoutSummary,
    themeId: record.themeId,
    thumbnailDataUrl: record.thumbnailDataUrl,
  };
}

/**
 * Atomically saves a creation record and its binary assets in a single
 * readwrite transaction, removing any orphaned assets belonging to that creation.
 */
export async function saveCreationRecord(
  record: StoredCreationRecord,
  assets: readonly StoredAssetRecord[]
): Promise<void> {
  const db = await openPrettyDatabase();
  try {
    const tx = db.transaction(
      [IDB_STORES.creations, IDB_STORES.assets],
      "readwrite"
    );
    const creationsStore = tx.objectStore(IDB_STORES.creations);
    const assetsStore = tx.objectStore(IDB_STORES.assets);
    const assetsIndex = assetsStore.index("creationId");

    // Clean up previous assets for this creationId only
    const existingKeys = await requestToPromise(
      assetsIndex.getAllKeys(record.id)
    );
    for (const key of existingKeys) {
      assetsStore.delete(key);
    }

    creationsStore.put(record);
    for (const asset of assets) {
      assetsStore.put(asset);
    }

    await transactionDone(tx);
  } finally {
    db.close();
  }
}

export async function loadCreationById(id: string): Promise<{
  record: StoredCreationRecord;
  assets: StoredAssetRecord[];
} | null> {
  const db = await openPrettyDatabase();
  try {
    const tx = db.transaction(
      [IDB_STORES.creations, IDB_STORES.assets],
      "readonly"
    );
    const creationsStore = tx.objectStore(IDB_STORES.creations);
    const assetsStore = tx.objectStore(IDB_STORES.assets);
    const assetsIndex = assetsStore.index("creationId");

    const record = (await requestToPromise(
      creationsStore.get(id)
    )) as StoredCreationRecord | undefined;

    if (!record) {
      return null;
    }

    const assets = (await requestToPromise(
      assetsIndex.getAll(id)
    )) as StoredAssetRecord[];

    await transactionDone(tx);
    return { record, assets };
  } finally {
    db.close();
  }
}

export async function listSavedCreations(options?: {
  sortBy?: CreationSortOrder;
  query?: string;
  includeDraft?: boolean;
}): Promise<CreationListItem[]> {
  const sortBy = options?.sortBy ?? "recent";
  const query = (options?.query ?? "").trim().toLowerCase();
  const includeDraft = options?.includeDraft ?? false;

  const db = await openPrettyDatabase();
  try {
    const tx = db.transaction([IDB_STORES.creations], "readonly");
    const store = tx.objectStore(IDB_STORES.creations);
    const all = (await requestToPromise(
      store.getAll()
    )) as StoredCreationRecord[];
    await transactionDone(tx);

    let filtered = all
      .filter((item) => (includeDraft ? true : !item.isDraft))
      .map(toListItem);

    if (query) {
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.layoutSummary.toLowerCase().includes(query) ||
          (item.themeId ?? "").toLowerCase().includes(query)
      );
    }

    filtered.sort((a, b) => {
      if (sortBy === "oldest") {
        return a.updatedAt - b.updatedAt;
      }
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      return b.updatedAt - a.updatedAt;
    });

    return filtered;
  } finally {
    db.close();
  }
}

export async function renameCreation(
  id: string,
  newName: string
): Promise<CreationListItem | null> {
  const trimmed = newName.trim() || DEFAULT_CREATION_NAME;
  const db = await openPrettyDatabase();
  try {
    const tx = db.transaction([IDB_STORES.creations], "readwrite");
    const store = tx.objectStore(IDB_STORES.creations);
    const record = (await requestToPromise(
      store.get(id)
    )) as StoredCreationRecord | undefined;

    if (!record) {
      return null;
    }

    const updated: StoredCreationRecord = {
      ...record,
      name: trimmed,
      updatedAt: Date.now(),
    };
    store.put(updated);
    await transactionDone(tx);
    return toListItem(updated);
  } finally {
    db.close();
  }
}

export async function duplicateCreation(
  sourceId: string,
  customName?: string
): Promise<CreationListItem | null> {
  const loaded = await loadCreationById(sourceId);
  if (!loaded) {
    return null;
  }

  const { record: src, assets: srcAssets } = loaded;
  const newId = createCreationId();
  const now = Date.now();
  const copyName =
    customName?.trim() || `Copy of ${src.name || DEFAULT_CREATION_NAME}`;

  const oldAssetMap = new Map<string, StoredAssetRecord>(
    srcAssets.map((a) => [a.assetKey, a])
  );

  const newAssets: StoredAssetRecord[] = [];
  const newPhotos = src.photos.map((photo) => {
    const newAssetKey = buildPhotoAssetKey(newId, photo.id);
    const origAsset = oldAssetMap.get(photo.assetKey);
    if (origAsset) {
      newAssets.push({
        assetKey: newAssetKey,
        creationId: newId,
        kind: "photo",
        blob: origAsset.blob,
      });
    }
    return {
      ...photo,
      assetKey: newAssetKey,
    };
  });

  const newUploadedStickers = src.uploadedStickers.map((stk) => {
    const newAssetKey = buildStickerAssetKey(newId, stk.id);
    const origAsset = oldAssetMap.get(stk.assetKey);
    if (origAsset) {
      newAssets.push({
        assetKey: newAssetKey,
        creationId: newId,
        kind: "uploaded-sticker",
        blob: origAsset.blob,
      });
    }
    return {
      ...stk,
      assetKey: newAssetKey,
    };
  });

  const duplicatedRecord: StoredCreationRecord = {
    ...src,
    id: newId,
    isDraft: false,
    name: copyName,
    createdAt: now,
    updatedAt: now,
    photos: newPhotos,
    uploadedStickers: newUploadedStickers,
  };

  await saveCreationRecord(duplicatedRecord, newAssets);
  return toListItem(duplicatedRecord);
}

export async function deleteCreation(id: string): Promise<void> {
  const db = await openPrettyDatabase();
  try {
    const tx = db.transaction(
      [IDB_STORES.creations, IDB_STORES.assets],
      "readwrite"
    );
    const creationsStore = tx.objectStore(IDB_STORES.creations);
    const assetsStore = tx.objectStore(IDB_STORES.assets);
    const assetsIndex = assetsStore.index("creationId");

    creationsStore.delete(id);
    const assetKeys = await requestToPromise(assetsIndex.getAllKeys(id));
    for (const key of assetKeys) {
      assetsStore.delete(key);
    }

    await transactionDone(tx);
  } finally {
    db.close();
  }
}
