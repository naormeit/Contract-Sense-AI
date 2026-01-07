
import React, { useState, useRef } from 'react';
import { Shield, Search, Globe, AlertCircle, FileText, CheckCircle, Info, Upload, Printer, Download, PieChart, ChevronRight } from 'lucide-react';
import { JURISDICTIONS, ContractAnalysis, RiskLevel } from './types';
import { analyzeContract } from './services/geminiService';
import { ClauseItem } from './components/ClauseItem';
import { RiskBadge } from './components/RiskBadge';

const App: React.FC = () => {
  const [contractText, setContractText] = useState('');
  const [jurisdiction, setJurisdiction] = useState(JURISDICTIONS[0]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<ContractAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = async () => {
    if (!contractText.trim()) return;
    
    setIsAnalyzing(true);
    setError(null);
    setAnalysis(null);

    try {
      const result = await analyzeContract(contractText, jurisdiction);
      setAnalysis(result);
    } catch (err: any) {
      setError(err.message || "Something went wrong during analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setContractText(text);
    };
    reader.readAsText(file);
  };

  const handleDownload = () => {
    if (!analysis) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(analysis, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `contract_analysis_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const getRiskGradient = (level: RiskLevel) => {
    switch(level) {
      case RiskLevel.HIGH: return 'from-red-50 to-red-100 border-red-200';
      case RiskLevel.MEDIUM: return 'from-yellow-50 to-yellow-100 border-yellow-200';
      default: return 'from-green-50 to-green-100 border-green-200';
    }
  };

  const getRiskStats = () => {
    if (!analysis) return { low: 0, medium: 0, high: 0 };
    return analysis.clauses.reduce((acc, c) => {
      const level = c.risk_level.toLowerCase();
      if (level.includes('low')) acc.low++;
      else if (level.includes('high')) acc.high++;
      else acc.medium++;
      return acc;
    }, { low: 0, medium: 0, high: 0 });
  };

  const stats = getRiskStats();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50 no-print">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg shadow-md shadow-indigo-100">
              <Shield className="text-white" size={20} />
            </div>
            <h1 className="text-xl font-black text-gray-900 tracking-tighter">ContractWise<span className="text-indigo-600">AI</span></h1>
          </div>
          <div className="hidden sm:flex items-center gap-6 text-sm">
            <span className="flex items-center gap-1.5 text-gray-600 font-medium">
              <CheckCircle size={14} className="text-green-500" /> Professional Grade
            </span>
            <span className="flex items-center gap-1.5 text-gray-600 font-medium">
              <CheckCircle size={14} className="text-green-500" /> Informed Signing
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        {!analysis && !isAnalyzing ? (
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-xs font-bold mb-6 tracking-widest uppercase">
                <Globe size={14} /> Now Supporting {JURISDICTIONS.length} Jurisdictions
              </div>
              <h2 className="text-5xl font-extrabold text-gray-900 mb-6 leading-tight tracking-tight">
                Review contracts like <br/><span className="text-indigo-600">an absolute pro.</span>
              </h2>
              <p className="text-xl text-gray-500 max-w-2xl mx-auto">
                Paste your agreement, pick your jurisdiction, and let Gemini dissect every clause for hidden risks.
              </p>
            </div>

            <div className="bg-white rounded-3xl shadow-xl shadow-indigo-100/50 border border-indigo-50 p-6 md:p-10 space-y-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <FileText size={200} className="text-indigo-900" />
              </div>

              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-bold text-gray-800 flex items-center gap-2">
                    <FileText size={18} className="text-indigo-600" /> Contract Agreement Text
                  </label>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5 transition-colors"
                  >
                    <Upload size={14} /> Upload .txt file
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                    accept=".txt" 
                    className="hidden" 
                  />
                </div>
                <textarea
                  className="w-full h-80 p-5 rounded-2xl border border-gray-100 bg-gray-50/50 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 transition-all text-sm leading-relaxed outline-none"
                  placeholder="Paste the full text of your agreement (Terms of Service, MSA, NDA, etc.)..."
                  value={contractText}
                  onChange={(e) => setContractText(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end relative">
                <div>
                  <label className="block text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <Globe size={18} className="text-indigo-600" /> Governing Jurisdiction
                  </label>
                  <div className="relative">
                    <select
                      className="w-full p-4 rounded-xl border border-gray-100 bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 text-sm appearance-none cursor-pointer shadow-sm font-medium"
                      value={jurisdiction}
                      onChange={(e) => setJurisdiction(e.target.value)}
                    >
                      {JURISDICTIONS.map(j => <option key={j} value={j}>{j}</option>)}
                    </select>
                    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                      <ChevronRight size={16} className="text-gray-400 rotate-90" />
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleAnalyze}
                  disabled={!contractText.trim()}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white font-bold py-4 px-8 rounded-2xl transition-all shadow-xl shadow-indigo-200 flex items-center justify-center gap-3 transform hover:-translate-y-1 active:scale-95"
                >
                  <Search size={20} /> Run AI Risk Analysis
                </button>
              </div>
            </div>

            <div className="mt-12 bg-white/60 backdrop-blur rounded-2xl p-6 border border-white flex gap-4 items-center">
              <div className="bg-blue-100 p-2.5 rounded-full">
                <Info className="text-blue-600" size={24} />
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">
                <span className="font-bold text-gray-900 block mb-0.5">Disclaimer & Privacy</span>
                Our AI analyzes legal patterns to help you negotiate better. This is not legal advice. We do not store your contract text after analysis.
              </p>
            </div>
          </div>
        ) : isAnalyzing ? (
          <div className="max-w-3xl mx-auto py-32 flex flex-col items-center">
            <div className="relative w-24 h-24 mb-10">
              <div className="absolute inset-0 border-8 border-indigo-100 rounded-full"></div>
              <div className="absolute inset-0 border-8 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Shield className="text-indigo-600 animate-pulse" size={32} />
              </div>
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-3 tracking-tight">Scanning for Red Flags...</h3>
            <p className="text-gray-500 text-center max-w-md font-medium">
              We're processing the clauses and comparing them against standard market benchmarks for {jurisdiction}.
            </p>
            <div className="mt-12 flex gap-3">
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
            </div>
          </div>
        ) : analysis ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 no-print">
              <button 
                onClick={() => setAnalysis(null)}
                className="text-sm font-bold text-gray-500 hover:text-indigo-600 flex items-center gap-2 transition-colors px-4 py-2 bg-white rounded-lg border border-gray-100 shadow-sm"
              >
                ← Back to Upload
              </button>
              <div className="flex gap-3">
                <button 
                  onClick={() => window.print()}
                  className="bg-white text-gray-700 px-5 py-2 rounded-xl text-sm font-bold border border-gray-200 hover:bg-gray-50 flex items-center gap-2 transition-all shadow-sm"
                >
                  <Printer size={16} /> Print Report
                </button>
                <button 
                  onClick={handleDownload}
                  className="bg-indigo-600 text-white px-5 py-2 rounded-xl text-sm font-bold border border-indigo-600 hover:bg-indigo-700 flex items-center gap-2 transition-all shadow-lg shadow-indigo-100"
                >
                  <Download size={16} /> Save Analysis (JSON)
                </button>
              </div>
            </div>

            {/* Print Only Header */}
            <div className="hidden print:block mb-10 text-center border-b pb-8">
              <h1 className="text-3xl font-black mb-2">ContractWise AI Analysis Report</h1>
              <p className="text-gray-500">Generated on {new Date().toLocaleDateString()} • Jurisdiction: {jurisdiction}</p>
            </div>

            {/* Dashboard Summary */}
            <div className={`rounded-3xl p-8 mb-10 border-2 shadow-xl shadow-indigo-100/20 bg-gradient-to-br ${getRiskGradient(analysis.summary.overall_risk as RiskLevel)} relative overflow-hidden`}>
              <div className="absolute -right-20 -top-20 opacity-10 pointer-events-none">
                <Shield size={300} className="text-indigo-900" />
              </div>

              <div className="relative flex flex-col lg:flex-row gap-10">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-6">
                    <div>
                      <h3 className="text-3xl font-black text-gray-900 tracking-tight">Risk Assessment</h3>
                      <p className="text-gray-600 font-medium">Jurisdiction: {jurisdiction}</p>
                    </div>
                    <div className="hidden sm:block">
                      <RiskBadge level={analysis.summary.overall_risk as RiskLevel} />
                    </div>
                  </div>

                  <div className="bg-white/60 backdrop-blur rounded-2xl p-6 border border-white/80 shadow-sm">
                    <h4 className="font-black text-xs text-gray-500 mb-4 flex items-center gap-2 uppercase tracking-widest">
                      <AlertCircle size={16} className="text-red-500" /> Key Risk Concerns
                    </h4>
                    <div className="space-y-3">
                      {analysis.summary.key_concerns.map((concern, idx) => (
                        <div key={idx} className="flex items-start gap-3 text-base text-gray-800 font-medium">
                          <CheckCircle size={18} className="text-indigo-600 shrink-0 mt-0.5" />
                          {concern}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:w-80 flex flex-col gap-4 no-print">
                  <div className="bg-white/90 p-6 rounded-2xl border border-white shadow-sm">
                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <PieChart size={14} /> Clause Statistics
                    </h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-gray-600">High Risk</span>
                        <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-black">{stats.high}</span>
                      </div>
                      <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-red-500 h-full" style={{ width: `${(stats.high / Math.max(1, analysis.clauses.length)) * 100}%` }}></div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-gray-600">Medium Risk</span>
                        <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-black">{stats.medium}</span>
                      </div>
                      <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-yellow-500 h-full" style={{ width: `${(stats.medium / Math.max(1, analysis.clauses.length)) * 100}%` }}></div>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-gray-600">Low Risk</span>
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-black">{stats.low}</span>
                      </div>
                      <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-green-500 h-full" style={{ width: `${(stats.low / Math.max(1, analysis.clauses.length)) * 100}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Clauses */}
            <div className="space-y-6">
              <div className="flex items-center justify-between px-1 mb-6">
                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Clause-by-Clause Analysis</h3>
                <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">{analysis.clauses.length} Sections Found</span>
              </div>
              {analysis.clauses.map((clause) => (
                <ClauseItem key={clause.clause_number} clause={clause} />
              ))}
            </div>

            {/* Final Disclaimer */}
            <div className="mt-16 pt-10 border-t border-gray-200">
              <div className="bg-gray-100/80 rounded-2xl p-8 border border-gray-200/50">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-gray-200 p-2 rounded-lg">
                    <Shield size={20} className="text-gray-600" />
                  </div>
                  <h4 className="font-black text-gray-900 uppercase tracking-widest text-sm">Professional Disclaimer</h4>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed font-medium">
                  {analysis.disclaimer} This document was analyzed by an artificial intelligence model. While highly capable, legal matters require professional review. Use this data as a foundation for your negotiation or legal consultation.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {error && (
          <div className="max-w-3xl mx-auto mt-10 bg-red-50 border-2 border-red-100 p-6 rounded-3xl flex gap-4 text-red-900 shadow-xl shadow-red-100/20">
            <div className="bg-red-100 p-3 rounded-full h-fit">
              <AlertCircle size={24} className="shrink-0" />
            </div>
            <div>
              <p className="font-black text-lg mb-1">Analysis Interrupted</p>
              <p className="text-sm font-medium opacity-80 leading-relaxed mb-4">{error}</p>
              <button 
                onClick={handleAnalyze}
                className="bg-red-900 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-red-800 transition-all flex items-center gap-2"
              >
                <Search size={16} /> Retry Analysis
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t py-12 no-print">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="bg-gray-100 p-2 rounded-lg grayscale opacity-50">
              <Shield size={20} className="text-gray-900" />
            </div>
            <span className="text-sm font-black uppercase tracking-widest text-gray-400">ContractWise AI</span>
          </div>
          <p className="text-xs text-gray-400 font-medium">
            &copy; 2024 ContractWise AI. Intelligent contract insights powered by Gemini.
          </p>
          <div className="flex gap-8 text-xs font-bold text-gray-400">
            <a href="#" className="hover:text-indigo-600 transition-colors uppercase tracking-widest">Privacy Policy</a>
            <a href="#" className="hover:text-indigo-600 transition-colors uppercase tracking-widest">Legal Terms</a>
            <a href="#" className="hover:text-indigo-600 transition-colors uppercase tracking-widest">API Docs</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
