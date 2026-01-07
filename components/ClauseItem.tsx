
import React, { useState } from 'react';
import { ClauseAnalysis, RiskLevel } from '../types';
import { RiskBadge } from './RiskBadge';
import { ChevronDown, ChevronUp, AlertTriangle, Lightbulb, Edit3, User, Copy, Check } from 'lucide-react';

interface ClauseItemProps {
  clause: ClauseAnalysis;
}

export const ClauseItem: React.FC<ClauseItemProps> = ({ clause }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(clause.suggested_revision);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`mb-4 border rounded-xl overflow-hidden transition-all duration-300 clause-card ${
      isExpanded ? 'shadow-lg border-indigo-300 ring-1 ring-indigo-50' : 'hover:border-indigo-200'
    } bg-white`}>
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-5 text-left focus:outline-none no-print"
      >
        <div className="flex items-center gap-4">
          <span className={`text-sm font-bold w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
            isExpanded ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-600'
          }`}>
            {clause.clause_number}
          </span>
          <div>
            <h4 className="font-bold text-gray-900 text-lg">{clause.clause_type}</h4>
            <div className="flex flex-wrap items-center gap-3 mt-1.5">
              <RiskBadge level={clause.risk_level} />
              <span className="text-xs text-gray-500 flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-md">
                <User size={12} className="text-gray-400" />
                Favors: <span className="font-semibold text-gray-700">{clause.favored_party}</span>
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isExpanded ? <ChevronUp className="text-indigo-400" /> : <ChevronDown className="text-gray-300" />}
        </div>
      </button>

      {/* Print Header (Visible only on print) */}
      <div className="hidden print:block p-6 border-b border-gray-100">
        <h4 className="text-xl font-bold text-gray-900 mb-2">
          {clause.clause_number}. {clause.clause_type}
        </h4>
        <div className="flex gap-4 text-sm mb-4">
          <RiskBadge level={clause.risk_level} />
          <span className="font-medium">Favors: {clause.favored_party}</span>
        </div>
      </div>

      {(isExpanded || (typeof window !== 'undefined' && window.matchMedia('print').matches)) && (
        <div className="p-6 border-t border-gray-100 bg-gray-50/30">
          <div className="space-y-6">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Original Text</label>
              <p className="text-sm text-gray-600 italic leading-relaxed border-l-4 border-gray-200 pl-4 bg-gray-50/50 py-2 rounded-r-lg">
                "{clause.original_text}"
              </p>
            </div>

            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Plain English Explanation</label>
              <p className="text-base text-gray-800 leading-relaxed font-medium">
                {clause.plain_english_explanation}
              </p>
            </div>

            {(clause.risk_level === RiskLevel.MEDIUM || clause.risk_level === RiskLevel.HIGH) && (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-white p-4 rounded-xl border-t-4 border-t-orange-400 shadow-sm">
                  <div className="flex items-center gap-2 mb-3 text-orange-700 font-bold text-xs">
                    <AlertTriangle size={14} /> WHY IT'S RISKY
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">{clause.risk_reason}</p>
                </div>

                <div className="bg-white p-4 rounded-xl border-t-4 border-t-blue-400 shadow-sm relative group">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-blue-700 font-bold text-xs">
                      <Edit3 size={14} /> SUGGESTED REVISION
                    </div>
                    <button 
                      onClick={handleCopy}
                      className="no-print p-1.5 hover:bg-blue-50 rounded-md transition-colors text-blue-400 hover:text-blue-600"
                      title="Copy revision"
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed italic pr-2">"{clause.suggested_revision}"</p>
                </div>

                <div className="bg-white p-4 rounded-xl border-t-4 border-t-indigo-400 shadow-sm">
                  <div className="flex items-center gap-2 mb-3 text-indigo-700 font-bold text-xs">
                    <Lightbulb size={14} /> NEGOTIATION TIP
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed font-medium">{clause.negotiation_tip}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
