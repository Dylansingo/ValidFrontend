import React, { useState, useCallback } from 'react';
import { X, Upload, FileText, Folder, Code, Settings, Download, Copy } from 'lucide-react';
import { useBot } from '../contexts/BotContext';
import BotIntegrationService from '../services/BotIntegrationService';

const BotIntegrationModal = ({ isOpen, onClose }) => {
  const { theme } = useBot();
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [integrationType, setIntegrationType] = useState('file');
  const [botConfig, setBotConfig] = useState({
    name: '',
    host: 'localhost',
    port: '5001',
    protocol: 'ws'
  });
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showCode, setShowCode] = useState(false);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const files = Array.from(e.dataTransfer.files);
      handleFiles(files);
    }
  }, []);

  const handleFiles = (files) => {
    const newFiles = files.map(file => ({
      id: Date.now() + Math.random(),
      name: file.name,
      size: file.size,
      type: file.type,
      file: file,
      path: file.webkitRelativePath || file.name
    }));
    
    setUploadedFiles(prev => [...prev, ...newFiles]);
    setAnalysis(null); // Reset analysis when new files are added
    setShowCode(false);
  };

  const removeFile = (fileId) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
    setAnalysis(null);
    setShowCode(false);
  };

  const analyzeFiles = async () => {
    if (uploadedFiles.length === 0) return;
    
    setIsAnalyzing(true);
    try {
      const result = await BotIntegrationService.analyzeBotFiles(uploadedFiles);
      setAnalysis(result);
      
      // Update bot config based on analysis
      if (result.suggestedIntegration === 'http') {
        setBotConfig(prev => ({ ...prev, protocol: 'http' }));
      } else {
        setBotConfig(prev => ({ ...prev, protocol: 'ws' }));
      }
    } catch (error) {
      console.error('Error analyzing files:', error);
      alert('Error analyzing files. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      alert('Code copied to clipboard!');
    } catch (error) {
      console.error('Failed to copy:', error);
      alert('Failed to copy to clipboard. Please copy manually.');
    }
  };

  const downloadFile = (content, filename) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (uploadedFiles.length === 0) {
      alert('Please upload at least one Python bot file');
      return;
    }

    if (!botConfig.name.trim()) {
      alert('Please provide a bot name');
      return;
    }

    // Analyze files if not already done
    if (!analysis) {
      await analyzeFiles();
    }

    setShowCode(true);
  };

  const getModalClasses = () => {
    return theme === 'dark' 
      ? 'bg-gray-800 border-gray-700' 
      : 'bg-white border-gray-200 shadow-lg';
  };

  const getInputClasses = () => {
    return theme === 'dark'
      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500'
      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500';
  };

  const getTextClasses = () => {
    return theme === 'dark' ? 'text-white' : 'text-gray-900';
  };

  const getSubtextClasses = () => {
    return theme === 'dark' ? 'text-gray-300' : 'text-gray-600';
  };

  const getBorderClasses = () => {
    return theme === 'dark' ? 'border-gray-600' : 'border-gray-300';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className={`rounded-lg p-6 w-full max-w-6xl mx-4 border ${getModalClasses()}`}>
        <div className="flex justify-between items-center mb-6">
          <h2 className={`text-xl font-semibold ${getTextClasses()}`}>Integrate Existing Python Bot</h2>
          <button
            onClick={onClose}
            className={`text-gray-400 hover:text-gray-600 transition-colors ${theme === 'dark' ? 'hover:text-white' : 'hover:text-gray-800'}`}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {!showCode ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - File Upload */}
            <div>
              <h3 className={`text-lg font-medium mb-4 ${getTextClasses()}`}>Upload Bot Files</h3>
              
              {/* Integration Type Selection */}
              <div className="mb-4">
                <label className={`block text-sm font-medium mb-2 ${getSubtextClasses()}`}>
                  Integration Method
                </label>
                <div className="flex space-x-4">
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      value="file"
                      checked={integrationType === 'file'}
                      onChange={(e) => setIntegrationType(e.target.value)}
                      className="text-blue-600"
                    />
                    <span className={`text-sm ${getSubtextClasses()}`}>File Upload</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      value="folder"
                      checked={integrationType === 'folder'}
                      onChange={(e) => setIntegrationType(e.target.value)}
                      className="text-blue-600"
                    />
                    <span className={`text-sm ${getSubtextClasses()}`}>Folder Upload</span>
                  </label>
                </div>
              </div>

              {/* File Drop Zone */}
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive 
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                    : getBorderClasses()
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <Upload className={`w-12 h-12 mx-auto mb-4 ${dragActive ? 'text-blue-500' : 'text-gray-400'}`} />
                <p className={`text-lg font-medium mb-2 ${getTextClasses()}`}>
                  {dragActive ? 'Drop your files here' : 'Drag & drop your Python bot files'}
                </p>
                <p className={`text-sm ${getSubtextClasses()}`}>
                  {integrationType === 'file' 
                    ? 'Upload individual Python files (.py) or requirements.txt'
                    : 'Upload entire bot folder with all dependencies'
                  }
                </p>
                <p className={`text-xs mt-2 ${getSubtextClasses()}`}>
                  Supports: .py, .txt, .json, .yaml, .env files
                </p>
              </div>

              {/* Uploaded Files List */}
              {uploadedFiles.length > 0 && (
                <div className="mt-4">
                  <h4 className={`text-sm font-medium mb-2 ${getTextClasses()}`}>Uploaded Files</h4>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {uploadedFiles.map((file) => (
                      <div key={file.id} className={`flex items-center justify-between p-2 rounded border ${getBorderClasses()}`}>
                        <div className="flex items-center space-x-2">
                          <FileText className="w-4 h-4 text-gray-400" />
                          <span className={`text-sm ${getTextClasses()}`}>{file.name}</span>
                          <span className={`text-xs ${getSubtextClasses()}`}>({Math.round(file.size / 1024)}KB)</span>
                        </div>
                        <button
                          onClick={() => removeFile(file.id)}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                  
                  {/* Analyze Button */}
                  <button
                    onClick={analyzeFiles}
                    disabled={isAnalyzing}
                    className="mt-3 w-full px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                  >
                    {isAnalyzing ? 'Analyzing...' : 'Analyze Files'}
                  </button>
                </div>
              )}

              {/* Analysis Results */}
              {analysis && (
                <div className="mt-4 p-3 rounded-lg border border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-700/30">
                  <h4 className={`text-sm font-medium mb-2 text-green-800 dark:text-green-300`}>Analysis Results</h4>
                  <div className="text-xs text-green-700 dark:text-green-400 space-y-1">
                    <p>• Python files: {analysis.hasPythonFiles ? 'Yes' : 'No'}</p>
                    <p>• Requirements: {analysis.hasRequirements ? 'Yes' : 'No'}</p>
                    <p>• WebSocket support: {analysis.hasWebSocket ? 'Yes' : 'No'}</p>
                    <p>• HTTP support: {analysis.hasHTTP ? 'Yes' : 'No'}</p>
                    <p>• Trading logic: {analysis.hasTradingLogic ? 'Yes' : 'No'}</p>
                    <p>• Suggested integration: {analysis.suggestedIntegration.toUpperCase()}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Bot Configuration */}
            <div>
              <h3 className={`text-lg font-medium mb-4 ${getTextClasses()}`}>Bot Configuration</h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${getSubtextClasses()}`}>
                    Bot Name
                  </label>
                  <input
                    type="text"
                    value={botConfig.name}
                    onChange={(e) => setBotConfig(prev => ({ ...prev, name: e.target.value }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${getInputClasses()}`}
                    placeholder="My Trading Bot"
                    required
                  />
                </div>

                {/* Connection Settings */}
                <div className={`border-t pt-4 ${getBorderClasses()}`}>
                  <h4 className={`text-sm font-medium mb-3 ${getSubtextClasses()}`}>Connection Settings</h4>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${getSubtextClasses()}`}>Protocol</label>
                      <select
                        value={botConfig.protocol}
                        onChange={(e) => setBotConfig(prev => ({ ...prev, protocol: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${getInputClasses()}`}
                      >
                        <option value="ws">WebSocket</option>
                        <option value="wss">WebSocket (SSL)</option>
                        <option value="http">HTTP</option>
                        <option value="https">HTTP (SSL)</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${getSubtextClasses()}`}>Host</label>
                      <input
                        type="text"
                        value={botConfig.host}
                        onChange={(e) => setBotConfig(prev => ({ ...prev, host: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${getInputClasses()}`}
                        placeholder="localhost"
                      />
                    </div>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${getSubtextClasses()}`}>Port</label>
                      <input
                        type="number"
                        value={botConfig.port}
                        onChange={(e) => setBotConfig(prev => ({ ...prev, port: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${getInputClasses()}`}
                        placeholder="5001"
                        min="1"
                        max="65535"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Integration Instructions */}
                <div className={`border-t pt-4 ${getBorderClasses()}`}>
                  <h4 className={`text-sm font-medium mb-3 ${getSubtextClasses()}`}>Integration Instructions</h4>
                  
                  <div className={`p-3 rounded-lg border ${theme === 'dark' ? 'bg-blue-900/20 border-blue-700/30' : 'bg-blue-50 border-blue-200'}`}>
                    <div className="flex items-start space-x-2">
                      <Code className={`w-4 h-4 mt-0.5 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-500'}`} />
                      <div className="text-sm">
                        <p className={`font-medium ${theme === 'dark' ? 'text-blue-300' : 'text-blue-800'}`}>
                          How to integrate your existing bot:
                        </p>
                        <ol className={`list-decimal list-inside mt-2 space-y-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                          <li>Upload your Python bot files above</li>
                          <li>Configure the connection settings</li>
                          <li>Click "Integrate Bot" to generate integration code</li>
                          <li>Copy the generated code to your bot</li>
                          <li>Start your bot and connect from the frontend</li>
                        </ol>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className={`px-4 py-2 transition-colors ${theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-800'}`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploadedFiles.length === 0}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                  >
                    Generate Integration Code
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          /* Code Display Section */
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className={`text-lg font-medium ${getTextClasses()}`}>Generated Integration Code</h3>
              <div className="flex space-x-2">
                <button
                  onClick={() => copyToClipboard(analysis.integrationCode)}
                  className="flex items-center space-x-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  <Copy className="w-4 h-4" />
                  <span>Copy Code</span>
                </button>
                <button
                  onClick={() => downloadFile(analysis.integrationCode, 'valis_integration.py')}
                  className="flex items-center space-x-2 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                </button>
                <button
                  onClick={() => setShowCode(false)}
                  className="px-3 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                >
                  Back
                </button>
              </div>
            </div>

            {/* Code Display */}
            <div className={`border rounded-lg overflow-hidden ${getBorderClasses()}`}>
              <div className={`px-4 py-2 border-b ${getBorderClasses()} bg-gray-50 dark:bg-gray-700`}>
                <span className={`text-sm font-medium ${getSubtextClasses()}`}>
                  {analysis.suggestedIntegration === 'websocket' ? 'WebSocket Integration' : 'HTTP Integration'} Code
                </span>
              </div>
              <pre className={`p-4 overflow-x-auto text-sm ${getTextClasses()}`}>
                <code>{analysis.integrationCode}</code>
              </pre>
            </div>

            {/* Next Steps */}
            <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-green-900/20 border-green-700/30' : 'bg-green-50 border-green-200'}`}>
              <h4 className={`text-sm font-medium mb-2 text-green-800 dark:text-green-300`}>Next Steps</h4>
              <ol className={`text-sm text-green-700 dark:text-green-400 space-y-1 list-decimal list-inside`}>
                <li>Copy the generated code to your Python bot</li>
                <li>Install required dependencies: <code className="bg-green-100 dark:bg-green-800 px-1 rounded">pip install websockets</code></li>
                <li>Start your bot with the integration code</li>
                <li>Add the bot to VALIS frontend with the connection details you configured</li>
                <li>Your bot should now appear in the dashboard!</li>
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BotIntegrationModal; 