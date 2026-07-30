import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearMessages } from '../store/complaintSlice';
import { AlertCircle, CheckCircle, X } from 'lucide-react';

export default function Notification() {
  const dispatch = useDispatch();
  const { error, successMessage } = useSelector((state) => state.complaints);

  useEffect(() => {
    if (error || successMessage) {
      const timer = setTimeout(() => {
        dispatch(clearMessages());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, successMessage, dispatch]);

  if (!error && !successMessage) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-slide-in max-w-sm w-full">
      {error && (
        <div className="bg-rose-950-90 border border-rose-500-20 text-rose-300 p-4 rounded-xl shadow-2xl flex items-start gap-3 backdrop-blur-md">
          <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0-5" />
          <div className="flex-1">
            <h4 className="text-xs font-bold text-rose-200">Execution Error</h4>
            <p className="text-3xs text-rose-300-80 mt-0-5 leading-relaxed">{error}</p>
          </div>
          <button onClick={() => dispatch(clearMessages())} className="text-rose-400 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="bg-emerald-950-90 border border-emerald-500-20 text-emerald-300 p-4 rounded-xl shadow-2xl flex items-start gap-3 backdrop-blur-md">
          <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0-5" />
          <div className="flex-1">
            <h4 className="text-xs font-bold text-emerald-200">Operation Successful</h4>
            <p className="text-3xs text-emerald-300-80 mt-0-5 leading-relaxed">{successMessage}</p>
          </div>
          <button onClick={() => dispatch(clearMessages())} className="text-emerald-400 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
