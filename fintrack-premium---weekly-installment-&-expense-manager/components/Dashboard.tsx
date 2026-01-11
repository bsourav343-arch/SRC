
import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, Cell, PieChart, Pie 
} from 'recharts';
import { db } from '../db';
import { Customer, Installment, Expense, DashboardStats, Fine } from '../types';
import { ArrowUpRight, ArrowDownRight, Users, Wallet, CreditCard, Activity, TrendingUp, PiggyBank, Gavel } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalPrincipal: 0,
    totalInterest: 0,
    totalRecovered: 0,
    totalFines: 0,
    totalPending: 0,
    totalExpenses: 0
  });
  const [customerCount, setCustomerCount] = useState(0);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const customers = await db.customers.toArray();
      const installments = await db.installments.toArray();
      const expenses = await db.expenses.toArray();
      const fines = await db.fines.toArray();

      const totalPrincipal = customers.reduce((sum, c) => sum + (c.totalLoan || 0), 0);
      const totalInterest = customers.reduce((sum, c) => {
        const interestAmount = (c.totalLoan * (c.interestRate || 0)) / 100;
        return sum + interestAmount;
      }, 0);
      
      const totalFines = fines.reduce((sum, f) => sum + f.amount, 0);
      const totalExpected = totalPrincipal + totalInterest + totalFines;
      const totalRecovered = installments.reduce((sum, i) => sum + i.amount, 0);
      const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

      setCustomerCount(customers.length);
      setStats({
        totalPrincipal,
        totalInterest,
        totalRecovered,
        totalFines,
        totalPending: totalExpected - totalRecovered,
        totalExpenses
      });

      // Generate last 7 days chart data
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toISOString().split('T')[0];
      }).reverse();

      const dailyData = last7Days.map(date => {
        const dailyRecovery = installments
          .filter(inst => new Date(inst.date).toISOString().split('T')[0] === date)
          .reduce((sum, inst) => sum + inst.amount, 0);
        const dailyExp = expenses
          .filter(exp => new Date(exp.date).toISOString().split('T')[0] === date)
          .reduce((sum, exp) => sum + exp.amount, 0);
        return {
          date: new Date(date).toLocaleDateString(undefined, { weekday: 'short' }),
          recovered: dailyRecovery,
          expenses: dailyExp
        };
      });

      setChartData(dailyData);
      setLoading(false);
    };

    fetchData();
  }, []);

  const StatCard = ({ title, value, icon: Icon, color, trend, subtitle }: any) => (
    <div className="glass rounded-3xl p-6 relative overflow-hidden group">
      <div className={`absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform duration-500`}>
        <Icon size={80} />
      </div>
      <div className={`p-3 w-fit rounded-2xl mb-4 bg-${color}-500/20 text-${color}-400`}>
        <Icon size={24} />
      </div>
      <h3 className="text-slate-400 text-sm font-medium">{title}</h3>
      <div className="flex items-baseline gap-2 mt-1">
        <span className="text-2xl font-bold text-white">₹{value.toLocaleString()}</span>
        {trend && (
          <span className={`text-xs font-bold flex items-center ${trend > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {trend > 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      {subtitle && <p className="text-[10px] text-slate-500 mt-2 uppercase tracking-widest">{subtitle}</p>}
    </div>
  );

  if (loading) return <div className="text-center py-20 text-slate-500">Syncing with ledger...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">Snapshot</h2>
          <p className="text-sm text-slate-500">Overview of {customerCount} active accounts</p>
        </div>
        <div className="flex gap-4">
          <div className="glass px-4 py-2 rounded-2xl flex items-center gap-2">
            <Users size={16} className="text-blue-400" />
            <span className="text-sm font-bold">{customerCount} Clients</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total to Receive" value={stats.totalPrincipal + stats.totalInterest + stats.totalFines} icon={PiggyBank} color="blue" subtitle={`Principal: ₹${stats.totalPrincipal.toLocaleString()}`} />
        <StatCard title="Collected" value={stats.totalRecovered} icon={Activity} color="emerald" trend={12} subtitle={`Fines Collected: ₹${stats.totalFines.toLocaleString()}`} />
        <StatCard title="Pending" value={stats.totalPending} icon={CreditCard} color="amber" />
        <StatCard title="Expenses" value={stats.totalExpenses} icon={Wallet} color="rose" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recovery Trend Chart */}
        <div className="lg:col-span-2 glass rounded-3xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <TrendingUp className="text-blue-400" size={20} />
              Recovery vs Expenses (7d)
            </h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRec" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Area type="monotone" dataKey="recovered" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRec)" />
                <Area type="monotone" dataKey="expenses" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorExp)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Allocation Pie Chart */}
        <div className="glass rounded-3xl p-6">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <CreditCard className="text-emerald-400" size={20} />
            Collection Ratio
          </h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Recovered', value: stats.totalRecovered },
                    { name: 'Pending', value: stats.totalPending }
                  ]}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  <Cell fill="#3b82f6" stroke="none" />
                  <Cell fill="#1e293b" stroke="none" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-4">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span>Recovered</span>
              </div>
              <span className="font-bold">{Math.round((stats.totalRecovered / (stats.totalPrincipal + stats.totalInterest + stats.totalFines || 1)) * 100)}%</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-slate-700"></div>
                <span>Remaining</span>
              </div>
              <span className="font-bold">{Math.round((stats.totalPending / (stats.totalPrincipal + stats.totalInterest + stats.totalFines || 1)) * 100)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
