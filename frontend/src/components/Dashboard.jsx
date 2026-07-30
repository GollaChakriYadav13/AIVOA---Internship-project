import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchComplaints, fetchStatistics, setSelectedComplaint, sendChatMessage } from '../store/complaintSlice';
import { Search, FileText, CheckCircle, AlertTriangle, ShieldAlert, Send, Loader2 } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function Dashboard({ viewType }) {
  const dispatch = useDispatch();
  const { complaints, statistics, loading, selectedComplaint, chatHistory, chatLoading, groqApiKey } = useSelector((state) => state.complaints);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [chatInput, setChatInput] = useState('');

  useEffect(() => {
    dispatch(fetchComplaints());
    dispatch(fetchStatistics());
  }, [dispatch]);

  const handleSelectComplaint = (complaint) => {
    dispatch(setSelectedComplaint(complaint));
  };

  const handleCloseDetail = () => {
    dispatch(setSelectedComplaint(null));
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading || !selectedComplaint) return;

    const message = chatInput;
    setChatInput('');

    dispatch(sendChatMessage({
      complaintId: selectedComplaint.id,
      message,
      chatHistory,
      apiKey: groqApiKey
    }));
  };

  // Filter complaints list
  const filteredComplaints = complaints.filter((c) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      (c.product_name || '').toLowerCase().includes(term) ||
      (c.batch_number || '').toLowerCase().includes(term) ||
      (c.customer_name || '').toLowerCase().includes(term) ||
      (c.description || '').toLowerCase().includes(term);

    const matchesSeverity = !severityFilter || c.severity === severityFilter;
    const matchesType = !typeFilter || c.complaint_category === typeFilter;

    return matchesSearch && matchesSeverity && matchesType;
  });

  const getSeverityBadge = (sev) => {
    switch (sev?.toLowerCase()) {
      case 'critical':
        return 'bg-rose-500-10 text-rose-400 border border-rose-500-20';
      case 'major':
        return 'bg-amber-500-10 text-amber-400 border border-amber-500-20';
      case 'minor':
        return 'bg-emerald-500-10 text-emerald-400 border border-emerald-500-20';
      default:
        return 'bg-slate-800 text-slate-500 border border-white-5';
    }
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#f43f5e', '#6366f1', '#06b6d4'];

  const severityData = Object.entries(statistics.severity || {}).map(([name, value]) => ({ name, value }));
  const typeData = Object.entries(statistics.complaint_type || {}).map(([name, value]) => ({ name, value }));
  const productData = Object.entries(statistics.product_name || {}).map(([name, value]) => ({ name, value }));

  if (loading && complaints.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-300px">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-2" />
        <span className="text-xs text-slate-400">Loading complaints database...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* -------------------- 1. ANALYTICS VIEW -------------------- */}
      {viewType === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="card-glass p-5 flex items-center justify-between">
              <div>
                <span className="text-3xs font-extrabold text-slate-400 uppercase tracking-widest block mb-0-5">Total Complaints</span>
                <span className="text-2xl font-bold text-slate-900">{statistics.total_complaints}</span>
              </div>
              <div className="p-3 bg-indigo-600-10 border border-white-5 rounded-xl text-indigo-500">
                <FileText className="w-5 h-5" />
              </div>
            </div>

            <div className="card-glass p-5 flex items-center justify-between">
              <div>
                <span className="text-3xs font-extrabold text-slate-400 uppercase tracking-widest block mb-0-5">Critical Quality Risks</span>
                <span className="text-2xl font-bold text-rose-500">{statistics.severity?.Critical || 0}</span>
              </div>
              <div className="p-3 bg-rose-500-10 border border-rose-500-20 rounded-xl text-rose-400">
                <ShieldAlert className="w-5 h-5" />
              </div>
            </div>

            <div className="card-glass p-5 flex items-center justify-between">
              <div>
                <span className="text-3xs font-extrabold text-slate-400 uppercase tracking-widest block mb-0-5">Major Deviations</span>
                <span className="text-2xl font-bold text-amber-500">{statistics.severity?.Major || 0}</span>
              </div>
              <div className="p-3 bg-amber-500-10 border border-amber-500-20 rounded-xl text-amber-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Severity Pie Chart */}
            <div className="card-glass p-5 flex flex-col h-320px">
              <h3 className="text-xs font-bold text-slate-800 mb-4 flex items-center gap-1-5">
                <span className="w-3-5 h-3-5 bg-indigo-600-10 border border-indigo-400 rounded-full" />
                Severity Breakdown (cGMP Compliance)
              </h3>
              <div className="flex-1 min-h-0">
                {severityData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={severityData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {severityData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', color: '#1e293b' }} />
                      <Legend verticalAlign="bottom" height={36} formatter={(value) => <span className="text-3xs text-slate-500">{value}</span>} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-3xs text-slate-500">No data available</div>
                )}
              </div>
            </div>

            {/* Complaint Category Bar Chart */}
            <div className="card-glass p-5 flex flex-col h-320px">
              <h3 className="text-xs font-bold text-slate-800 mb-4 flex items-center gap-1-5">
                <span className="w-3-5 h-3-5 bg-indigo-600-10 border border-indigo-400 rounded-full" />
                Incidents by Defect Category
              </h3>
              <div className="flex-1 min-h-0">
                {typeData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={typeData}>
                      <XAxis dataKey="name" stroke="#64748b" fontSize={9} tickLine={false} />
                      <YAxis stroke="#64748b" fontSize={9} tickLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', color: '#1e293b' }} />
                      <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-3xs text-slate-500">No data available</div>
                )}
              </div>
            </div>

            {/* Product incident counts */}
            <div className="card-glass p-5 flex flex-col md:col-span-2 h-320px">
              <h3 className="text-xs font-bold text-slate-800 mb-4 flex items-center gap-1-5">
                <span className="w-3-5 h-3-5 bg-indigo-600-10 border border-indigo-400 rounded-full" />
                Impacted Products Distribution
              </h3>
              <div className="flex-1 min-h-0 overflow-y-auto">
                {productData.length > 0 ? (
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white-5 text-3xs font-extrabold text-slate-500 uppercase tracking-widest">
                        <th className="py-2-5">Product Name</th>
                        <th className="py-2-5 text-right">Logged Complaints</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {productData.map((prod, idx) => (
                        <tr key={idx} className="text-xs text-slate-600 hover:bg-slate-950-20">
                          <td className="py-2-5 font-semibold">{prod.name}</td>
                          <td className="py-2-5 text-right font-bold text-indigo-500">{prod.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="h-full flex items-center justify-center text-3xs text-slate-500">No data available</div>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* -------------------- 2. DATABASE LOG / HISTORY VIEW -------------------- */}
      {viewType === 'history' && !selectedComplaint && (
        <div className="card-glass p-6 space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-800">QMS Complaints Database</h2>
              <p className="text-xs text-slate-500 mt-0-5">Compliant with ICH Q9 & FDA Quality Guidelines</p>
            </div>
            
            {/* Filters bar */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:flex-initial">
                <Search className="absolute left-3 top-2-5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search products, batches..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full md:w-56 text-xs bg-white border border-white-10 rounded-xl pl-9 pr-4 py-2 text-slate-800 focus:outline-none"
                />
              </div>

              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="text-xs bg-white border border-white-10 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
              >
                <option value="">All Severities</option>
                <option value="Critical">Critical</option>
                <option value="Major">Major</option>
                <option value="Minor">Minor</option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="text-xs bg-white border border-white-10 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
              >
                <option value="">All Categories</option>
                <option value="Product Defect - Discoloration">Product Defect - Discoloration</option>
                <option value="Sterile Contamination">Sterile Contamination</option>
                <option value="Packaging Seal Leak">Packaging Seal Leak</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Database log table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white-5 text-3xs font-extrabold text-slate-500 uppercase tracking-widest">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Date Logged</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">Batch/Lot</th>
                  <th className="py-3 px-4">Defect Category</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredComplaints.length > 0 ? (
                  filteredComplaints.map((c) => (
                    <tr 
                      key={c.id} 
                      onClick={() => handleSelectComplaint(c)}
                      className="text-xs hover:bg-slate-950-20 cursor-pointer group transition-colors"
                    >
                      <td className="py-3-5 px-4 font-bold text-slate-500">#{c.id}</td>
                      <td className="py-3-5 px-4 text-slate-600 font-medium">
                        {new Date(c.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="py-3-5 px-4 text-slate-900 font-semibold">{c.product_name}</td>
                      <td className="py-3-5 px-4 text-slate-600 font-medium">{c.batch_number}</td>
                      <td className="py-3-5 px-4 text-slate-600">{c.complaint_category}</td>
                      <td className="py-3-5 px-4">
                        <span className={`px-2 py-0.5 rounded text-2xs font-semibold ${getSeverityBadge(c.severity)}`}>
                          {c.severity}
                        </span>
                      </td>
                      <td className="py-3-5 px-4">
                        <span className="bg-emerald-500-10 text-emerald-400 border border-emerald-500-20 px-2 py-0.5 rounded text-2xs font-bold uppercase">
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3-5 px-4 text-right">
                        <span className="text-2xs font-bold text-indigo-600 group-hover:underline transition-all">
                          Inspect &rarr;
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="py-8 text-center text-xs text-slate-400">
                      No matching complaint records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* -------------------- 3. DETAIL OVERLAY VIEW -------------------- */}
      {viewType === 'history' && selectedComplaint && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-white-5">
            <div className="flex items-center gap-2">
              <button 
                onClick={handleCloseDetail}
                className="text-xs font-semibold text-slate-500 hover:text-slate-700 transition-colors"
              >
                &larr; Back to Database
              </button>
              <span className="text-slate-300">/</span>
              <span className="text-xs text-indigo-600 font-bold">Complaint ID #{selectedComplaint.id}</span>
            </div>
            <span className="bg-emerald-500-10 text-emerald-400 border border-emerald-500-20 px-2-5 py-0.5 rounded text-2xs font-bold uppercase tracking-wider">
              {selectedComplaint.status}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="card-glass p-6 space-y-6">
                <div>
                  <h2 className="text-base font-bold text-slate-800 tracking-wide">{selectedComplaint.product_name}</h2>
                  <p className="text-2xs text-slate-500 mt-0-5">Strength/Grade: {selectedComplaint.product_strength || 'N/A'}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-950-40 p-2-5 rounded-xl border border-white-5">
                    <span className="text-3xs font-extrabold text-slate-400 uppercase tracking-widest block mb-0-5">Batch/Lot Number</span>
                    <span className="text-xs font-bold text-slate-800">{selectedComplaint.batch_number}</span>
                  </div>
                  <div className="bg-slate-950-40 p-2-5 rounded-xl border border-white-5">
                    <span className="text-3xs font-extrabold text-slate-400 uppercase tracking-widest block mb-0-5">Mfg / Expiry Dates</span>
                    <span className="text-xs font-bold text-slate-700">
                      {selectedComplaint.manufacturing_date || 'N/A'} / {selectedComplaint.expiry_date || 'N/A'}
                    </span>
                  </div>
                  <div className="bg-slate-950-40 p-2-5 rounded-xl border border-white-5">
                    <span className="text-3xs font-extrabold text-slate-400 uppercase tracking-widest block mb-0-5">Affected Qty</span>
                    <span className="text-xs font-bold text-slate-800">{selectedComplaint.affected_quantity || 'N/A'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-950-40 p-2-5 rounded-xl border border-white-5">
                    <span className="text-3xs font-extrabold text-slate-400 uppercase tracking-widest block mb-0-5">Facility / Line</span>
                    <span className="text-xs font-bold text-slate-700">{selectedComplaint.facility_location || 'N/A'}</span>
                  </div>
                  <div className="bg-slate-950-40 p-2-5 rounded-xl border border-white-5">
                    <span className="text-3xs font-extrabold text-slate-400 uppercase tracking-widest block mb-0-5">Material Status</span>
                    <span className="text-xs font-bold text-slate-700">{selectedComplaint.material_status || 'N/A'}</span>
                  </div>
                  <div className="bg-slate-950-40 p-2-5 rounded-xl border border-white-5">
                    <span className="text-3xs font-extrabold text-slate-400 uppercase tracking-widest block mb-0-5">Defect Category</span>
                    <span className="text-xs font-bold text-slate-700">{selectedComplaint.complaint_category || 'N/A'}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-3xs font-extrabold text-slate-500 uppercase tracking-widest block">Original Complaint Description</span>
                  <div className="text-xs text-slate-700 leading-relaxed bg-slate-950-20 p-4 rounded-xl border border-white-5 whitespace-pre-wrap">
                    {selectedComplaint.description}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-950-20 p-4 rounded-xl border border-white-5">
                    <span className="text-3xs font-extrabold text-indigo-700 uppercase tracking-widest block mb-1">Customer / Source</span>
                    <span className="text-xs font-bold text-slate-800 block">{selectedComplaint.customer_name || 'Anonymous Patient'}</span>
                    <span className="text-3xs text-slate-400">Source: {selectedComplaint.complaint_source}</span>
                  </div>
                  <div className="bg-slate-950-20 p-4 rounded-xl border border-white-5 flex flex-col justify-center">
                    <span className="text-3xs font-extrabold text-indigo-700 uppercase tracking-widest block mb-1">Registration Date</span>
                    <span className="text-xs font-bold text-slate-800">
                      {new Date(selectedComplaint.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Copilot Risk card details inside inspect view */}
              <div className="bg-copilot-card p-6 border border-white-10 rounded-2xl space-y-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-700">
                  <ShieldAlert className="w-4 h-4 text-indigo-600" />
                  AI copilot risk assessment details
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white p-3 rounded-xl border border-white-5">
                    <span className="text-3xs font-extrabold text-slate-500 uppercase tracking-widest block">Suggested Severity</span>
                    <span className={`px-2 py-0.5 rounded text-3xs font-bold inline-block mt-1 ${getSeverityBadge(selectedComplaint.severity)}`}>
                      {selectedComplaint.severity}
                    </span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-white-5">
                    <span className="text-3xs font-extrabold text-slate-500 uppercase tracking-widest block">Suggested Next Action</span>
                    <span className="text-xs font-bold text-slate-800 block mt-1">{selectedComplaint.suggested_next_action}</span>
                  </div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-white-5">
                  <span className="text-3xs font-extrabold text-slate-500 uppercase tracking-widest block">Initial Risk Assessment</span>
                  <p className="text-xs text-slate-700 mt-1 leading-relaxed">{selectedComplaint.initial_risk_assessment}</p>
                </div>
              </div>
            </div>

            {/* Chat History Panel */}
            <div className="lg:col-span-1">
              <div className="bg-slate-900-60 rounded-2xl border border-white-5 p-5 shadow-xl flex flex-col h-[580px]">
                <div className="pb-3 border-b border-white-5 mb-3">
                  <h3 className="text-xs font-bold text-slate-800">AI Case Copilot</h3>
                  <p className="text-3xs text-slate-500">Consult on this specific saved complaint record</p>
                </div>

                <div className="flex-1 overflow-y-auto mb-3 p-3 bg-slate-950-20 border border-white-5 rounded-xl space-y-3 min-h-[200px]">
                  {chatHistory.length > 0 ? (
                    chatHistory.map((chat, idx) => (
                      <div
                        key={idx}
                        className={`flex flex-col ${
                          chat.sender === 'user' ? 'ml-auto items-end max-w-85' : 'mr-auto items-start max-w-85'
                        }`}
                      >
                        <span className="text-3xs text-slate-400 font-semibold mb-0.5 uppercase tracking-wide">
                          {chat.sender === 'user' ? 'QA Officer' : 'AI Copilot'}
                        </span>
                        <div
                          className={`p-2.5 rounded-xl text-2xs leading-relaxed whitespace-pre-wrap ${
                            chat.sender === 'user'
                              ? 'chat-user-message'
                              : 'chat-system-message'
                          }`}
                        >
                          {chat.message}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="h-full flex items-center justify-center text-center p-4">
                      <p className="text-3xs text-slate-400 leading-relaxed">
                        No previous discussions logged. Ask the copilot questions about the root causes, batch analysis, or regulatory compliance.
                      </p>
                    </div>
                  )}
                  
                  {chatLoading && (
                    <div className="flex flex-col items-start max-w-85">
                      <span className="text-3xs text-slate-400 font-semibold mb-0.5 uppercase">AI Copilot</span>
                      <div className="chat-system-message p-2 flex items-center gap-1.5">
                        <Loader2 className="w-3 text-indigo-400 animate-spin" />
                        <span className="text-3xs text-slate-500">Consulting records...</span>
                      </div>
                    </div>
                  )}
                </div>

                <form onSubmit={handleSendChat} className="flex gap-1.5">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask questions about this case..."
                    className="flex-1 text-2xs bg-white border border-white-10 rounded px-3 py-1.5 text-slate-800 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!chatInput.trim() || chatLoading}
                    className="bg-indigo-600 hover:bg-indigo-500 p-2 rounded text-white transition-all shadow-md flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Send className="w-3-5 h-3-5" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
