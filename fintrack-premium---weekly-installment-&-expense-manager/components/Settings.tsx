
import React, { useState } from 'react';
import { Save, Download, FileText, Database, ShieldCheck, User } from 'lucide-react';
import { exportToExcel } from '../services/exportService';

interface SettingsProps {
  adminName: string;
  onUpdateName: (name: string) => void;
}

const Settings: React.FC<SettingsProps> = ({ adminName, onUpdateName }) => {
  const [name, setName] = useState(adminName);
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportToExcel();
    } catch (err) {
      console.error(err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-2xl font-bold">App Settings</h2>

      {/* Admin Profile */}
      <div className="glass p-8 rounded-[40px]">
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
          <User className="text-blue-400" size={20} />
          Admin Profile
        </h3>
        <div className="space-y-6">
          <div>
            <label className="text-xs text-slate-500 uppercase ml-2 mb-1 block">Account Name</label>
            <div className="flex gap-4">
              <input 
                className="flex-1 bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={name}
                onChange={e => setName(e.target.value)}
              />
              <button 
                onClick={() => onUpdateName(name)}
                className="bg-blue-600 hover:bg-blue-500 px-6 rounded-2xl font-bold flex items-center gap-2 transition-all"
              >
                <Save size={18} />
                Save
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="glass p-8 rounded-[40px]">
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
          <Database className="text-emerald-400" size={20} />
          Export & Backup
        </h3>
        <p className="text-sm text-slate-400 mb-8">
          Generate a detailed financial report containing all customer records, installment histories, and expense logs in Excel format.
        </p>
        <button 
          onClick={handleExport}
          disabled={isExporting}
          className={`w-full py-5 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all ${
            isExporting 
            ? 'bg-emerald-500/20 text-emerald-300 cursor-not-allowed' 
            : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
          }`}
        >
          {isExporting ? (
            <>Processing...</>
          ) : (
            <>
              <Download size={22} />
              Export Full Report (.xlsx)
            </>
          )}
        </button>
      </div>

      {/* App Info */}
      <div className="p-8 text-center space-y-4">
        <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 uppercase tracking-widest">
          <ShieldCheck size={14} />
          Offline First Encryption Active
        </div>
        <p className="text-slate-500 text-xs">
          FinTrack Premium v2.4.0 <br />
          Built with React & High-Performance Persistence Logic
        </p>
      </div>
    </div>
  );
};

export default Settings;
