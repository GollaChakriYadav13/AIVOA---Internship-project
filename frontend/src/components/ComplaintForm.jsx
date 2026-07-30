import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateExtractedField, updateRiskField, saveComplaint, resetExtractionForm } from '../store/complaintSlice';
import { RefreshCw, CheckCircle, ShieldAlert } from 'lucide-react';

export default function ComplaintForm() {
  const dispatch = useDispatch();
  const { currentExtracted, loading } = useSelector((state) => state.complaints);

  // Fallback default state
  const fields = currentExtracted?.extracted_fields || {
    complaint_source: '',
    customer_name: '',
    product_name: '',
    product_strength: '',
    batch_number: '',
    affected_quantity: '',
    manufacturing_date: '',
    expiry_date: '',
    facility_location: '',
    material_status: '',
    complaint_category: '',
    description: '',
    severity: 'Awaiting AI extraction...',
    suggested_next_action: 'Awaiting AI extraction...',
    initial_risk_assessment: 'Awaiting AI extraction...',
  };

  const handleFieldChange = (field, value) => {
    dispatch(updateExtractedField({ field, value }));
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset the form? All data will be cleared.')) {
      dispatch(resetExtractionForm());
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!fields.product_name || fields.product_name === 'Awaiting extraction...' || !fields.product_name.trim()) {
      alert('Product Name is required.');
      return;
    }
    if (!fields.batch_number || fields.batch_number === 'Awaiting extraction...' || !fields.batch_number.trim()) {
      alert('Batch/Lot Number is required.');
      return;
    }
    if (!fields.description || fields.description === 'Awaiting extraction...' || !fields.description.trim()) {
      alert('Complaint Description is required.');
      return;
    }

    const payload = {
      ...fields,
      risk_assessment: currentExtracted?.risk_assessment || {
        completeness_status: JSON.stringify({
          product_name: true,
          batch_number: true,
          description: true,
          customer_name: !!fields.customer_name
        }),
        risk_classification: fields.severity === 'Awaiting AI extraction...' ? 'Low' : fields.severity,
        risk_reasoning: fields.initial_risk_assessment || 'Manual submission risk entry.',
        root_cause_recommendation: currentExtracted?.risk_assessment?.root_cause_recommendation || 'Pending review.',
        capa_recommendation: fields.suggested_next_action || 'Pending action.',
        duplicate_status: currentExtracted?.risk_assessment?.duplicate_status || 'No duplicates checked.'
      }
    };

    dispatch(saveComplaint(payload));
  };

  const hasData = currentExtracted;

  return (
    <div className="bg-slate-900-60 rounded-2xl border border-white-5 p-6 shadow-xl relative overflow-hidden">
      
      {/* Title & Badge */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-white-5">
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-wide">Log Customer Complaint</h2>
          <p className="text-xs text-slate-500 mt-0-5">API & FDF Quality Assurance Module</p>
        </div>
        <span className={`px-2-5 py-1 rounded-full text-2xs font-bold tracking-wide uppercase transition-all ${
          !hasData 
            ? 'bg-slate-800 text-slate-500 border border-white-5' 
            : 'bg-emerald-500-10 text-emerald-400 border border-emerald-500-20'
        }`}>
          {!hasData ? 'Awaiting Data' : 'Ready to Commit'}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* 1. ORIGIN & CUSTOMER DETAILS */}
        <div>
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            1. Origin & Customer Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-2xs font-semibold text-slate-500 mb-1-5 uppercase">Complaint Source</label>
              <input
                type="text"
                value={fields.complaint_source || ''}
                onChange={(e) => handleFieldChange('complaint_source', e.target.value)}
                placeholder="e.g. Pharmacy, Hospital, Portal"
                className="w-full text-xs bg-white border border-white-10 rounded px-3 py-2 text-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-2xs font-semibold text-slate-500 mb-1-5 uppercase">Customer Name</label>
              <input
                type="text"
                value={fields.customer_name || ''}
                onChange={(e) => handleFieldChange('customer_name', e.target.value)}
                placeholder="e.g. Apollo Pharmacy"
                className="w-full text-xs bg-white border border-white-10 rounded px-3 py-2 text-slate-900 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* 2. PRODUCT & BATCH IDENTIFICATION */}
        <div>
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            2. Product & Batch Identification
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-2xs font-semibold text-slate-500 mb-1-5 uppercase">Product Name *</label>
              <input
                type="text"
                required
                value={fields.product_name || ''}
                onChange={(e) => handleFieldChange('product_name', e.target.value)}
                placeholder="e.g. Amoxicillin Capsules"
                className="w-full text-xs bg-white border border-white-10 rounded px-3 py-2 text-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-2xs font-semibold text-slate-500 mb-1-5 uppercase">Product Strength</label>
              <input
                type="text"
                value={fields.product_strength || ''}
                onChange={(e) => handleFieldChange('product_strength', e.target.value)}
                placeholder="e.g. 500 mg"
                className="w-full text-xs bg-white border border-white-10 rounded px-3 py-2 text-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-2xs font-semibold text-slate-500 mb-1-5 uppercase">Batch / Lot Number *</label>
              <input
                type="text"
                required
                value={fields.batch_number || ''}
                onChange={(e) => handleFieldChange('batch_number', e.target.value)}
                placeholder="e.g. AMX240602"
                className="w-full text-xs bg-white border border-white-10 rounded px-3 py-2 text-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-2xs font-semibold text-slate-500 mb-1-5 uppercase">Affected Quantity</label>
              <input
                type="text"
                value={fields.affected_quantity || ''}
                onChange={(e) => handleFieldChange('affected_quantity', e.target.value)}
                placeholder="e.g. 12 capsules"
                className="w-full text-xs bg-white border border-white-10 rounded px-3 py-2 text-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-2xs font-semibold text-slate-500 mb-1-5 uppercase">Manufacturing Date</label>
              <input
                type="text"
                value={fields.manufacturing_date || ''}
                onChange={(e) => handleFieldChange('manufacturing_date', e.target.value)}
                placeholder="e.g. March 2026"
                className="w-full text-xs bg-white border border-white-10 rounded px-3 py-2 text-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-2xs font-semibold text-slate-500 mb-1-5 uppercase">Expiry Date</label>
              <input
                type="text"
                value={fields.expiry_date || ''}
                onChange={(e) => handleFieldChange('expiry_date', e.target.value)}
                placeholder="e.g. February 2028"
                className="w-full text-xs bg-white border border-white-10 rounded px-3 py-2 text-slate-900 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* 3. FACILITY & MATERIAL IMPACT */}
        <div>
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            3. Facility & Material Impact
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-2xs font-semibold text-slate-500 mb-1-5 uppercase">Facility Location</label>
              <input
                type="text"
                value={fields.facility_location || ''}
                onChange={(e) => handleFieldChange('facility_location', e.target.value)}
                placeholder="e.g. Filling Line #3"
                className="w-full text-xs bg-white border border-white-10 rounded px-3 py-2 text-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-2xs font-semibold text-slate-500 mb-1-5 uppercase">Material Status</label>
              <input
                type="text"
                value={fields.material_status || ''}
                onChange={(e) => handleFieldChange('material_status', e.target.value)}
                placeholder="e.g. Quarantined"
                className="w-full text-xs bg-white border border-white-10 rounded px-3 py-2 text-slate-900 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* 4. DEFECT ANALYSIS */}
        <div>
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            4. Defect Analysis
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-2xs font-semibold text-slate-500 mb-1-5 uppercase">Complaint Category</label>
              <input
                type="text"
                value={fields.complaint_category || ''}
                onChange={(e) => handleFieldChange('complaint_category', e.target.value)}
                placeholder="e.g. Product Defect - Discoloration"
                className="w-full text-xs bg-white border border-white-10 rounded px-3 py-2 text-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-2xs font-semibold text-slate-500 mb-1-5 uppercase">Complaint Description *</label>
              <textarea
                required
                rows={3}
                value={fields.description || ''}
                onChange={(e) => handleFieldChange('description', e.target.value)}
                placeholder="Awaiting AI extraction or manual input..."
                className="w-full text-xs bg-white border border-white-10 rounded px-3 py-2 text-slate-900 focus:outline-none resize-y min-h-80px"
              />
            </div>
          </div>
        </div>

        {/* AI COPILOT RISK ASSESSMENT CARD */}
        <div className="bg-copilot-card space-y-4 border border-white-10">
          <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-700">
            <ShieldAlert className="w-4 h-4 text-indigo-600" />
            AI copilot risk assessment
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-2xs font-semibold text-indigo-700/80 mb-1-5 uppercase">Severity (Suggested)</label>
              <input
                type="text"
                value={fields.severity || ''}
                onChange={(e) => handleFieldChange('severity', e.target.value)}
                placeholder="Awaiting AI extraction..."
                className="w-full text-xs bg-white border border-white-10 rounded px-3 py-2 text-slate-900 focus:outline-none"
                style={{ borderColor: '#cbd5e1 !important' }}
              />
            </div>
            <div>
              <label className="block text-2xs font-semibold text-indigo-700/80 mb-1-5 uppercase">Suggested Next Action</label>
              <input
                type="text"
                value={fields.suggested_next_action || ''}
                onChange={(e) => handleFieldChange('suggested_next_action', e.target.value)}
                placeholder="Awaiting AI extraction..."
                className="w-full text-xs bg-white border border-white-10 rounded px-3 py-2 text-slate-900 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-2xs font-semibold text-indigo-700/80 mb-1-5 uppercase">Initial Risk Assessment</label>
            <textarea
              rows={2}
              value={fields.initial_risk_assessment || ''}
              onChange={(e) => handleFieldChange('initial_risk_assessment', e.target.value)}
              placeholder="Awaiting AI extraction..."
              className="w-full text-xs bg-white border border-white-10 rounded px-3 py-2 text-slate-900 focus:outline-none resize-none"
            />
          </div>
        </div>

        {/* Actions Button */}
        <div className="flex flex-col gap-3 pt-4 border-t border-white-5">
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl text-xs font-bold text-white shadow-lg transition-all text-center flex items-center justify-center gap-2 ${
              loading 
                ? 'bg-slate-400 cursor-wait'
                : 'bg-gradient-to-r from-cyan-600 to-indigo-600 shadow-indigo-600-10'
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            {loading ? 'Committing...' : 'Commit to QMS Ledger'}
          </button>
          
          {hasData && (
            <button
              type="button"
              onClick={handleReset}
              className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-slate-700 transition-colors bg-transparent border-0"
            >
              Reset intake workspace
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
