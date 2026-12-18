export type ReportStatus = 'PENDING' | 'UNDER_REVIEW' | 'VERIFIED' | 'RESOLVED' | 'REJECTED';
export type VoteAction = 'UPVOTE' | 'DOWNVOTE';
export type SuggestionStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Division {
  id: string;
  nameEn: string;
  nameBn: string;
}

export interface District {
  id: string;
  divisionId: string;
  nameEn: string;
  nameBn: string;
  division?: Division;
}

export interface Upazila {
  id: string;
  districtId: string;
  nameEn: string;
  nameBn: string;
  latitude: number;
  longitude: number;
  district?: District;
}

export interface Department {
  id: string;
  nameEn: string;
  nameBn: string;
  slug: string;
  description: string | null;
}

export interface ComplaintType {
  id: string;
  departmentId: string | null;
  nameEn: string;
  nameBn: string;
  isUniversal: boolean;
}

export interface UpazilaWithDistrict {
  id: string;
  nameEn: string;
  nameBn: string;
  latitude?: number | null;
  longitude?: number | null;
  district?: {
    id: string;
    nameEn: string;
    nameBn: string;
    division?: {
      id: string;
      nameEn: string;
      nameBn: string;
    };
  };
}

export interface Report {
  id: string;
  description: string;
  bribeAmount?: number | null;
  lossType?: 'DIRECT_BRIBE' | 'SPEED_MONEY' | 'EXTORTION' | 'UNOFFICIAL_FEE' | 'HARASSMENT_COST' | string | null;
  status: ReportStatus;
  upvotes: number;
  downvotes: number;
  moderationRisk?: 'CLEAN' | 'MEDIUM' | 'HIGH';
  isFlagged?: boolean;
  flagReason?: string | null;
  createdAt: string;
  updatedAt: string;
  upazila?: UpazilaWithDistrict;
  district?: {
    id: string;
    nameEn: string;
    nameBn: string;
  };
  division?: {
    id: string;
    nameEn: string;
    nameBn: string;
  };
  department?: {
    id: string;
    nameEn: string;
    nameBn: string;
    slug?: string;
  };
  complaintType?: {
    id: string;
    nameEn: string;
    nameBn: string;
    isUniversal?: boolean;
  };
}

export interface CreateReportPayload {
  upazilaId: string;
  departmentId: string;
  complaintTypeId: string;
  description: string;
  bribeAmount?: number | null;
  lossType?: 'DIRECT_BRIBE' | 'SPEED_MONEY' | 'EXTORTION' | 'UNOFFICIAL_FEE' | 'HARASSMENT_COST' | string;
}

export interface HeatmapPoint {
  upazilaId: string;
  upazilaNameEn?: string;
  upazilaNameBn?: string;
  districtId?: string;
  districtNameEn?: string;
  districtNameBn?: string;
  divisionId?: string;
  divisionNameEn?: string;
  divisionNameBn?: string;
  nameEn?: string;
  nameBn?: string;
  latitude: number | null;
  longitude: number | null;
  reportCount: number;
  totalBribeAmount?: number;
  avgBribeAmount?: number;
  maxBribeAmount?: number;
  topDepartment?: string | null;
  topDepartmentBn?: string | null;
  topDepartmentNameEn?: string | null;
  topDepartmentNameBn?: string | null;
}

export interface HeatmapResponse {
  points: HeatmapPoint[];
  meta: {
    totalReports: number;
    totalBribeAmount?: number;
    avgBribeAmount?: number;
    activeUpazilas?: number;
    upazilaCount?: number;
  };
}

export interface FinancialOverviewData {
  macro: {
    totalReports: number;
    totalBribeAmount: number;
    avgBribeAmount: number;
    maxBribeAmount: number;
    reportCountWithBribe: number;
    bribePercentageOfReports: number;
    byLossType: {
      type: string;
      labelEn: string;
      labelBn: string;
      totalAmount: number;
      count: number;
    }[];
  };
  departments: {
    departmentId: string;
    nameEn: string;
    nameBn: string;
    slug: string;
    reportCount: number;
    totalBribeAmount: number;
    avgBribeAmount: number;
    maxBribeAmount: number;
    shareOfTotal: number;
    topComplaintType: {
      nameEn: string;
      nameBn: string;
    } | null;
  }[];
  divisions: {
    divisionId: string;
    nameEn: string;
    nameBn: string;
    reportCount: number;
    totalBribeAmount: number;
    avgBribeAmount: number;
    shareOfTotal: number;
  }[];
  topDistricts: {
    districtId: string;
    nameEn: string;
    nameBn: string;
    divisionNameEn: string;
    divisionNameBn: string;
    reportCount: number;
    totalBribeAmount: number;
    avgBribeAmount: number;
  }[];
  topComplaintTypes: {
    complaintTypeId: string;
    nameEn: string;
    nameBn: string;
    departmentNameEn: string;
    departmentNameBn: string;
    reportCount: number;
    totalBribeAmount: number;
    avgBribeAmount: number;
  }[];
}

export interface DirectoryEntry {
  id: string;
  upazilaId?: string;
  departmentId?: string;
  officerName: string;
  officerTitle: string;
  title?: string;
  phone: string | null;
  mobile?: string | null;
  email?: string | null;
  office?: string | null;
  roomNo?: string | null;
  address: string | null;
  isVerified?: boolean;
  lastVerifiedAt: string | null;
  upazila?: Upazila;
  department?: Department;
}

export interface SuggestEditPayload {
  suggestedName?: string;
  suggestedTitle?: string;
  suggestedPhone?: string;
  suggestedMobile?: string;
  suggestedEmail?: string;
  suggestedOffice?: string;
  suggestedRoomNo?: string;
  suggestedAddress?: string;
  reason?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
}

export interface PaginatedResult<T> {
  items: T[];
  meta: {
    total: number;
    limit: number;
    offset: number;
    hasNext: boolean;
  };
}

export type FeedbackStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type FeedbackCategory = 'SUGGESTION' | 'BUG' | 'EXPERIENCE' | 'GENERAL' | 'PRAISE';

export interface Feedback {
  id: string;
  name: string | null;
  message: string;
  rating: number;
  category: FeedbackCategory;
  status: FeedbackStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateFeedbackPayload {
  name?: string | null;
  message: string;
  rating: number;
  category?: FeedbackCategory;
}
