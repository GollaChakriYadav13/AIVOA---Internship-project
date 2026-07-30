import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setActiveTab, setApiKey } from '../store/complaintSlice';
import { Shield, Key, Database, Activity, FilePlus } from 'lucide-react';

export default function Header() {
  const dispatch = useDispatch();
  const { activeTab, groqApiKey } = useSelector((state) => state.complaints);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [keyInput, setKeyInput] = useState(groqApiKey);

  const handleSaveKey = () => {
    dispatch(setApiKey(keyInput));
    setShowKeyModal(false);
  };

  return (
    <header className="header-glass mb-6">
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Branding */}
        <div className="flex items-center gap-3">
          <div className="p-2-5 bg-gradient-to-r from-cyan-600 to-indigo-600 rounded-xl shadow-lg text-white">
            <Shield className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              AIVOA
            </h1>
            <p className="text-xs text-indigo-300 font-medium">
              API & FDF Quality Assurance Module
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1-5 p-1 bg-slate-950-60 rounded-xl border border-white-5">
          <button
            onClick={() => dispatch(setActiveTab('log'))}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'log'
                ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-md shadow-indigo-600-10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FilePlus className="w-3-5 h-3-5" />
            Log Customer Complaint
          </button>
          
          <button
            onClick={() => dispatch(setActiveTab('history'))}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'history'
                ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-md shadow-indigo-600-10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="w-3-5 h-3-5" />
            Complaints Database
          </button>

          <button
            onClick={() => dispatch(setActiveTab('analytics'))}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'analytics'
                ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-md shadow-indigo-600-10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3-5 h-3-5" />
            QA Analytics
          </button>
        </div>

        {/* API Key settings button */}
        <button
          onClick={() => setShowKeyModal(true)}
          className={`flex items-center gap-2 px-3 py-1-5 text-xs font-medium rounded-lg border transition-all ${
            groqApiKey
              ? 'border-emerald-500-30 bg-emerald-500-10 text-emerald-300'
              : 'border-amber-500-30 bg-amber-500-10 text-amber-300'
          }`}
        >
          <Key className="w-3-5 h-3-5" />
          {groqApiKey ? 'Groq Active' : 'Configure Groq'}
        </button>
      </div>

      {/* Modal for Groq API Key configuration */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950-80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md p-6 bg-slate-900 border border-white-10 rounded-2xl shadow-2xl relative">
            <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <Key className="w-4 h-4 text-cyan-400" />
              Configure Groq API Key
            </h3>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              To utilize AI-based extraction and risk analysis, enter your Groq API key below. 
              The application will automatically use a rules-based GMP engine fallback if no key is supplied.
            </p>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="gsk_..."
              className="w-full px-4 py-2 text-sm bg-slate-950 border border-white-10 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-all mb-5"
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowKeyModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveKey}
                className="px-4 py-2 text-xs font-semibold bg-gradient-to-r from-cyan-600 to-indigo-600 text-white rounded-xl shadow-lg transition-all"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
