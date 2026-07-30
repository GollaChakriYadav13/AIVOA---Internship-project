import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

// Thunks for API Calls
export const extractComplaint = createAsyncThunk(
  'complaints/extract',
  async ({ text, file, apiKey }, { rejectWithValue, dispatch }) => {
    try {
      const formData = new FormData();
      if (file) {
        formData.append('file', file);
      } else if (text) {
        formData.append('text', text);
      } else {
        throw new Error('Either text or file must be provided');
      }

      // Simulate extraction progress bar increments
      dispatch(setExtractionProgress(10));
      const interval = setInterval(() => {
        dispatch(incrementProgress(15));
      }, 300);

      const headers = {};
      if (apiKey) {
        headers['x-groq-key'] = apiKey;
      }

      const response = await fetch(`${BASE_URL}/extract`, {
        method: 'POST',
        headers,
        body: formData,
      });

      clearInterval(interval);
      dispatch(setExtractionProgress(100));

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to extract complaint details');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      dispatch(setExtractionProgress(0));
      return rejectWithValue(error.message);
    }
  }
);

export const saveComplaint = createAsyncThunk(
  'complaints/save',
  async (complaintData, { rejectWithValue }) => {
    try {
      const response = await fetch(`${BASE_URL}/complaints`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(complaintData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to save complaint');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchComplaints = createAsyncThunk(
  'complaints/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${BASE_URL}/complaints`);
      if (!response.ok) {
        throw new Error('Failed to fetch complaints history');
      }
      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchComplaintDetails = createAsyncThunk(
  'complaints/fetchDetails',
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(`${BASE_URL}/complaints/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch complaint details');
      }
      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const sendChatMessage = createAsyncThunk(
  'complaints/sendChat',
  async ({ complaintId, message, chatHistory, currentExtracted, apiKey }, { rejectWithValue }) => {
    try {
      const headers = {
        'Content-Type': 'application/json',
      };
      if (apiKey) {
        headers['x-groq-key'] = apiKey;
      }

      const response = await fetch(`${BASE_URL}/chat`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          complaint_id: complaintId,
          message,
          chat_history: chatHistory,
          current_extracted_fields: currentExtracted,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to send message');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchStatistics = createAsyncThunk(
  'complaints/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${BASE_URL}/statistics`);
      if (!response.ok) {
        throw new Error('Failed to fetch analytics statistics');
      }
      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  complaints: [],
  selectedComplaint: null,
  statistics: {
    total_complaints: 0,
    severity: {},
    priority: {},
    complaint_type: {},
    product_name: {},
  },
  activeTab: 'log', // 'log' or 'history' or 'analytics'
  currentExtracted: null, // { extracted_fields, risk_assessment }
  isExtracting: false,
  extractionProgress: 0,
  chatHistory: [],
  chatLoading: false,
  groqApiKey: localStorage.getItem('groq_api_key') || '',
  loading: false,
  error: null,
  successMessage: null,
};

const complaintSlice = createSlice({
  name: 'complaints',
  initialState,
  reducers: {
    setApiKey: (state, action) => {
      state.groqApiKey = action.payload;
      localStorage.setItem('groq_api_key', action.payload);
    },
    setActiveTab: (state, action) => {
      state.activeTab = action.payload;
      state.error = null;
      state.successMessage = null;
    },
    setSelectedComplaint: (state, action) => {
      state.selectedComplaint = action.payload;
      if (action.payload && action.payload.chat_messages) {
        state.chatHistory = action.payload.chat_messages.map(m => ({
          sender: m.sender,
          message: m.message,
        }));
      } else {
        state.chatHistory = [];
      }
    },
    updateExtractedField: (state, action) => {
      const { field, value } = action.payload;
      if (!state.currentExtracted) {
        state.currentExtracted = {
          extracted_fields: {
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
            priority: 'Awaiting AI extraction...'
          },
          risk_assessment: {
            completeness_status: JSON.stringify({
              product_name: false,
              batch_number: false,
              description: false,
              customer_name: false
            }),
            risk_classification: 'Low',
            risk_reasoning: '',
            root_cause_recommendation: '',
            capa_recommendation: '',
            duplicate_status: 'Not checked'
          }
        };
      }
      if (state.currentExtracted.extracted_fields) {
        state.currentExtracted.extracted_fields[field] = value;
      }
    },
    updateRiskField: (state, action) => {
      const { field, value } = action.payload;
      if (!state.currentExtracted) {
        state.currentExtracted = {
          extracted_fields: {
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
            priority: 'Awaiting AI extraction...'
          },
          risk_assessment: {
            completeness_status: JSON.stringify({
              product_name: false,
              batch_number: false,
              description: false,
              customer_name: false
            }),
            risk_classification: 'Low',
            risk_reasoning: '',
            root_cause_recommendation: '',
            capa_recommendation: '',
            duplicate_status: 'Not checked'
          }
        };
      }
      if (state.currentExtracted.risk_assessment) {
        state.currentExtracted.risk_assessment[field] = value;
      }
    },
    resetExtractionForm: (state) => {
      state.currentExtracted = null;
      state.chatHistory = [];
      state.extractionProgress = 0;
      state.error = null;
      state.successMessage = null;
    },
    setExtractionProgress: (state, action) => {
      state.extractionProgress = action.payload;
    },
    incrementProgress: (state, action) => {
      if (state.extractionProgress < 95) {
        state.extractionProgress += action.payload;
      }
    },
    clearMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Extraction
      .addCase(extractComplaint.pending, (state, action) => {
        state.isExtracting = true;
        state.extractionProgress = 0;
        state.error = null;
        state.currentExtracted = null;
        
        // Append user's original query or uploaded file name to the chat log
        const arg = action.meta?.arg;
        if (arg?.text) {
          state.chatHistory = [
            { sender: 'user', message: arg.text }
          ];
        } else if (arg?.file) {
          state.chatHistory = [
            { sender: 'user', message: `Uploaded document: ${arg.file.name}` }
          ];
        } else {
          state.chatHistory = [];
        }
      })
      .addCase(extractComplaint.fulfilled, (state, action) => {
        state.isExtracting = false;
        state.extractionProgress = 100;
        state.currentExtracted = action.payload;
        
        // Append system reply card
        state.chatHistory = [
          ...state.chatHistory,
          {
            sender: 'assistant',
            message: "Complaint parsed successfully. I've extracted the product details, mapped the batch information, and generated an initial risk assessment for the case.",
          },
        ];
      })
      .addCase(extractComplaint.rejected, (state, action) => {
        state.isExtracting = false;
        state.extractionProgress = 0;
        state.error = action.payload || 'Extraction failed';
      })
      // Save Complaint
      .addCase(saveComplaint.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveComplaint.fulfilled, (state, action) => {
        state.loading = false;
        state.complaints.unshift(action.payload);
        state.currentExtracted = null;
        state.chatHistory = [];
        state.successMessage = 'Complaint saved successfully to the QMS database.';
        state.activeTab = 'history'; // automatically switch to history log
      })
      .addCase(saveComplaint.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to save complaint';
      })
      // Fetch All
      .addCase(fetchComplaints.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchComplaints.fulfilled, (state, action) => {
        state.loading = false;
        state.complaints = action.payload;
      })
      .addCase(fetchComplaints.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch complaints';
      })
      // Fetch Details
      .addCase(fetchComplaintDetails.fulfilled, (state, action) => {
        state.selectedComplaint = action.payload;
        state.chatHistory = action.payload.chat_messages || [];
      })
      // Chat
      .addCase(sendChatMessage.pending, (state) => {
        state.chatLoading = true;
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.chatLoading = false;
        state.chatHistory = action.payload.chat_history;
        if (action.payload.extracted_fields) {
          if (state.currentExtracted) {
            state.currentExtracted.extracted_fields = {
              ...state.currentExtracted.extracted_fields,
              ...action.payload.extracted_fields
            };
          }
          if (state.selectedComplaint) {
            state.selectedComplaint = {
              ...state.selectedComplaint,
              ...action.payload.extracted_fields
            };
            const idx = state.complaints.findIndex(c => c.id === state.selectedComplaint.id);
            if (idx !== -1) {
              state.complaints[idx] = {
                ...state.complaints[idx],
                ...action.payload.extracted_fields
              };
            }
          }
        }
        if (action.payload.risk_assessment) {
          if (state.currentExtracted) {
            state.currentExtracted.risk_assessment = {
              ...state.currentExtracted.risk_assessment,
              ...action.payload.risk_assessment
            };
          }
          if (state.selectedComplaint) {
            state.selectedComplaint.risk_assessment = {
              ...state.selectedComplaint.risk_assessment,
              ...action.payload.risk_assessment
            };
            const idx = state.complaints.findIndex(c => c.id === state.selectedComplaint.id);
            if (idx !== -1) {
              state.complaints[idx].risk_assessment = {
                ...state.complaints[idx].risk_assessment,
                ...action.payload.risk_assessment
              };
            }
          }
        }
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.chatLoading = false;
        state.error = action.payload || 'Failed to send chat message';
      })
      // Stats
      .addCase(fetchStatistics.fulfilled, (state, action) => {
        state.statistics = action.payload;
      });
  },
});

export const {
  setApiKey,
  setActiveTab,
  setSelectedComplaint,
  updateExtractedField,
  updateRiskField,
  resetExtractionForm,
  setExtractionProgress,
  incrementProgress,
  clearMessages,
} = complaintSlice.actions;

export default complaintSlice.reducer;
