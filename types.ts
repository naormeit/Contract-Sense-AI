
export enum RiskLevel {
  LOW = "Low",
  MEDIUM = "Medium",
  HIGH = "High"
}

export interface ClauseAnalysis {
  clause_number: number;
  clause_type: string;
  risk_level: RiskLevel;
  favored_party: string;
  original_text: string;
  plain_english_explanation: string;
  risk_reason: string;
  suggested_revision: string;
  negotiation_tip: string;
}

export interface ContractAnalysis {
  summary: {
    overall_risk: RiskLevel;
    key_concerns: string[];
  };
  clauses: ClauseAnalysis[];
  disclaimer: string;
}

export const JURISDICTIONS = [
  "United States",
  "United Kingdom",
  "India",
  "Canada",
  "European Union",
  "Australia",
  "Singapore",
  "Other"
];
