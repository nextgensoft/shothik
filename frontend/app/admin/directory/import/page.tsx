'use client';

import React, { useState } from 'react';
import {
  UploadCloud,
  CheckCircle2,
  XCircle,
  Download,
  ArrowLeft,
  RefreshCw,
  Check,
} from 'lucide-react';
import Link from 'next/link';
import { useAdminAuth } from '@/lib/admin-context';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';

interface ParsedRow {
  rowNumber: number;
  officerName: string;
  officerTitle: string;
  upazilaId: string;
  departmentId: string;
  office?: string;
  roomNo?: string;
  phone?: string;
  email?: string;
  isValid: boolean;
  errors: string[];
}

export default function AdminDirectoryImportPage() {
  const { adminToken, showToast } = useAdminAuth();
  const [csvContent, setCsvContent] = useState('');
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importResults, setImportResults] = useState<{ success: number; failed: number } | null>(null);

  const sampleCsv = `officer_name,officer_title,upazila_id,department_id,office,room_no,phone,email
Dr. Mohammad Rahat,Upazila Nirbahi Officer,101,d_admin,Upazila Parishad Complex,Room 204,01711000000,uno@mopa.gov.bd
Begum Nasreen Akhter,Assistant Commissioner (Land),101,d_land,AC Land Office,Room 102,01722000000,acland@mopa.gov.bd
Engr. Kamal Hossain,Upazila Engineer (LGED),101,d_lged,LGED Bhaban,Room 301,01733000000,ue.lged@lged.gov.bd`;

  const handleDownloadSample = () => {
    const blob = new Blob([sampleCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'shothik_officers_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = (file?:File) => {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setCsvContent(text);
      validateAndParse(text);
    };
    reader.readAsText(file);
  };

  const validateAndParse = (raw: string) => {
    setIsProcessing(true);
    setImportResults(null);

    const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length <= 1) {
      setParsedRows([]);
      setIsProcessing(false);
      showToast('CSV must contain a header row and at least 1 data row', 'error');
      return;
    }

    const header = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const nameIdx = header.indexOf('officer_name');
    const titleIdx = header.indexOf('officer_title');
    const upazilaIdx = header.indexOf('upazila_id');
    const deptIdx = header.indexOf('department_id');
    const officeIdx = header.indexOf('office');
    const roomIdx = header.indexOf('room_no');
    const phoneIdx = header.indexOf('phone');
    const emailIdx = header.indexOf('email');

    const results: ParsedRow[] = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.trim());
      const errors: string[] = [];

      const officerName = nameIdx !== -1 ? cols[nameIdx] || '' : cols[0] || '';
      const officerTitle = titleIdx !== -1 ? cols[titleIdx] || '' : cols[1] || '';
      const upazilaId = upazilaIdx !== -1 ? cols[upazilaIdx] || '' : cols[2] || '';
      const departmentId = deptIdx !== -1 ? cols[deptIdx] || '' : cols[3] || '';

      if (!officerName) errors.push('Missing officer_name');
      if (!officerTitle) errors.push('Missing officer_title');
      if (!upazilaId) errors.push('Missing upazila_id');
      if (!departmentId) errors.push('Missing department_id');

      results.push({
        rowNumber: i,
        officerName,
        officerTitle,
        upazilaId,
        departmentId,
        office: officeIdx !== -1 ? cols[officeIdx] : cols[4],
        roomNo: roomIdx !== -1 ? cols[roomIdx] : cols[5],
        phone: phoneIdx !== -1 ? cols[phoneIdx] : cols[6],
        email: emailIdx !== -1 ? cols[emailIdx] : cols[7],
        isValid: errors.length === 0,
        errors,
      });
    }

    setParsedRows(results);
    setIsProcessing(false);
  };

  const handleCommitImport = async () => {
    const validRows = parsedRows.filter((r) => r.isValid);
    if (validRows.length === 0) {
      showToast('No valid rows found to import', 'error');
      return;
    }

    setIsImporting(true);
    let successCount = 0;
    let failedCount = 0;

    for (const row of validRows) {
      try {
        await api.createAdminOfficer(
          {
            upazilaId: row.upazilaId,
            departmentId: row.departmentId,
            officerName: row.officerName,
            officerTitle: row.officerTitle,
            office: row.office || null,
            roomNo: row.roomNo || null,
            phone: row.phone || null,
            email: row.email || null,
            isVerified: true,
          },
          adminToken
        );
        successCount++;
      } catch {
        failedCount++;
      }
    }

    setImportResults({ success: successCount, failed: failedCount });
    setIsImporting(false);
    showToast(`Import complete. ${successCount} added, ${failedCount} failed`, failedCount ? 'error':'success');
  };

  const validCount = parsedRows.filter((r) => r.isValid).length;
  const errorCount = parsedRows.filter((r) => !r.isValid).length;

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/directory"
              className="p-1 rounded text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <ArrowLeft size={16} />
            </Link>
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <span>Import officers</span>
            </h1>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 ml-6">Check your CSV file for errors before importing records.</p>
        </div>

        <Button
          onClick={handleDownloadSample}
          variant="outline"
          className="text-xs h-8 px-3 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800"
        >
          <Download size={13} className="mr-1.5" />
          <span>Download CSV Template</span>
        </Button>
      </div>

      {/* ── File Upload / Raw Paste Box ── */}
      <div className="p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
        {importResults && <p role="status">{importResults.success} officers imported · {importResults.failed} failed</p>}
        <div onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();handleFileUpload(e.dataTransfer.files[0])}} className="dropZone border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl p-6 text-center hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors">
          <UploadCloud size={32} className="mx-auto text-zinc-400 mb-2" />
          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            Drag & Drop your CSV file here, or click to browse
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">
            Supported schema: officer_name, officer_title, upazila_id, department_id, office, phone, email
          </p>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={e=>handleFileUpload(e.target.files?.[0])}
            className="sr-only"
            id="csv-file-input"
          />
          <label
            htmlFor="csv-file-input"
            className="mt-3 inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 cursor-pointer"
          >
            Select .CSV File
          </label>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
            <span>Paste CSV data</span>
            <button
              onClick={() => {
                setCsvContent(sampleCsv);
                validateAndParse(sampleCsv);
              }}
              className="text-zinc-800 dark:text-zinc-200 hover:underline"
            >
              Load example
            </button>
          </div>
          <textarea
            aria-label="CSV data" rows={4}
            value={csvContent}
            onChange={(e) => {
              setCsvContent(e.target.value);
              validateAndParse(e.target.value);
            }}
            placeholder="officer_name,officer_title,upazila_id,department_id,office,room_no,phone,email..."
            className="w-full p-3 text-xs font-mono bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none"
          />
        </div>
      </div>

      {/* ── Validation Summary & Commit Button ── */}
      {parsedRows.length > 0 && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-xs font-mono">
              <div>
                Total Rows: <strong className="text-zinc-900 dark:text-zinc-100">{parsedRows.length}</strong>
              </div>
              <div className="flex items-center gap-1 text-emerald-600">
                <CheckCircle2 size={14} />
                <span>{validCount} Ready</span>
              </div>
              {errorCount > 0 && (
                <div className="flex items-center gap-1 text-rose-600">
                  <XCircle size={14} />
                  <span>{errorCount} Invalid</span>
                </div>
              )}
            </div>

            <Button
              onClick={handleCommitImport}
              disabled={validCount === 0 || isImporting || isProcessing || !!importResults}
              className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold px-4 py-2"
            >
              {isImporting ? (
                <>
                  <RefreshCw size={13} className="animate-spin mr-1.5" />
                  <span>Importing {validCount} Records...</span>
                </>
              ) : (
                <>
                  <Check size={13} className="mr-1.5" />
                  <span>Commit Batch Import ({validCount} Valid)</span>
                </>
              )}
            </Button>
          </div>

          {/* Preview Table */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
            <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 font-mono text-xs font-bold text-zinc-700 dark:text-zinc-300">
              SCHEMA DRY-RUN PREVIEW
            </div>
            <div className="overflow-x-auto max-h-80">
              <table className="w-full text-left text-xs min-w-[700px]">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 font-mono text-[11px] text-zinc-500">
                    <th className="p-2.5">ROW</th>
                    <th className="p-2.5">STATUS</th>
                    <th className="p-2.5">OFFICER NAME</th>
                    <th className="p-2.5">TITLE</th>
                    <th className="p-2.5">UPAZILA ID</th>
                    <th className="p-2.5">DEPT ID</th>
                    <th className="p-2.5">PHONE</th>
                    <th className="p-2.5">VALIDATION DETAILS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 font-mono text-[11px]">
                  {parsedRows.map((r) => (
                    <tr
                      key={r.rowNumber}
                      className={r.isValid ? 'hover:bg-zinc-50 dark:hover:bg-zinc-800/30' : 'bg-rose-500/5'}
                    >
                      <td className="p-2.5 text-zinc-400">#{r.rowNumber}</td>
                      <td className="p-2.5">
                        {r.isValid ? (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 font-bold">
                            VALID
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-600 font-bold">
                            ERROR
                          </span>
                        )}
                      </td>
                      <td className="p-2.5 font-sans font-medium text-zinc-900 dark:text-zinc-100">
                        {r.officerName || '—'}
                      </td>
                      <td className="p-2.5 font-sans text-zinc-600 dark:text-zinc-400">{r.officerTitle || '—'}</td>
                      <td className="p-2.5 text-zinc-500">{r.upazilaId || '—'}</td>
                      <td className="p-2.5 text-zinc-500">{r.departmentId || '—'}</td>
                      <td className="p-2.5 text-zinc-500">{r.phone || '—'}</td>
                      <td className="p-2.5 text-rose-600 font-sans">
                        {r.errors.length > 0 ? r.errors.join(', ') : 'All fields verified'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
