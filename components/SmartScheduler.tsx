import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';
import { AiParsedBooking } from '../types';
import { Sparkles, Loader2, Send } from 'lucide-react';

interface SmartSchedulerProps {
  onParsed: (data: AiParsedBooking) => void;
  onClose: () => void;
}

const SmartScheduler: React.FC<SmartSchedulerProps> = ({ onParsed, onClose }) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError('');

    const result = await GeminiService.parsePromptWithGemini(prompt);
    setLoading(false);

    if (result) {
      onParsed(result);
      onClose();
    } else {
      setError('Could not understand the request. Please try again or use the manual form.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-indigo-100">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-6 h-6 animate-pulse" />
            <h2 className="text-xl font-bold">Smart AI Scheduler</h2>
          </div>
          <p className="text-indigo-100 text-sm">
            Describe your meeting needs naturally, and we'll fill the form for you.
          </p>
        </div>
        
        <div className="p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              What do you need?
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., I need a conference room for 10 people next Tuesday at 2 PM for our Quarterly Review."
              className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent min-h-[120px] resize-none text-gray-800 placeholder-gray-400"
            />
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAnalyze}
              disabled={loading || !prompt.trim()}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Auto-Fill Form
                </>
              )}
            </button>
          </div>
        </div>
        
        {/* Sample prompts */}
        <div className="bg-gray-50 p-4 border-t border-gray-100">
          <p className="text-xs text-gray-500 font-semibold mb-2 uppercase tracking-wider">Try saying:</p>
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={() => setPrompt("Marketing sync every Monday at 10am for 1 hour in the Innovation Lab")}
              className="text-xs bg-white border border-gray-200 px-3 py-1.5 rounded-full text-gray-600 hover:border-indigo-300 hover:text-indigo-600 transition-colors"
            >
              "Marketing sync every Monday..."
            </button>
            <button 
              onClick={() => setPrompt("Client presentation tomorrow at 2pm for 5 people")}
              className="text-xs bg-white border border-gray-200 px-3 py-1.5 rounded-full text-gray-600 hover:border-indigo-300 hover:text-indigo-600 transition-colors"
            >
              "Client presentation tomorrow..."
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartScheduler;