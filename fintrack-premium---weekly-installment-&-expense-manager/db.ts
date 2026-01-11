import { Dexie } from 'dexie';
import type { Table } from 'dexie';
import { Customer, Installment, Expense, Fine } from './types';

// Updated types to include AI summary
declare module './types' {
  interface Customer {
    aiSummary?: string;
  }
}

// Main database class for the FinTrack application using Dexie.js for IndexedDB management
export class FinTrackDB extends Dexie {
  customers!: Table<Customer>;
  installments!: Table<Installment>;
  fines!: Table<Fine>;
  expenses!: Table<Expense>;

  constructor() {
    super('FinTrackDB');
    // Version 3: Added support for caching AI Financial Health summaries
    this.version(3).stores({
      customers: '++id, uniqueId, name, phone',
      installments: '++id, customerId, date, type',
      fines: '++id, customerId, date',
      expenses: '++id, category, date'
    });
  }
}

export const db = new FinTrackDB();