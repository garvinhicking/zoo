/** Pictures in the memory; far more than any list shows at once. */
const MAX_PICTURES = 80;
/** Pictures in the database, about 5 KB each. */
const MAX_STORED = 300;
const DATABASE = 'zoo-pictures';
const STORE = 'pictures';

/**
 * Small pictures that take long to draw and can always be drawn anew. They live in a database of
 * their own, never in localStorage: its few megabytes belong to the animals. Where the browser
 * offers no database, or it is full, the pictures last until the page is closed.
 */
export class PictureStore {
  private readonly urls = new Map<string, string>();
  private database: Promise<IDBDatabase | null> | null = null;

  /** `version` names the look of all models; pictures of other versions are thrown away. */
  constructor(private readonly version: string, private readonly factory: IDBFactory | undefined = globalThis.indexedDB) {}

  /** Address of a picture that is in the memory. */
  get(key: string): string | undefined {
    const url = this.urls.get(key);
    if (!url) return undefined;
    // The one that was asked for last is thrown away last.
    this.urls.delete(key);
    this.urls.set(key, url);
    return url;
  }

  /** Fetches a picture from an earlier visit. */
  async load(key: string): Promise<string | undefined> {
    const known = this.get(key);
    if (known) return known;
    const picture = await this.ask<unknown>('readonly', (store) => store.get(this.keyOf(key)));
    return picture instanceof Blob ? this.get(key) ?? this.remember(key, picture) : undefined;
  }

  add(key: string, picture: Blob): string {
    void this.ask('readwrite', (store) => store.put(picture, this.keyOf(key)));
    return this.remember(key, picture);
  }

  private remember(key: string, picture: Blob): string {
    const url = URL.createObjectURL(picture);
    this.urls.set(key, url);
    for (const [old, address] of this.urls) {
      if (this.urls.size <= MAX_PICTURES) break;
      this.urls.delete(old);
      URL.revokeObjectURL(address);
    }
    return url;
  }

  private keyOf(key: string): string {
    return `${this.version} ${key}`;
  }

  /** Undefined whenever anything goes wrong. */
  private async ask<T>(mode: IDBTransactionMode, request: (store: IDBObjectStore) => IDBRequest): Promise<T | undefined> {
    const database = await (this.database ??= this.open());
    try {
      return database ? await answer<T>(request(database.transaction(STORE, mode).objectStore(STORE))) : undefined;
    } catch {
      return undefined;
    }
  }

  private async open(): Promise<IDBDatabase | null> {
    try {
      const opening = this.factory?.open(DATABASE, 1);
      if (!opening) return null;
      opening.onupgradeneeded = () => opening.result.createObjectStore(STORE);
      const database = await answer<IDBDatabase>(opening);
      const store = database.transaction(STORE, 'readwrite').objectStore(STORE);
      const keys = (await answer<IDBValidKey[]>(store.getAllKeys())).map(String);
      const own = keys.filter((key) => key.startsWith(this.keyOf('')));
      if (own.length > MAX_STORED) store.clear();
      else for (const key of keys) if (!own.includes(key)) store.delete(key);
      return database;
    } catch {
      return null;
    }
  }
}

const answer = <T>(request: IDBRequest): Promise<T> => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result as T);
  request.onerror = () => reject(request.error);
});
