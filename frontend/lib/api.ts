import {
  ApiResponse,
  PaginatedResult,
  Division,
  District,
  Upazila,
  Department,
  ComplaintType,
  Report,
  CreateReportPayload,
  HeatmapResponse,
  DirectoryEntry,
  SuggestEditPayload,
  VoteAction,
} from '@/types';

function getBaseUrl(): string {
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5100/api/v1';
  }
  return (
    process.env.INTERNAL_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://backend:3000/api/v1'
  );
}

class ApiError extends Error {
  code?: string;
  status?: number;
  details?: Array<{ field: string; message: string }>;

  constructor(message: string, code?: string, details?: Array<{ field: string; message: string }>, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details;
    this.status = status;
  }
}

type UnauthorizedHandler = () => void;
const unauthorizedListeners = new Set<UnauthorizedHandler>();

export function onAdminUnauthorized(listener: UnauthorizedHandler) {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

function notifyAdminUnauthorized() {
  unauthorizedListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // Ignore callback errors
    }
  });
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${getBaseUrl()}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options?.headers || {}),
  };

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    const json = (await res.json().catch(() => null)) as any;

    if (res.status === 401 && endpoint.includes('/admin')) {
      notifyAdminUnauthorized();
    }

    if (!res.ok || json?.success === false) {
      const errorData = json?.error;
      throw new ApiError(
        typeof errorData === 'string'
          ? errorData
          : errorData?.message || `Request failed with status ${res.status}`,
        errorData?.code,
        errorData?.details,
        res.status
      );
    }

    return (json?.data !== undefined ? json.data : json) as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(
      error instanceof Error ? error.message : 'Network error or backend unreachable'
    );
  }
}

