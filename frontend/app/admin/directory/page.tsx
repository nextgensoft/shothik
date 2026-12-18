'use client';
import { WorkspaceDialog } from '@/components/admin/WorkspaceDialog';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
  UploadCloud,
  FolderTree,
} from 'lucide-react';
import Link from 'next/link';
import { useAdminAuth } from '@/lib/admin-context';
import { api } from '@/lib/api';
import { DirectoryEntry } from '@/types';
import { StatusDot } from '@/components/admin/StatusDot';
import { Button } from '@/components/ui/Button';

export default function AdminDirectoryPage() {
  const searchParams = useSearchParams();
  const shouldOpenAdd = searchParams.get('action') === 'add';
  const { adminToken, showToast, refreshCounters } = useAdminAuth();
  const queryClient = useQueryClient();

  // ── Filters & Search ──
  const [search, setSearch] = useState('');
  const [divisionId, setDivisionId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [upazilaId, setUpazilaId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [verifiedFilter, setVerifiedFilter] = useState<'ALL' | 'VERIFIED' | 'UNVERIFIED'>('ALL');
  const [page, setPage] = useState(1);
  const limit = 15;

  // ── Modal State ──
  const [officerModalOpen, setOfficerModalOpen] = useState(shouldOpenAdd);
  const [editingOfficer, setEditingOfficer] = useState<DirectoryEntry | null>(null);
  const [deleteConfirmModal, setDeleteConfirmModal] = useState<DirectoryEntry | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    divisionId: '',
    districtId: '',
    upazilaId: '',
    departmentId: '',
    officerName: '',
    officerTitle: '',
    office: '',
    roomNo: '',
    phone: '',
    mobile: '',
    email: '',
    address: '',
    isVerified: true,
  });

  // ── Locations & Departments Queries ──
  const { data: divisions = [] } = useQuery({
    queryKey: ['admin-dir-divisions'],
    queryFn: () => api.getDivisions(),
  });

  const { data: districts = [] } = useQuery({
    queryKey: ['admin-dir-districts', divisionId],
    queryFn: () => (divisionId ? api.getDistricts(divisionId) : Promise.resolve([])),
    enabled: Boolean(divisionId),
  });

  const { data: upazilas = [] } = useQuery({
    queryKey: ['admin-dir-upazilas', districtId],
    queryFn: () => (districtId ? api.getUpazilas(districtId) : Promise.resolve([])),
    enabled: Boolean(districtId),
  });

  const { data: departments = [] } = useQuery({
    queryKey: ['admin-dir-depts'],
    queryFn: () => api.getDepartments(),
  });

  // ── Form Location Cascades ──
  const { data: formDistricts = [] } = useQuery({
    queryKey: ['admin-form-districts', formData.divisionId],
    queryFn: () => (formData.divisionId ? api.getDistricts(formData.divisionId) : Promise.resolve([])),
    enabled: Boolean(formData.divisionId),
  });

  const { data: formUpazilas = [] } = useQuery({
    queryKey: ['admin-form-upazilas', formData.districtId],
    queryFn: () => (formData.districtId ? api.getUpazilas(formData.districtId) : Promise.resolve([])),
    enabled: Boolean(formData.districtId),
  });

  // ── Officers Directory Query ──
  const { data: directoryResponse, isLoading } = useQuery({
    queryKey: [
      'admin-directory-grid',
      search,
      divisionId,
      districtId,
      upazilaId,
      departmentId,
      verifiedFilter,
      page,
      adminToken,
    ],
    queryFn: () =>
      api.getAdminDirectory(
        {
          search: search || undefined,
          divisionId: divisionId || undefined,
          districtId: districtId || undefined,
          upazilaId: upazilaId || undefined,
          departmentId: departmentId || undefined,
          isVerified:
            verifiedFilter === 'VERIFIED'
              ? true
              : verifiedFilter === 'UNVERIFIED'
              ? false
              : undefined,
          page,
          limit,
        },
        adminToken
      ),
    enabled: Boolean(adminToken),
  });

  const officers = directoryResponse?.items || [];
  const pagination = directoryResponse?.pagination || {
    page: 1,
    limit: 15,
    totalCount: 0,
    totalPages: 1,
  };

  // ── Toggle Verification Mutation ──
  const toggleVerifyMutation = useMutation({
    mutationFn: ({ id, isVerified }: { id: string; isVerified: boolean }) =>
      api.toggleAdminOfficerVerification(id, isVerified, adminToken),
    onSuccess: () => {
      showToast('Officer verification status updated', 'success');
      queryClient.invalidateQueries({ queryKey: ['admin-directory-grid'] });
      refreshCounters();
    },
    onError: (err: Error) => {
      showToast(err.message || 'Failed to update verification', 'error');
    },
  });

  // ── Save (Create / Update) Mutation ──
  const saveOfficerMutation = useMutation({
    mutationFn: async () => {
      if (!formData.upazilaId || !formData.departmentId || !formData.officerName || !formData.officerTitle) {
        throw new Error('Please fill all required fields (Upazila, Department, Name, Title)');
      }

      if (editingOfficer) {
        return api.updateAdminOfficer(
          editingOfficer.id,
          {
            upazilaId: formData.upazilaId,
            departmentId: formData.departmentId,
            officerName: formData.officerName,
            officerTitle: formData.officerTitle,
            office: formData.office || null,
            roomNo: formData.roomNo || null,
            phone: formData.phone || null,
            mobile: formData.mobile || null,
            email: formData.email || null,
            address: formData.address || null,
            isVerified: formData.isVerified,
          },
          adminToken
        );
      } else {
        return api.createAdminOfficer(
          {
            upazilaId: formData.upazilaId,
            departmentId: formData.departmentId,
            officerName: formData.officerName,
            officerTitle: formData.officerTitle,
            office: formData.office || null,
            roomNo: formData.roomNo || null,
            phone: formData.phone || null,
            mobile: formData.mobile || null,
            email: formData.email || null,
            address: formData.address || null,
            isVerified: formData.isVerified,
          },
          adminToken
        );
      }
    },
    onSuccess: () => {
      showToast(editingOfficer ? 'Officer profile updated' : 'Officer profile registered', 'success');
      setOfficerModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['admin-directory-grid'] });
      refreshCounters();
    },
    onError: (err: Error) => {
      showToast(err.message || 'Failed to save officer profile', 'error');
    },
  });

  // ── Delete Mutation ──
  const deleteOfficerMutation = useMutation({
    mutationFn: (id: string) => api.deleteAdminOfficer(id, adminToken),
    onSuccess: () => {
      showToast('Officer record deleted permanently', 'success');
      setDeleteConfirmModal(null);
      queryClient.invalidateQueries({ queryKey: ['admin-directory-grid'] });
      refreshCounters();
    },
    onError: (err: Error) => {
      showToast(err.message || 'Failed to delete record', 'error');
    },
  });

  const handleOpenEdit = (officer: DirectoryEntry) => {
    setEditingOfficer(officer);
    setFormData({
      divisionId: officer.upazila?.district?.divisionId || '',
      districtId: officer.upazila?.districtId || '',
      upazilaId: officer.upazilaId || '',
      departmentId: officer.departmentId || '',
      officerName: officer.officerName,
      officerTitle: officer.officerTitle || officer.title || '',
      office: officer.office || '',
      roomNo: officer.roomNo || '',
      phone: officer.phone || '',
      mobile: officer.mobile || '',
      email: officer.email || '',
      address: officer.address || '',
      isVerified: officer.isVerified ?? true,
    });
    setOfficerModalOpen(true);
  };

  const handleOpenAdd = () => {
    setEditingOfficer(null);
    setFormData({
      divisionId: '',
      districtId: '',
      upazilaId: '',
      departmentId: '',
      officerName: '',
      officerTitle: '',
      office: '',
      roomNo: '',
      phone: '',
      mobile: '',
      email: '',
      address: '',
      isVerified: true,
    });
    setOfficerModalOpen(true);
  };

  return (
    <div className="space-y-4">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2 flex-wrap">
            <span>Officer directory</span>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-semibold border border-zinc-200 dark:border-zinc-700">
              {pagination.totalCount} Indexed
            </span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Manage contact details, job titles and office locations.</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/admin/directory/import"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 transition-colors min-h-[36px]"
          >
            <UploadCloud size={14} />
            <span>Import CSV</span>
          </Link>

          <Link
            href="/admin/directory/hierarchy"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 transition-colors min-h-[36px]"
          >
            <FolderTree size={14} />
            <span>Locations</span>
          </Link>

          <Button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors min-h-[36px]"
          >
            <Plus size={14} />
            <span>Register Officer</span>
          </Button>
        </div>
      </div>

      {/* ── Filters Grid ── */}
      <div className="p-3 sm:p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col xl:flex-row items-center gap-2.5">
        <div className="relative flex-1 w-full">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            id="admin-directory-search-input"
            name="directorySearch"
            aria-label="Search directory officials, offices, phone numbers"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search office name, officer, phone, jurisdiction..."
            className="w-full pl-8 pr-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none min-h-[40px]"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 w-full xl:w-auto">
          <select
            id="admin-directory-division-filter"
            name="divisionFilter"
            aria-label="Filter directory by division"
            title="Filter directory by division"
            value={divisionId}
            onChange={(e) => {
              setDivisionId(e.target.value);
              setDistrictId('');
              setUpazilaId('');
              setPage(1);
            }}
            className="w-full sm:w-28 px-2.5 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 min-h-[40px]"
          >
            <option value="">Division</option>
            {divisions.map((div) => (
              <option key={div.id} value={div.id}>
                {div.nameEn}
              </option>
            ))}
          </select>

          <select
            id="admin-directory-district-filter"
            name="districtFilter"
            aria-label="Filter directory by district"
            title="Filter directory by district"
            value={districtId}
            onChange={(e) => {
              setDistrictId(e.target.value);
              setUpazilaId('');
              setPage(1);
            }}
            disabled={!divisionId}
            className="w-full sm:w-28 px-2.5 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 disabled:opacity-50 min-h-[40px]"
          >
            <option value="">District</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nameEn}
              </option>
            ))}
          </select>

          <select aria-label="Filter directory by upazila" value={upazilaId} disabled={!districtId}
            className="px-2 rounded-lg border border-zinc-200 bg-zinc-50 dark:bg-zinc-950 disabled:opacity-50"
            onChange={e=>{setUpazilaId(e.target.value);setPage(1)}}>
            <option value="">Upazila</option>
            {upazilas.map(area=><option key={area.id} value={area.id}>{area.nameEn}</option>)}
          </select>
          <select
            id="admin-directory-dept-filter"
            name="departmentFilter"
            aria-label="Filter directory by department"
            title="Filter directory by department"
            value={departmentId}
            onChange={(e) => {
              setDepartmentId(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-32 px-2.5 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 min-h-[40px]"
          >
            <option value="">Department</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.nameEn}
              </option>
            ))}
          </select>

          <select
            id="admin-directory-verified-filter"
            name="verifiedFilter"
            aria-label="Filter directory by verification status"
            title="Filter directory by verification status"
            value={verifiedFilter}
            onChange={(e) => {
              setVerifiedFilter(e.target.value as typeof verifiedFilter);
              setPage(1);
            }}
            className="w-full sm:w-28 px-2.5 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 font-mono min-h-[40px]"
          >
            <option value="ALL">All</option>
            <option value="VERIFIED">Verified</option>
            <option value="UNVERIFIED">Unverified</option>
          </select>
        </div>
      </div>

      {/* ── Table Grid with Touch Scroll ── */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto touch-manipulation">
          <table className="records directory w-full text-left border-collapse text-xs min-w-[680px]">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/80 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                <th className="p-3">OFFICER & TITLE</th>
                <th className="p-3">DEPARTMENT</th>
                <th className="p-3">OFFICE & JURISDICTION</th>
                <th className="p-3">CONTACT CHANNELS</th>
                <th className="p-3">STATUS</th>
                <th className="p-3 text-right">ACTIONS</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500 font-mono">
                    <RefreshCw size={16} className="animate-spin mx-auto mb-2" />
                    LOADING DIRECTORY RECORDS...
                  </td>
                </tr>
              ) : officers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500">
                    No officer records match the filter criteria.
                  </td>
                </tr>
              ) : (
                officers.map((officer) => (
                  <tr
                    key={officer.id}
                    className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="p-3 whitespace-nowrap">
                      <div className="font-bold text-zinc-900 dark:text-zinc-100">
                        {officer.officerName}
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        {officer.officerTitle || officer.title || 'Officer'}
                      </div>
                    </td>

                    <td className="p-3 font-mono text-[11px] text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                      {officer.department?.nameEn || 'General Office'}
                    </td>

                    <td className="p-3 font-mono text-[11px] text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                      <div>{officer.office || officer.upazila?.nameEn || 'Upazila HQ'}</div>
                      <div className="text-zinc-400 dark:text-zinc-500">
                        Room: {officer.roomNo || 'N/A'} • {officer.upazila?.nameEn}
                      </div>
                    </td>

                    <td className="p-3 font-mono text-[11px] text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                      <div>{officer.mobile || officer.phone || 'No direct phone'}</div>
                      <div className="text-zinc-400 dark:text-zinc-500">{officer.email || '—'}</div>
                    </td>

                    <td className="p-3 whitespace-nowrap">
                      <button
                        onClick={() =>
                          toggleVerifyMutation.mutate({
                            id: officer.id,
                            isVerified: !officer.isVerified,
                          })
                        }
                        title="Click to toggle verification"
                      >
                        <StatusDot
                          status={officer.isVerified ? 'VERIFIED' : 'UNVERIFIED'}
                          label={officer.isVerified ? 'Verified' : 'Unverified'}
                        />
                      </button>
                    </td>

                    <td className="p-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEdit(officer)}
                          title="Edit Officer"
                          className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 min-h-[32px] min-w-[32px] flex items-center justify-center"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmModal(officer)}
                          title="Delete Record"
                          className="p-1.5 rounded-md text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 min-h-[32px] min-w-[32px] flex items-center justify-center"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination ── */}
        <div className="p-3 sm:p-3.5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/80 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs font-mono text-zinc-500">
          <div>
            Page {page} of {pagination.totalPages} ({pagination.totalCount} officers)
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-1.5 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:opacity-30 min-w-[32px] min-h-[32px] flex items-center justify-center"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              disabled={page >= pagination.totalPages}
              className="p-1.5 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:opacity-30 min-w-[32px] min-h-[32px] flex items-center justify-center"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Add / Edit Modal (Mobile Responsive Sheet) ── */}
      {officerModalOpen && (
        <WorkspaceDialog side="center" title="Officer profile" onClose={()=>setOfficerModalOpen(false)}>
          <div className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0">
              <h2 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 font-mono">
                {editingOfficer ? 'Edit officer' : 'Add officer'}
              </h2>
              <button
                onClick={() => setOfficerModalOpen(false)}
                className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveOfficerMutation.mutate();
              }}
              className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="officer-0" className="block font-mono text-zinc-600 dark:text-zinc-400 mb-1 font-semibold">
                    OFFICER FULL NAME *
                  </label>
                  <input id="officer-0"
                    type="text"
                    required
                    value={formData.officerName}
                    onChange={(e) => setFormData({ ...formData, officerName: e.target.value })}
                    placeholder="e.g. Dr. Mohammad Rahat"
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 min-h-[42px]"
                  />
                </div>

                <div>
                  <label htmlFor="officer-1" className="block font-mono text-zinc-600 dark:text-zinc-400 mb-1 font-semibold">
                    DESIGNATION / TITLE *
                  </label>
                  <input id="officer-1"
                    type="text"
                    required
                    value={formData.officerTitle}
                    onChange={(e) => setFormData({ ...formData, officerTitle: e.target.value })}
                    placeholder="e.g. Upazila Nirbahi Officer (UNO)"
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 min-h-[42px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="admin-directory-modal-division" className="block font-mono text-zinc-600 dark:text-zinc-400 mb-1 font-semibold">
                    DIVISION *
                  </label>
                  <select
                    id="admin-directory-modal-division"
                    name="divisionId"
                    aria-label="Select Division"
                    title="Select Division"
                    value={formData.divisionId}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        divisionId: e.target.value,
                        districtId: '',
                        upazilaId: '',
                      })
                    }
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 min-h-[42px]"
                  >
                    <option value="">Select Division</option>
                    {divisions.map((div) => (
                      <option key={div.id} value={div.id}>
                        {div.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-directory-modal-district" className="block font-mono text-zinc-600 dark:text-zinc-400 mb-1 font-semibold">
                    DISTRICT *
                  </label>
                  <select
                    id="admin-directory-modal-district"
                    name="districtId"
                    aria-label="Select District"
                    title="Select District"
                    value={formData.districtId}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        districtId: e.target.value,
                        upazilaId: '',
                      })
                    }
                    disabled={!formData.divisionId}
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 disabled:opacity-50 min-h-[42px]"
                  >
                    <option value="">Select District</option>
                    {formDistricts.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-directory-modal-upazila" className="block font-mono text-zinc-600 dark:text-zinc-400 mb-1 font-semibold">
                    UPAZILA / JURISDICTION *
                  </label>
                  <select
                    id="admin-directory-modal-upazila"
                    name="upazilaId"
                    aria-label="Select Upazila"
                    title="Select Upazila"
                    required
                    value={formData.upazilaId}
                    onChange={(e) => setFormData({ ...formData, upazilaId: e.target.value })}
                    disabled={!formData.districtId}
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 disabled:opacity-50 min-h-[42px]"
                  >
                    <option value="">Select Upazila</option>
                    {formUpazilas.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="admin-directory-modal-department" className="block font-mono text-zinc-600 dark:text-zinc-400 mb-1 font-semibold">
                    DEPARTMENT *
                  </label>
                  <select
                    id="admin-directory-modal-department"
                    name="departmentId"
                    aria-label="Select Department"
                    title="Select Department"
                    required
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 min-h-[42px]"
                  >
                    <option value="">Select Department</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="officer-2" className="block font-mono text-zinc-600 dark:text-zinc-400 mb-1 font-semibold">
                    OFFICE / COMPLEX NAME
                  </label>
                  <input id="officer-2"
                    type="text"
                    value={formData.office}
                    onChange={(e) => setFormData({ ...formData, office: e.target.value })}
                    placeholder="e.g. Upazila Parishad Complex"
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 min-h-[42px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="officer-3" className="block font-mono text-zinc-600 dark:text-zinc-400 mb-1 font-semibold">
                    ROOM NUMBER
                  </label>
                  <input id="officer-3"
                    type="text"
                    value={formData.roomNo}
                    onChange={(e) => setFormData({ ...formData, roomNo: e.target.value })}
                    placeholder="e.g. Room 204"
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 min-h-[42px]"
                  />
                </div>

                <div>
                  <label htmlFor="officer-4" className="block font-mono text-zinc-600 dark:text-zinc-400 mb-1 font-semibold">
                    OFFICE PHONE / EXT
                  </label>
                  <input id="officer-4"
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="02-998877"
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 min-h-[42px]"
                  />
                </div>

                <div>
                  <label htmlFor="officer-5" className="block font-mono text-zinc-600 dark:text-zinc-400 mb-1 font-semibold">
                    MOBILE NUMBER
                  </label>
                  <input id="officer-5"
                    type="text"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="01700000000"
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 min-h-[42px]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="officer-6" className="block font-mono text-zinc-600 dark:text-zinc-400 mb-1 font-semibold">
                  OFFICIAL EMAIL ADDRESS
                </label>
                <input id="officer-6"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="uno.gazipur@mopa.gov.bd"
                  className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 min-h-[42px]"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isVerified"
                  checked={formData.isVerified}
                  onChange={(e) => setFormData({ ...formData, isVerified: e.target.checked })}
                  className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-700 text-zinc-900 cursor-pointer"
                />
                <label htmlFor="isVerified" className="text-zinc-700 dark:text-zinc-300 font-medium cursor-pointer">
                  Display verified checkmark on directory card
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-zinc-200 dark:border-zinc-800 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOfficerModalOpen(false)}
                  className="text-xs min-h-[38px] px-4"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saveOfficerMutation.isPending}
                  className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold min-h-[38px] px-4"
                >
                  {saveOfficerMutation.isPending ? 'Saving...' : 'Save Officer'}
                </Button>
              </div>
            </form>
          </div>
        </WorkspaceDialog>
      )}

      {/* ── Delete Confirmation Modal ── */}
      {deleteConfirmModal && (
        <WorkspaceDialog side="center" title="Delete officer" onClose={()=>setDeleteConfirmModal(null)}>
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-2xl">
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 mb-2">
              Delete Officer Record?
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-5 leading-relaxed">
              Are you sure you want to delete the record for{' '}
              <strong className="text-zinc-900 dark:text-zinc-100">
                {deleteConfirmModal.officerName}
              </strong>{' '}
              ({deleteConfirmModal.officerTitle})? This action cannot be undone.
            </p>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setDeleteConfirmModal(null)}
                className="text-xs min-h-[38px] px-4"
              >
                Cancel
              </Button>
              <Button
                onClick={() => deleteOfficerMutation.mutate(deleteConfirmModal.id)}
                disabled={deleteOfficerMutation.isPending}
                className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold min-h-[38px] px-4"
              >
                {deleteOfficerMutation.isPending ? 'Deleting...' : 'Delete Permanently'}
              </Button>
            </div>
          </div>
        </WorkspaceDialog>
      )}
    </div>
  );
}
