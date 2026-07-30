import React from 'react';
import { useSelector } from 'react-redux';
import { AlertTriangle, CheckSquare, XSquare, Activity, HelpCircle, Lightbulb } from 'lucide-react';

export default function RiskAssessment() {
  const { currentExtracted } = useSelector((state) => state.complaints);

  if (!currentExtracted) {
    return (
      <div className="bg-slate-900-60 rounded-2xl border border-white-5 p-6 shadow-xl text-center flex flex-col items-center justify-center min-h-[160px]">
        <div className="p-2.5 bg-slate-950-30 rounded-xl mb-2.5 text-slate-400 border border-white-5">
          <Activity className="w-5 h-5" />
        </div>
        <h3 className="text-xs font-bold text-slate-700">Audit Checkpoints</h3>
        <p className="text-3xs text-slate-500 mt-1 max-w-xs leading-relaxed">
          Copilot will run completeness and duplicate audits once complaint details are provided.
        </p>
      </div>
    );
  }

  const ra = currentExtracted.risk_assessment || {};
  const completeness = {
    is_complete: ra.is_complete ?? true,
    checklist: ra.checklist || { product_name: true, batch_number: true, description: true, customer_name: true },
    missing_reason: ra.missing_reason || ''
  };

  const hasDuplicate = ra.duplicate_status && (
    ra.duplicate_status.toLowerCase().includes('warning') ||
    ra.duplicate_status.toLowerCase().includes('duplicate') ||
    ra.duplicate_status.toLowerCase().includes('active')
  );

  return (
    <div className="bg-slate-900-60 rounded-2xl border border-white-5 p-6 shadow-xl space-y-6 relative overflow-hidden">
      
      {/* Title */}
      <div className="flex items-center justify-between pb-3 border-b border-white-5">
        <div>
          <h2 className="text-xs font-bold text-slate-900 tracking-wide">QMS Audit Checkpoints</h2>
          <p className="text-3xs text-slate-500 mt-0-5">Completeness & Duplicate Audits</p>
        </div>
      </div>

      {/* 1. COMPLETENESS CHECKLIST */}
      <div className="space-y-3">
        <h3 className="text-3xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
          Completeness Evaluation
        </h3>
        
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(completeness.checklist).map(([key, isPresent]) => (
            <div key={key} className="flex items-center gap-2 bg-slate-950-20 px-3 py-2 rounded-lg border border-white-5">
              {isPresent ? (
                <CheckSquare className="w-3-5 h-3-5 text-emerald-400" />
              ) : (
                <XSquare className="w-3-5 h-3-5 text-rose-400" />
              )}
              <span className="text-2xs text-slate-700 capitalize font-medium">
                {key.replace('_', ' ')}
              </span>
            </div>
          ))}
        </div>

        {!completeness.is_complete && completeness.missing_reason && (
          <div className="bg-rose-500-10 border border-rose-500-20 rounded-xl p-3 flex gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0-5" />
            <p className="text-3xs text-rose-500 leading-relaxed">
              {completeness.missing_reason}
            </p>
          </div>
        )}
      </div>

      {/* 2. DUPLICATE STATUS WARNING */}
      {ra.duplicate_status && (
        <div className="pt-4 border-t border-white-5 space-y-2">
          <h3 className="text-3xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
            Duplicate Deviation Check
          </h3>
          <div className={`p-3 rounded-xl border text-2xs leading-relaxed ${
            hasDuplicate
              ? 'bg-amber-500-10 border-amber-500-20 text-amber-500'
              : 'bg-emerald-500-10 border-emerald-500-20 text-emerald-500'
          }`}>
            <div className="flex gap-2-5">
              <AlertTriangle className={`w-4 h-4 flex-shrink-0 mt-0-5 ${hasDuplicate ? 'text-amber-500' : 'text-emerald-400'}`} />
              <p>{ra.duplicate_status}</p>
            </div>
          </div>
        </div>
      )}

      {/* 3. CAPA & ROOT CAUSE RECOMMENDATION */}
      <div className="pt-4 border-t border-white-5 space-y-4">
        <h3 className="text-3xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
          Technical Actions Advice
        </h3>
        
        {ra.root_cause_recommendation && (
          <div className="space-y-1-5">
            <span className="text-3xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" />
              Suggested Focus Causes
            </span>
            <div className="text-2xs text-slate-600 bg-slate-950-30 border border-white-5 p-3 rounded-xl leading-relaxed whitespace-pre-line">
              {ra.root_cause_recommendation}
            </div>
          </div>
        )}

        {ra.capa_recommendation && (
          <div className="space-y-1-5">
            <span className="text-3xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Lightbulb className="w-3.5 h-3.5" />
              Containment CAPA Recoms
            </span>
            <div className="text-2xs text-slate-600 bg-slate-950-30 border border-white-5 p-3 rounded-xl leading-relaxed whitespace-pre-line">
              {ra.capa_recommendation}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
