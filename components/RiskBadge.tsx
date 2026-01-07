
import React from 'react';
import { RiskLevel } from '../types';

interface RiskBadgeProps {
  level: RiskLevel;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ level }) => {
  const styles = {
    [RiskLevel.LOW]: "bg-green-100 text-green-800 border-green-200",
    [RiskLevel.MEDIUM]: "bg-yellow-100 text-yellow-800 border-yellow-200",
    [RiskLevel.HIGH]: "bg-red-100 text-red-800 border-red-200"
  };

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[level] || styles[RiskLevel.LOW]}`}>
      {level} Risk
    </span>
  );
};
