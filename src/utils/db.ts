
const DB_NAME = 'SmartOrderDB';
const STORE_NAME = 'orders';
const DB_VERSION = 1;

export type DeliveryResponseType = 'approve' | 'alternative' | 'unavailable' | 'consult' | '';

export interface Product {
  name: string;
  spec: string;
  price: number;
  qty: number;
  unit: string;
  hopeDate?: string;
  deliveryResponse?: 'approve' | 'alternative' | 'unavailable' | 'consult' | '';
  deliveryDate?: string;
  deliveryComment?: string;
}

export interface Order {
  no: number;
  requester: string;
  company: string;
  orderDate: string;
  deliveryDate: string;
  deliveryAnswer: string;
  status: 'pending' | 'consulting' | 'approved' | 'rejected';
  products: Product[];
  totalQty: number;
  totalAmount: number;
}

class OrderDB {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        console.error('Failed to open database');
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'no' });
        }
      };
    });
  }

  async getAllOrders(): Promise<Order[]> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      if (!this.db) return reject('Database not initialized');
      const transaction = this.db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result as Order[]);
      };
      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  async updateOrder(order: Order): Promise<void> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      if (!this.db) return reject('Database not initialized');
      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(order);

      request.onsuccess = () => {
        resolve();
      };
      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  async seedData(initialData: Record<number, Order>): Promise<Order[]> {
    if (!this.db) await this.init();
    const existing = await this.getAllOrders();
    if (existing.length > 0) return existing;

    // Seed if empty
    return new Promise((resolve, reject) => {
      if (!this.db) return reject('Database not initialized');
      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);

      Object.values(initialData).forEach(order => {
        store.put(order);
      });

      transaction.oncomplete = () => {
        this.getAllOrders().then(resolve).catch(reject);
      };
      transaction.onerror = () => {
        reject(transaction.error);
      };
    });
  }
}

export const orderDB = new OrderDB();