export const api = {
  // Locations
  getDivisions: () => request<Division[]>('/locations/divisions'),
  getDistricts: (divisionId: string) =>
    request<District[]>(`/locations/districts?divisionId=${encodeURIComponent(divisionId)}`),
  getUpazilas: (districtId: string) =>
    request<Upazila[]>(`/locations/upazilas?districtId=${encodeURIComponent(districtId)}`),

  // Departments
  getDepartments: () => request<Department[]>('/departments'),
  getComplaintTypes: (departmentId: string) =>
    request<{ department: Department; complaintTypes: ComplaintType[] }>(
      `/departments/${encodeURIComponent(departmentId)}/complaint-types`
    ),

  // Reports
  getReports: (params?: {
    limit?: number;
    offset?: number;
    divisionId?: string;
    districtId?: string;
    upazilaId?: string;
    departmentId?: string;
    complaintTypeId?: string;
    status?: string;
    minBribeAmount?: number;
    maxBribeAmount?: number;
    hasBribeAmount?: boolean;
  }) => {
    const query = new URLSearchParams();
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.offset !== undefined) query.set('offset', String(params.offset));
    if (params?.divisionId) query.set('divisionId', params.divisionId);
    if (params?.districtId) query.set('districtId', params.districtId);
    if (params?.upazilaId) query.set('upazilaId', params.upazilaId);
    if (params?.departmentId) query.set('departmentId', params.departmentId);
    if (params?.complaintTypeId) query.set('complaintTypeId', params.complaintTypeId);
    if (params?.status) query.set('status', params.status);
    if (params?.hasBribeAmount) query.set('hasBribeAmount', 'true');
    if (params?.minBribeAmount !== undefined) query.set('minBribeAmount', String(params.minBribeAmount));
    if (params?.maxBribeAmount !== undefined) query.set('maxBribeAmount', String(params.maxBribeAmount));

    const queryString = query.toString();
    return request<PaginatedResult<Report>>(`/reports${queryString ? `?${queryString}` : ''}`);
  },

  getReport: (id: string) => request<Report>(`/reports/${encodeURIComponent(id)}`),

  createReport: (payload: CreateReportPayload) =>
    request<Report>('/reports', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  voteReport: (id: string, action: VoteAction) =>
    request<Report>(`/reports/${encodeURIComponent(id)}/vote`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    }),

  updateReportStatus: (id: string, status: string, adminKey: string) =>
    request<Report>(`/reports/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminKey}`,
        'x-admin-key': adminKey,
      },
      body: JSON.stringify({ status }),
    }),

  // Financial Statistics & Forensics
  getFinancialStats: () =>
    request<import('@/types').FinancialOverviewData>('/stats/financial-overview'),

  // Heatmap
  getHeatmap: (departmentId?: string) => {
    const query = departmentId ? `?departmentId=${encodeURIComponent(departmentId)}` : '';
    return request<HeatmapResponse>(`/heatmap${query}`);
  },

  // Directory
  getDirectory: (params?: { upazilaId?: string; departmentId?: string }) => {
    const query = new URLSearchParams();
    if (params?.upazilaId) query.set('upazilaId', params.upazilaId);
    if (params?.departmentId) query.set('departmentId', params.departmentId);
    const queryString = query.toString();
    return request<DirectoryEntry[]>(`/directory${queryString ? `?${queryString}` : ''}`);
  },

  suggestDirectoryEdit: (id: string, payload: SuggestEditPayload) =>
    request<{ success: boolean; message: string }>(`/directory/${encodeURIComponent(id)}/suggest-edit`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // ─── Admin Authentication ──────────────────────────────────────────────────
  requestAdminOtp: (email: string) =>
    request<{ success: boolean; message: string; expiresInMinutes: number }>('/auth/admin/request-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  verifyAdminOtp: (email: string, code: string) =>
    request<{
      success: boolean;
      token: string;
      user: { id: string; email: string; name: string; role: string };
    }>('/auth/admin/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    }),

  loginWithAdminKey: (email: string, adminKey: string) =>
    request<{
      success: boolean;
      token: string;
      user: { id: string; email: string; name: string; role: string };
    }>('/auth/admin/login-key', {
      method: 'POST',
      body: JSON.stringify({ email, adminKey }),
    }),

  getAdminMe: (token: string) =>
    request<{ success: boolean; user: { id: string; email: string; name: string; role: string } }>(
      '/auth/admin/me',
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    ),

  // ─── Admin Officer Directory Management ────────────────────────────────────
  getAdminDirectory: (
    params: {
      search?: string;
      divisionId?: string;
      districtId?: string;
      upazilaId?: string;
      departmentId?: string;
      isVerified?: boolean;
      page?: number;
      limit?: number;
    },
    token: string
  ) => {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.divisionId) query.set('divisionId', params.divisionId);
    if (params.districtId) query.set('districtId', params.districtId);
    if (params.upazilaId) query.set('upazilaId', params.upazilaId);
    if (params.departmentId) query.set('departmentId', params.departmentId);
    if (typeof params.isVerified === 'boolean') query.set('isVerified', String(params.isVerified));
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));

    const queryString = query.toString();
    return request<{
      items: DirectoryEntry[];
      pagination: {
        page: number;
        limit: number;
        totalCount: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
      };
    }>(`/admin/directory${queryString ? `?${queryString}` : ''}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-admin-key': token,
      },
    });
  },

  createAdminOfficer: (
    data: {
      upazilaId: string;
      departmentId: string;
      officerName: string;
      officerTitle: string;
      phone?: string | null;
      mobile?: string | null;
      email?: string | null;
      office?: string | null;
      roomNo?: string | null;
      address?: string | null;
      isVerified?: boolean;
    },
    token: string
  ) =>
    request<{ success: boolean; message: string; data: DirectoryEntry }>('/admin/directory', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'x-admin-key': token,
      },
      body: JSON.stringify(data),
    }),

  updateAdminOfficer: (
    id: string,
    data: {
      upazilaId?: string;
      departmentId?: string;
      officerName?: string;
      officerTitle?: string;
      phone?: string | null;
      mobile?: string | null;
      email?: string | null;
      office?: string | null;
      roomNo?: string | null;
      address?: string | null;
      isVerified?: boolean;
    },
    token: string
  ) =>
    request<{ success: boolean; message: string; data: DirectoryEntry }>(
      `/admin/directory/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'x-admin-key': token,
        },
        body: JSON.stringify(data),
      }
    ),

  deleteAdminOfficer: (id: string, token: string) =>
    request<{ success: boolean; message: string }>(`/admin/directory/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
        'x-admin-key': token,
      },
    }),

  toggleAdminOfficerVerification: (id: string, isVerified: boolean, token: string) =>
    request<{ success: boolean; message: string; data: DirectoryEntry }>(
      `/admin/directory/${encodeURIComponent(id)}/verify`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'x-admin-key': token,
        },
        body: JSON.stringify({ isVerified }),
      }
    ),

  // Citizen Feedback
  submitFeedback: (payload: { name?: string | null; message: string; rating: number; category?: string }) =>
    request<{ id: string; message: string }>('/feedback', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getApprovedFeedback: (limit = 50) =>
    request<import('@/types').Feedback[]>(`/feedback?limit=${limit}`),

  getAllFeedbackForAdmin: (token: string, status?: string) =>
    request<import('@/types').Feedback[]>(`/feedback/all${status ? `?status=${status}` : ''}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-admin-key': token,
      },
    }),

  updateFeedbackStatus: (id: string, status: string, token: string) =>
    request<import('@/types').Feedback>(`/feedback/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'x-admin-key': token,
      },
      body: JSON.stringify({ status }),
    }),

  // System Config & Broadcast Banner
  getSystemConfig: () =>
    request<{
      broadcast: {
        enabled: boolean;
        message: string;
        level: 'INFO' | 'WARNING' | 'CRITICAL';
        updatedAt: string;
      };
      featureFlags: {
        publicSubmissions: boolean;
        heatmapPublicLayer: boolean;
        citizenFeedback: boolean;
        autoNlpTriage: boolean;
        rateLimitingStrict: boolean;
      };
    }>('/system/config'),

  updateSystemConfig: (
    data: {
      broadcast?: {
        enabled?: boolean;
        message?: string;
        level?: 'INFO' | 'WARNING' | 'CRITICAL';
      };
      featureFlags?: {
        publicSubmissions?: boolean;
        heatmapPublicLayer?: boolean;
        citizenFeedback?: boolean;
        autoNlpTriage?: boolean;
        rateLimitingStrict?: boolean;
      };
    },
    token: string
  ) =>
    request<{ success: boolean; message: string; data: any }>('/system/config', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'x-admin-key': token,
      },
      body: JSON.stringify(data),
    }),
};
