
import * as XLSX from 'xlsx';
import { db } from '../db';

export const exportToExcel = async () => {
  const customers = await db.customers.toArray();
  const installments = await db.installments.toArray();
  const fines = await db.fines.toArray();
  const expenses = await db.expenses.toArray();

  // Prepare Customers Data
  const customersFormatted = customers.map(c => {
    const custInstallments = installments.filter(i => i.customerId === c.id);
    const custFines = fines.filter(f => f.customerId === c.id);
    
    const totalPaid = custInstallments.reduce((s, i) => s + i.amount, 0);
    const totalFines = custFines.reduce((s, f) => s + f.amount, 0);
    
    const interestAmount = (c.totalLoan * (c.interestRate || 0)) / 100;
    const totalPrincipalAndInterest = c.totalLoan + interestAmount;
    const totalPayable = totalPrincipalAndInterest + totalFines;
    const weeklyDue = totalPrincipalAndInterest / (c.installmentsPlanned || 1);

    // Calculation for missed weeks
    const msSinceCreated = Date.now() - c.createdAt;
    const weeksElapsed = Math.floor(msSinceCreated / (7 * 24 * 60 * 60 * 1000));
    const effectiveWeeksElapsed = Math.min(weeksElapsed, c.installmentsPlanned);
    const paidCount = custInstallments.filter(i => i.type === 'regular').length;
    const missedWeeks = Math.max(0, effectiveWeeksElapsed - paidCount);
    
    const expectedSoFar = (weeklyDue * effectiveWeeksElapsed) + totalFines;
    const currentArrears = Math.max(0, expectedSoFar - totalPaid);
    
    return {
      'UID': c.uniqueId,
      'Name': c.name,
      'Guardian': c.guardianName,
      'Phone': c.phone,
      'Principal Loan': c.totalLoan,
      'Interest Rate (%)': c.interestRate,
      'Duration (Weeks)': c.installmentsPlanned,
      'Weekly Due': Math.ceil(weeklyDue),
      'Total Fines Applied': totalFines,
      'Total Payable': totalPayable,
      'Amount Paid': totalPaid,
      'Missed Weeks': missedWeeks,
      'Current Arrears': Math.ceil(currentArrears),
      'Remaining Balance': totalPayable - totalPaid,
      'Date Created': new Date(c.createdAt).toLocaleDateString()
    };
  });

  // Prepare Installment Data
  const installmentsFormatted = installments.map(i => {
    const customer = customers.find(c => c.id === i.customerId);
    return {
      'Customer': customer?.name || 'Unknown',
      'UID': customer?.uniqueId || 'N/A',
      'Amount': i.amount,
      'Type': i.type,
      'Date': new Date(i.date).toLocaleDateString()
    };
  });

  // Prepare Fine Data
  const finesFormatted = fines.map(f => {
    const customer = customers.find(c => c.id === f.customerId);
    return {
      'Customer': customer?.name || 'Unknown',
      'Amount': f.amount,
      'Reason': f.reason,
      'Date': new Date(f.date).toLocaleDateString()
    };
  });

  // Prepare Expenses Data
  const expensesFormatted = expenses.map(e => ({
    'Reason': e.reason,
    'Category': e.category,
    'Amount': e.amount,
    'Date': new Date(e.date).toLocaleDateString()
  }));

  // Create Workbook
  const wb = XLSX.utils.book_new();
  
  const wsCustomers = XLSX.utils.json_to_sheet(customersFormatted);
  const wsInstallments = XLSX.utils.json_to_sheet(installmentsFormatted);
  const wsFines = XLSX.utils.json_to_sheet(finesFormatted);
  const wsExpenses = XLSX.utils.json_to_sheet(expensesFormatted);

  XLSX.utils.book_append_sheet(wb, wsCustomers, 'Ledger Summary');
  XLSX.utils.book_append_sheet(wb, wsInstallments, 'Installments');
  XLSX.utils.book_append_sheet(wb, wsFines, 'Fines Log');
  XLSX.utils.book_append_sheet(wb, wsExpenses, 'Expense Log');

  // Export File
  const filename = `FinTrack_Full_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, filename);
};
