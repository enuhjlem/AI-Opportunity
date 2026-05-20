export interface UseCase {
  id: string;
  title: string;
  description: string;
  problemStatement: string;
  proposedTech: string;
  dataAvailability: 'Public' | 'Internal' | 'Proprietary';
  businessValue: string;
  department: string;
  reach: number;       // 1-5 scale
  impact: number;      // 1-5 scale
  feasibility: number; // 1-5 scale
  riskEthics: number;  // 1-5 scale
  score: number;       // computed weighted average score (1-5)
  status: 'Pursue' | 'Pilot' | 'Refine' | 'Park';
  createdAt: string;
  updatedAt: string;
  isPreseeded?: boolean;
}

export interface AuditLog {
  id: string;
  useCaseId?: string;
  useCaseTitle: string;
  action: 'Created' | 'Updated' | 'Deleted' | 'Status Change' | 'Restored';
  changedBy: string;
  timestamp: string;
  details: string;
  oldStatus?: string;
  newStatus?: string;
}

export type Department =
  | 'Information Technology'
  | 'Human Resources'
  | 'Sales'
  | 'Marketing'
  | 'Accounting & Finance'
  | 'Supply Chain & Logistics';

export const DEPARTMENTS: Department[] = [
  'Information Technology',
  'Human Resources',
  'Sales',
  'Marketing',
  'Accounting & Finance',
  'Supply Chain & Logistics'
];
