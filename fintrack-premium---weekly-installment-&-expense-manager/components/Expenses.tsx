
import React, { useState, useEffect } from 'react';
import { db } from '../db';
import { Expense } from '../types';
import { Plus, Wallet, Tag, Calendar, Trash2 } from 'lucide-react';

const Expenses: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [formData, setFormData] = useState<Omit<Expense, 'id' | 'date'>>({
    amount: 0,
    reason: '',
    category: 'Operational'
  });

  const categories = ['Operational', 'Marketing', 'Utilities', 'Maintenance', 'Salaries', 'Other'];

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    const data = await db.expenses.orderBy('date').reverse().toArray();
    setExpenses(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.amount <= 0 || !formData.reason) return;
    
    await db.expenses.add({
      ...formData,
      date: Date.now()
    });
    
    setFormData({ amount: 0, reason: '', category: 'Operational' });
    loadExpenses();
  };

  const handleDelete = async (id: number) => {
    await db.expenses.delete(id);
    loadExpenses();
  };

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Expense Ledger</h2>
        <div className="glass px-6 py-3 rounded-2xl">
          <p className="text-xs text-slate-500 uppercase">Monthly Burn</p>
          <p className="text-xl font-bold text-rose-400">₹{total.toLocaleString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Log Form */}
        <div className="glass p-8 rounded-[40px] h-fit sticky top-24">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-rose-400">
            <Plus size={20} />
            Add Entry
          </h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="text-xs text-slate-500 uppercase ml-2 mb-1 block">Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400">₹</span>
                <input 
                  required
                  type="number"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-10 pr-4 outline-none focus:ring-2 focus:ring-rose-500 transition-all"
                  value={formData.amount || ''}
                  onChange={e => setFormData({...formData, amount: Number(e.target.value)})}
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-500 uppercase ml-2 mb-1 block">Reason / Description</label>
              <input 
                required
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-rose-500 transition-all"
                value={formData.reason}
                onChange={e => setFormData({...formData, reason: e.target.value})}
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 uppercase ml-2 mb-1 block">Category</label>
              <select 
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-rose-500 appearance-none transition-all"
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
              >
                {categories.map(c => <option key={c} value={c} className="bg-[#050a15]">{c}</option>)}
              </select>
            </div>
            <button 
              type="submit"
              className="w-full bg-rose-500 hover:bg-rose-400 py-4 rounded-2xl font-bold shadow-lg shadow-rose-500/20 transition-all"
            >
              Log Expense
            </button>
          </form>
        </div>

        {/* List */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Wallet size={20} className="text-slate-400" />
            Recent History
          </h3>
          {expenses.length === 0 ? (
            <div className="glass p-12 rounded-[40px] text-center text-slate-500">
              No expenses recorded.
            </div>
          ) : (
            expenses.map(e => (
              <div key={e.id} className="glass p-5 rounded-3xl flex justify-between items-center group">
                <div className="flex gap-4 items-center">
                  <div className="w-12 h-12 bg-rose-500/10 rounded-2xl flex items-center justify-center text-rose-400">
                    <Tag size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold">{e.reason}</h4>
                    <div className="flex gap-3 mt-1">
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Calendar size={12} />
                        {new Date(e.date).toLocaleDateString()}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-white/5 text-slate-400">
                        {e.category}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-lg font-bold text-rose-400">-₹{e.amount.toLocaleString()}</span>
                  <button 
                    onClick={() => handleDelete(e.id!)}
                    className="p-2 opacity-0 group-hover:opacity-100 hover:bg-rose-500/10 rounded-xl text-rose-400 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Expenses;
