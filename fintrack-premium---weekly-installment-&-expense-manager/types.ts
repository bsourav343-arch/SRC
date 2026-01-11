
export interface Customer {
  id?: number;
  uniqueId: string;
  name: string;
  guardianName: string;
  phone: string;
  totalLoan: number;
  interestRate: number; // Flat interest percentage
  installmentsPlanned: number; // Number of weeks
  photo?: string;
  aadhaarPhoto?: string;
  voterIdPhoto?: string;
  createdAt: number;
}

export interface Installment {
  id?: number;
  customerId: number;
  amount: number;
  date: number;
  type: 'regular' | 'advance';
}

export interface Fine {
  id?: number;
  customerId: number;
  amount: number;
  reason: string;
  date: number;
}

export interface Expense {
  id?: number;
  amount: number;
  reason: string;
  category: string;
  date: number;
}

export interface UserSettings {
  adminName: string;
}

export interface DashboardStats {
  totalPrincipal: number;
  totalInterest: number;
  totalRecovered: number;
  totalFines: number;
  totalPending: number;
  totalExpenses: number;
}
