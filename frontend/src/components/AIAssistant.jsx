import React, { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { extractComplaint, sendChatMessage } from '../store/complaintSlice';
import { UploadCloud, Paperclip, Send, Loader2, Check, FileText, File } from 'lucide-react';

export default function AIAssistant() {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  
  const {
    currentExtracted,
    isExtracting,
    extractionProgress,
    chatHistory,
    chatLoading,
    groqApiKey,
    selectedComplaint
  } = useSelector((state) => state.complaints);

  const [chatInput, setChatInput] = useState('');
  const [showPasteArea, setShowPasteArea] = useState(false);
  const [pasteInput, setPasteInput] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  // Handle file select
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      dispatch(extractComplaint({ file, apiKey: groqApiKey }));
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      dispatch(extractComplaint({ file, apiKey: groqApiKey }));
    }
  };

  // Submit chat input (triggers extraction or conversation)
  const handleSubmitChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading || isExtracting) return;

    const message = chatInput;
    setChatInput('');

    // If we don't have an extraction yet, this first text input triggers the extraction workflow!
    if (!currentExtracted && !selectedComplaint) {
      dispatch(extractComplaint({ text: message, apiKey: groqApiKey }));
    } else {
      // Otherwise, it acts as a conversation with the Copilot about the active complaint context
      const complaintId = selectedComplaint?.id || null;
      dispatch(sendChatMessage({
        complaintId,
        message,
        chatHistory,
        currentExtracted,
        apiKey: groqApiKey
      }));
    }
  };

  const handlePasteExtract = (e) => {
    e.preventDefault();
    if (!pasteInput.trim() || isExtracting) return;
    dispatch(extractComplaint({ text: pasteInput, apiKey: groqApiKey }));
    setShowPasteArea(false);
    setPasteInput('');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col h-750px relative overflow-hidden">
      
      {/* Title Header */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="text-indigo-600">
            <UploadCloud className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800 tracking-wide">
              AI Complaint Intake Assistant
            </h2>
          </div>
        </div>
        <span className="bg-indigo-50 text-indigo-600 text-3xs font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
          Beta
        </span>
      </div>

      {/* Upload Zone & Paste Controls - Only show if not currently inspecting/completed */}
      {!currentExtracted && !selectedComplaint && (
        <div className="space-y-4 mb-4">
          
          {/* Drag & Drop Box */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current.click()}
            className={`border-2 border-dashed rounded-xl p-5 flex flex-col items-center justify-center cursor-pointer transition-all ${
              isDragOver 
                ? 'border-indigo-500 bg-indigo-50/40' 
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100/50'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf,.docx,.txt,.eml,.msg"
              className="hidden"
            />
            <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-xs text-slate-400 mb-2.5">
              <UploadCloud className="w-6 h-6 text-indigo-500" />
            </div>
            <p className="text-xs font-semibold text-slate-700 text-center">
              Drag & drop complaint document here
            </p>
            <p className="text-2xs text-indigo-500 font-medium text-center mt-1">
              or click to browse
            </p>
          </div>

          {/* OR Divider Line */}
          <div className="flex items-center justify-center my-3">
            <div className="h-px bg-slate-100 flex-1" />
            <span className="text-3xs font-extrabold uppercase text-slate-400 px-3 tracking-widest">or</span>
            <div className="h-px bg-slate-100 flex-1" />
          </div>

          {/* Paste complaint button */}
          {!showPasteArea ? (
            <button
              onClick={() => setShowPasteArea(true)}
              className="w-full py-2 border border-slate-200 hover:border-slate-300 bg-white rounded-xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 shadow-xs transition-all"
            >
              <FileText className="w-4 h-4 text-slate-400" />
              Paste Complaint Text / Email
            </button>
          ) : (
            <form onSubmit={handlePasteExtract} className="space-y-3">
              <textarea
                value={pasteInput}
                onChange={(e) => setPasteInput(e.target.value)}
                placeholder="Paste raw email details or complaint transcript..."
                rows={4}
                className="w-full text-xs p-3 bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-all"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPasteArea(false)}
                  className="px-3 py-1.5 text-2xs font-semibold text-slate-500 hover:text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!pasteInput.trim() || isExtracting}
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 text-white rounded-lg text-2xs font-semibold shadow-sm transition-all"
                >
                  Extract details
                </button>
              </div>
            </form>
          )}

          {/* Formats Info Tag */}
          <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-3xs leading-relaxed text-emerald-800 flex items-start gap-2.5">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full mt-1 flex-shrink-0" />
            <div>
              <span className="font-extrabold uppercase tracking-wider block mb-0.5">Supported formats: PDF, DOCX, TXT, EML</span>
              <span className="text-emerald-600">Max file size: 10MB</span>
            </div>
          </div>

        </div>
      )}

      {/* Extraction Progress Info Box */}
      {isExtracting && (
        <div className="mb-4 space-y-2 animate-pulse">
          <div className="flex justify-between items-center text-3xs font-extrabold text-slate-500 uppercase tracking-widest">
            <span>Extraction Progress</span>
            <span>{extractionProgress}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-indigo-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${extractionProgress}%` }}
            />
          </div>
          <p className="text-3xs text-slate-400 font-medium">
            Analyzing document content and extracting key details... Please wait, this may take a few moments.
          </p>
        </div>
      )}

      {/* AI Assistant Chat Log Heading */}
      {(currentExtracted || selectedComplaint) && (
        <div className="text-3xs font-extrabold text-slate-400 uppercase tracking-widest mb-2.5">
          AI Assistant
        </div>
      )}

      {/* Chat messages container */}
      <div className="flex-1 overflow-y-auto mb-4 p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-4 min-h-[150px]">
        {/* Initial welcoming greeting from Copilot */}
        <div className="flex flex-col items-start max-w-85">
          <div className="flex items-start gap-2.5">
            <div className="w-6 h-6 rounded-full bg-indigo-5 flex items-center justify-center text-indigo-600 border border-indigo-100 flex-shrink-0 mt-1">
              <File className="w-3 h-3" />
            </div>
            <div>
              <span className="text-3xs text-slate-400 font-extrabold uppercase tracking-wider">AI Copilot</span>
              <div className="chat-system-message mt-1 text-xs whitespace-pre-wrap">
                Upload a complaint document or paste text above. I will automatically extract the details and populate the form for you.
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic chat history */}
        {chatHistory.map((chat, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${
              chat.sender === 'user' ? 'ml-auto items-end max-w-85' : 'mr-auto items-start max-w-85'
            }`}
          >
            {chat.sender === 'user' ? (
              // User message bubble
              <div className="flex flex-col items-end">
                <span className="text-3xs text-slate-400 font-extrabold uppercase tracking-wider">QA Officer</span>
                <div className="chat-user-message mt-1 text-xs whitespace-pre-wrap">
                  {chat.message}
                </div>
              </div>
            ) : (
              // System/Assistant message bubble
              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100 flex-shrink-0 mt-1">
                  <Check className="w-3 h-3" />
                </div>
                <div>
                  <span className="text-3xs text-slate-400 font-extrabold uppercase tracking-wider">AI Copilot</span>
                  <div className="chat-system-message mt-1 text-xs whitespace-pre-wrap">
                    {chat.message}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
        
        {/* Loading Indicator */}
        {chatLoading && (
          <div className="flex items-start gap-2.5 max-w-85">
            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200 flex-shrink-0 mt-1 animate-spin">
              <Loader2 className="w-3 h-3" />
            </div>
            <div>
              <span className="text-3xs text-slate-400 font-extrabold uppercase tracking-wider">AI Copilot</span>
              <div className="chat-system-message mt-1 text-xs flex items-center gap-2">
                <Loader2 className="w-3 h-3 text-indigo-500 animate-spin" />
                <span>Consulting records...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input box */}
      <form onSubmit={handleSubmitChat} className="relative flex items-center bg-white border border-slate-200 rounded-xl shadow-xs px-4 py-2 gap-2">
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          placeholder="Ask me anything about this complaint..."
          className="flex-grow text-xs bg-transparent border-0 outline-none focus:ring-0 p-0 text-slate-800 placeholder-slate-400"
          style={{ border: 'none', boxShadow: 'none', background: 'transparent' }}
          disabled={chatLoading || isExtracting}
        />

        {/* Submit arrow button */}
        <button
          type="submit"
          disabled={!chatInput.trim() || chatLoading || isExtracting}
          className={`p-1.5 rounded-lg text-white transition-all flex items-center justify-center ${
            chatInput.trim() && !chatLoading && !isExtracting
              ? 'bg-indigo-600 hover:bg-indigo-500 shadow-md'
              : 'bg-slate-300 cursor-not-allowed'
          }`}
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* Footer Text */}
      <p className="text-3xs text-slate-400 text-center font-extrabold tracking-widest mt-4">
        AI responses may contain errors. Please verify information.
      </p>
    </div>
  );
}
