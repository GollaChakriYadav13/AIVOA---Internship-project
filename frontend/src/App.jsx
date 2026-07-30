import React from 'react';
import { useSelector } from 'react-redux';
import Header from './components/Header';
import ComplaintForm from './components/ComplaintForm';
import AIAssistant from './components/AIAssistant';
import RiskAssessment from './components/RiskAssessment';
import Dashboard from './components/Dashboard';
import Notification from './components/Notification';

export default function App() {
  const { activeTab } = useSelector((state) => state.complaints);

  return (
    <div className="min-h-screen pb-12 selection:bg-indigo-500/30 selection:text-white">
      {/* Background glow effects */}
      <div className="fixed top-0 left-1-4 w-500px h-500px bg-indigo-600-10 rounded-full blur-120px pointer-events-none -z-10" />
      <div className="fixed bottom-0 right-1-4 w-600px h-600px bg-cyan-600-5 rounded-full blur-140px pointer-events-none -z-10" />

      {/* Header Navigation */}
      <Header />

      {/* Main Content Workspace */}
      <main className="max-w-7xl mx-auto px-4">
        {activeTab === 'log' ? (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Workspace: QMS Form */}
            <div className="lg:col-span-7">
              <ComplaintForm />
            </div>

            {/* Right Workspace: AI Copilot & Risk Assessment */}
            <div className="lg:col-span-5 space-y-6">
              <AIAssistant />
              <RiskAssessment />
            </div>

          </div>
        ) : (
          /* History and Analytics dashboards */
          <div className="animate-fade-in">
            <Dashboard viewType={activeTab} />
          </div>
        )}
      </main>

      {/* Global Alerts & Notifications */}
      <Notification />
    </div>
  );
}
