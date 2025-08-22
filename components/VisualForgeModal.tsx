
import React, { useState, useEffect, useRef } from 'react';
import { DesignAsset, AnalysisMessage } from '../types';
import { getVisualForgeAnalysis } from '../services/api';
import Spinner from './Spinner';
import { ICONS } from '../constants';
import Icon from './Icon';

interface VisualForgeModalProps {
  asset: DesignAsset | null;
  onClose: () => void;
}

const VisualForgeModal: React.FC<VisualForgeModalProps> = ({ asset, onClose }) => {
  const [messages, setMessages] = useState<AnalysisMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (asset) {
      setMessages([{ sender: 'ai', text: "I am VisualForge. Ask me to analyze this visualization. You can ask about materials, stress points, or components." }]);
    } else {
        setMessages([]);
    }
  }, [asset]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isLoading || !asset) return;

    const userMessage: AnalysisMessage = { sender: 'user', text: userInput };
    setMessages(prev => [...prev, userMessage]);
    setUserInput('');
    setIsLoading(true);

    try {
      const aiResponseText = await getVisualForgeAnalysis(asset, userInput);
      const aiMessage: AnalysisMessage = { sender: 'ai', text: aiResponseText };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Failed to get analysis from VisualForge", error);
      const errorMessage: AnalysisMessage = { sender: 'ai', text: "Sorry, I encountered an error while analyzing. Please try again." };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!asset) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 z-50 flex justify-center items-center" onClick={onClose}>
      <div
        className="bg-gray-900/70 backdrop-blur-md rounded-xl shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col border border-gray-700 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-shrink-0 p-4 border-b border-gray-700 flex justify-between items-center">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="text-orange-500"><Icon>{ICONS.wand}</Icon></span>
                VisualForge Analysis
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button>
        </div>
        
        <div className="flex-grow p-4 overflow-hidden">
            <img src={asset.assetUrl} alt={asset.metadata?.name || 'Visualization'} className="w-full h-1/2 object-contain rounded-lg bg-black/20" />
        </div>

        <div className="flex-grow flex flex-col overflow-hidden px-4 pb-4">
            <div className="flex-grow overflow-y-auto space-y-4 pr-2">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                        {msg.sender === 'ai' && <div className="flex-shrink-0 w-8 h-8 rounded-full bg-orange-800/50 flex items-center justify-center text-orange-400"><Icon>{ICONS.wand}</Icon></div>}
                        <div className={`max-w-md p-3 rounded-lg ${msg.sender === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-300'}`}>
                            <p className="text-sm">{msg.text}</p>
                        </div>
                    </div>
                ))}
                {isLoading && (
                     <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-orange-800/50 flex items-center justify-center text-orange-400"><Icon>{ICONS.wand}</Icon></div>
                        <div className="max-w-md p-3 rounded-lg bg-gray-800 text-gray-300">
                           <Spinner/>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSubmit} className="flex-shrink-0 mt-4 flex items-center gap-3">
                <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="Ask VisualForge..."
                    className="flex-grow bg-gray-700 border border-gray-600 rounded-lg shadow-sm py-2 px-4 text-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    disabled={isLoading}
                />
                <button type="submit" disabled={isLoading || !userInput.trim()} className="bg-orange-600 hover:bg-orange-700 text-white font-bold p-2.5 rounded-lg transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed">
                    <Icon>{ICONS.send}</Icon>
                </button>
            </form>
        </div>
      </div>
    </div>
  );
};

export default VisualForgeModal;
