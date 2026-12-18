'use client';

import React, { useState } from 'react';
import {
  ScrollText,
  Shield,
  Users,
  Lock,
  Key,
  Eye,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  AlertTriangle,
  RefreshCw,
  Search,
} from 'lucide-react';
import { useAdminAuth } from '@/lib/admin-context';
import { Button } from '@/components/ui/Button';

interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  resource: string;
  ip: string;
  changes: {
    before: Record<string, any>;
    after: Record<string, any>;
  };
}

export default function AdminGovernancePage() {
  const { adminUser, showToast } = useAdminAuth();
  const [activeTab, setActiveTab] = useState<'AUDIT_LOGS' | 'TEAM_RBAC'>('AUDIT_LOGS');
  const [searchLog, setSearchLog] = useState('');
  const [inspectingDiff, setInspectingDiff] = useState<AuditLog | null>(null);

  // Mock initial audit logs stream for platform governance
  const [auditLogs] = useState<AuditLog[]>([
    {
      id: 'log_01',
      timestamp: '2026-09-03 20:15:32',
      actor: 'shahjahan.rasell@gmail.com',
      action: 'REPORT_STATUS_TRANSITION',
      resource: 'Incident #REP-8821',
      ip: '103.114.98.12',
      changes: {
        before: { status: 'PENDING', reviewer: null },
        after: { status: 'VERIFIED', reviewer: 'shahjahan.rasell@gmail.com' },
      },
    },
    {
      id: 'log_02',
      timestamp: '2026-09-03 19:42:10',
      actor: 'shahjahan.rasell@gmail.com',
      action: 'OFFICER_DIRECTORY_UPDATE',
      resource: 'Officer #DIR-1049 (UNO Gazipur)',
      ip: '103.114.98.12',
      changes: {
        before: { roomNo: 'Room 201', isVerified: false },
        after: { roomNo: 'Room 204', isVerified: true },
      },
    },
    {
      id: 'log_03',
      timestamp: '2026-09-03 18:20:05',
      actor: 'system.security_daemon',
      action: 'PUBLIC_OTP_SENT',
      resource: 'Admin Auth Challenge',
      ip: '127.0.0.1',
      changes: {
        before: { attempts: 0 },
        after: { attempts: 1, expiresAt: '10 mins' },
      },
    },
    {
      id: 'log_04',
      timestamp: '2026-09-03 17:11:45',
      actor: 'shahjahan.rasell@gmail.com',
      action: 'FEEDBACK_MODERATION',
      resource: 'Feedback #FB-402',
      ip: '103.114.98.12',
      changes: {
        before: { status: 'PENDING' },
        after: { status: 'APPROVED' },
      },
    },
  ]);

  // Admin Team list
  const [teamMembers, setTeamMembers] = useState([
    {
      id: 'adm_1',
      name: 'Shahjahan Rasel',
      email: 'shahjahan.rasell@gmail.com',
      role: 'SUPER_ADMIN',
      lastActive: 'Active Now',
      status: 'ACTIVE',
    },
    {
      id: 'adm_2',
      name: 'Audit Officer',
      email: 'auditor@shothik.dev',
      role: 'AUDITOR',
      lastActive: '2 days ago',
      status: 'ACTIVE',
    },
  ]);

  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('MODERATOR');

  const filteredLogs = auditLogs.filter(
    (l) =>
      !searchLog.trim() ||
      l.actor.toLowerCase().includes(searchLog.toLowerCase()) ||
      l.action.toLowerCase().includes(searchLog.toLowerCase()) ||
      l.resource.toLowerCase().includes(searchLog.toLowerCase())
  );

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail || !inviteEmail.includes('@')) {
      showToast('Please enter a valid email address', 'error');
      return;
    }

    setTeamMembers((prev) => [
      ...prev,
      {
        id: `adm_${Date.now()}`,
        name: inviteEmail.split('@')[0],
        email: inviteEmail,
        role: inviteRole,
        lastActive: 'Invitation Pending',
        status: 'PENDING',
      },
    ]);
    setInviteEmail('');
    setInviteModalOpen(false);
    showToast(`Access invitation dispatched to ${inviteEmail}`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <span>Governance & Access Management</span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Immutable system audit trails, operator permissions, and RBAC security credentials.
          </p>
        </div>

        {activeTab === 'TEAM_RBAC' && (
          <Button
            onClick={() => setInviteModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
          >
            <Plus size={14} />
            <span>Invite Operator</span>
          </Button>
        )}
      </div>

      {/* ── Tab Switcher ── */}
      <div className="flex items-center gap-1 border-b border-zinc-200 dark:border-zinc-800 font-mono text-xs overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('AUDIT_LOGS')}
          className={`px-3.5 py-2.5 border-b-2 font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
            activeTab === 'AUDIT_LOGS'
              ? 'border-zinc-900 dark:border-zinc-100 text-zinc-900 dark:text-zinc-100'
              : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
          }`}
        >
          Immutable Audit Logs ({auditLogs.length})
        </button>

        <button
          onClick={() => setActiveTab('TEAM_RBAC')}
          className={`px-3.5 py-2.5 border-b-2 font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
            activeTab === 'TEAM_RBAC'
              ? 'border-zinc-900 dark:border-zinc-100 text-zinc-900 dark:text-zinc-100'
              : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
          }`}
        >
          Admin Operators & RBAC ({teamMembers.length})
        </button>
      </div>

      {/* ── Tab 1: Audit Logs Stream ── */}
      {activeTab === 'AUDIT_LOGS' && (
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchLog}
                onChange={(e) => setSearchLog(e.target.value)}
                placeholder="Search audit trail by actor, action type, resource..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400"
              />
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono min-w-[700px]">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/80 text-[11px] text-zinc-500">
                    <th className="p-3">TIMESTAMP</th>
                    <th className="p-3">OPERATOR / ACTOR</th>
                    <th className="p-3">ACTION TYPE</th>
                    <th className="p-3">TARGET RESOURCE</th>
                    <th className="p-3">IP ADDRESS</th>
                    <th className="p-3 text-right">STATE DIFF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-[11px]">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30">
                      <td className="p-3 text-zinc-500">{log.timestamp}</td>
                      <td className="p-3 font-semibold text-zinc-900 dark:text-zinc-100">
                        {log.actor}
                      </td>
                      <td className="p-3">
                        <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold border border-zinc-200 dark:border-zinc-700">
                          {log.action}
                        </span>
                      </td>
                      <td className="p-3 text-zinc-600 dark:text-zinc-400">{log.resource}</td>
                      <td className="p-3 text-zinc-400">{log.ip}</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => setInspectingDiff(log)}
                          className="px-2.5 py-1.5 rounded bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-[10px] font-semibold transition-colors"
                        >
                          View JSON Diff
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab 2: Team RBAC ── */}
      {activeTab === 'TEAM_RBAC' && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[620px]">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 font-mono text-[11px] text-zinc-500">
                  <th className="p-3">OPERATOR</th>
                  <th className="p-3">ASSIGNED ROLE</th>
                  <th className="p-3 font-mono">STATUS</th>
                  <th className="p-3 font-mono">LAST SEEN</th>
                  <th className="p-3 text-right">CONTROLS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {teamMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30">
                    <td className="p-3">
                      <div className="font-bold text-zinc-900 dark:text-zinc-100">{member.name}</div>
                      <div className="text-[11px] font-mono text-zinc-400">{member.email}</div>
                    </td>

                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-mono font-semibold text-[11px] border border-zinc-200 dark:border-zinc-700">
                        {member.role}
                      </span>
                    </td>

                    <td className="p-3 font-mono text-[11px]">
                      <span className="text-emerald-600 font-bold">{member.status}</span>
                    </td>

                    <td className="p-3 font-mono text-[11px] text-zinc-500">{member.lastActive}</td>

                    <td className="p-3 text-right">
                      {member.email !== adminUser?.email && (
                        <button
                          onClick={() => {
                            setTeamMembers((prev) => prev.filter((m) => m.id !== member.id));
                            showToast('Operator permissions revoked', 'info');
                          }}
                          className="p-1.5 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                          title="Revoke operator credentials"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── JSON Diff Modal ── */}
      {inspectingDiff && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-6 shadow-2xl max-h-[90dvh] flex flex-col">
            <h3 className="text-sm font-bold font-mono text-zinc-900 dark:text-zinc-100 mb-1">
              AUDIT EVENT DIFF INSPECTOR
            </h3>
            <p className="text-xs font-mono text-zinc-500 mb-4 truncate">
              {inspectingDiff.action} • {inspectingDiff.resource}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono flex-1 overflow-y-auto min-h-0 pr-1">
              <div>
                <div className="text-[10px] text-rose-500 font-bold uppercase mb-1">State Before</div>
                <pre className="p-3 rounded-lg bg-rose-500/10 text-rose-800 dark:text-rose-300 border border-rose-500/20 overflow-x-auto text-[11px]">
                  {JSON.stringify(inspectingDiff.changes.before, null, 2)}
                </pre>
              </div>

              <div>
                <div className="text-[10px] text-emerald-500 font-bold uppercase mb-1">State After</div>
                <pre className="p-3 rounded-lg bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20 overflow-x-auto text-[11px]">
                  {JSON.stringify(inspectingDiff.changes.after, null, 2)}
                </pre>
              </div>
            </div>

            <div className="flex justify-end mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 shrink-0">
              <Button
                variant="outline"
                onClick={() => setInspectingDiff(null)}
                className="text-xs"
              >
                Close Diff
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Invite Operator Modal ── */}
      {inviteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-2xl">
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 mb-1">
              Invite Operator to Console
            </h3>
            <p className="text-xs text-zinc-500 mb-4">
              Authorize an administrator or auditor with granular role permissions.
            </p>

            <form onSubmit={handleInvite} className="space-y-4 text-xs">
              <div>
                <label className="block font-mono text-zinc-600 dark:text-zinc-400 mb-1">
                  OPERATOR EMAIL *
                </label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="operator@shothik.dev"
                  className="w-full p-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100"
                />
              </div>

              <div>
                <label htmlFor="admin-governance-invite-role" className="block font-mono text-zinc-600 dark:text-zinc-400 mb-1">
                  ASSIGNED ROLE *
                </label>
                <select
                  id="admin-governance-invite-role"
                  name="inviteRole"
                  aria-label="Select administrative assigned role"
                  title="Select administrative assigned role"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full p-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 font-mono"
                >
                  <option value="SUPER_ADMIN">SUPER_ADMIN (Full Control)</option>
                  <option value="MODERATOR">MODERATOR (Incident Triage & Officer Edit)</option>
                  <option value="AUDITOR">AUDITOR (Read-Only Compliance)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setInviteModalOpen(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold"
                >
                  Dispatch Invitation
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
