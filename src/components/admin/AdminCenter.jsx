import React, { useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Download,
  FileWarning,
  Gauge,
  Leaf,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { useVeloCab } from '../../context/VeloCabContext';
import { WEEKLY_BOOKINGS_DATA } from '../../data/mockData';
import { TRANSLATIONS } from '../../data/translations';
import Tilt3DCard from '../3d/Tilt3DCard';

export default function AdminCenter() {
  const {
    language,
    adminMaxSurgeCap,
    setAdminMaxSurgeCap,
    drivers,
    updateDriverCompliance,
    complaints,
    resolveComplaint,
    pushNotification,
  } = useVeloCab();

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const [selectedDay, setSelectedDay] = useState(WEEKLY_BOOKINGS_DATA[5]);
  const [resolutionDrafts, setResolutionDrafts] = useState({});

  const totalWeeklyBookings = WEEKLY_BOOKINGS_DATA.reduce((acc, d) => acc + d.bookings, 0);
  const avgEvShare = Math.round(
    WEEKLY_BOOKINGS_DATA.reduce((acc, d) => acc + d.evShare, 0) / WEEKLY_BOOKINGS_DATA.length
  );
  const openComplaintsCount = complaints.filter((c) => c.status === 'open').length;
  const maxBookings = Math.max(...WEEKLY_BOOKINGS_DATA.map((d) => d.bookings));

  const handleExportCsv = () => {
    const header = 'Day,Bookings,EV_Share_Pct,Revenue_INR_K,Regulated_Surge_Cap\n';
    const rows = WEEKLY_BOOKINGS_DATA.map(
      (d) => `${d.day},${d.bookings},${d.evShare}%,${d.revenueK},${adminMaxSurgeCap.toFixed(1)}x`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'velocab-admin-report.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    pushNotification('CSV Exported', 'Downloaded velocab-admin-report.csv successfully.', 'success');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-3 py-5 sm:px-6">
      {/* Header & CSV Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">{t.adminCenter}</h1>
          <p className="text-xs text-slate-400">
            MoRTH 2026 Regulatory Governance, Surge Cap Enforcement, Fleet Compliance & Analytics
          </p>
        </div>
        <button type="button" onClick={handleExportCsv} className="btn-primary text-xs">
          <Download className="h-4 w-4" />
          {t.exportCsv} (velocab-admin-report.csv)
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Tilt3DCard maxTilt={7} className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Weekly Total Bookings</span>
            <TrendingUp className="h-4 w-4 text-rose-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-white">
            {totalWeeklyBookings.toLocaleString()}
          </div>
          <div className="mt-1 text-[11px] text-teal-300">+14.2% vs last week</div>
        </Tilt3DCard>

        <Tilt3DCard maxTilt={7} className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>EV & Eco Fleet Share</span>
            <Leaf className="h-4 w-4 text-teal-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-teal-300">{avgEvShare}%</div>
          <div className="mt-1 text-[11px] text-slate-300">Target: 65% Zero-Emission</div>
        </Tilt3DCard>

        <Tilt3DCard maxTilt={7} className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{t.surgeCapLabel}</span>
            <Gauge className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-amber-300">
            {adminMaxSurgeCap.toFixed(1)}x
          </div>
          <div className="mt-1 text-[11px] text-slate-300">Synced live to Rider Fare Engine</div>
        </Tilt3DCard>

        <Tilt3DCard maxTilt={7} className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Open Complaints</span>
            <FileWarning className="h-4 w-4 text-rose-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-rose-300">
            {openComplaintsCount}
          </div>
          <div className="mt-1 text-[11px] text-slate-300">{complaints.length} total tickets logged</div>
        </Tilt3DCard>
      </div>

      {/* Regulated Surge Cap Control + Interactive Weekly Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-panel space-y-4 rounded-3xl p-5 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Gauge className="h-5 w-5 text-rose-400" />
            <h2 className="font-display text-base font-bold text-white">
              MoRTH Regulated Max Surge Cap (1.0x–2.0x)
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            Adjusting this slider immediately updates the fare calculation across the Rider Booking
            dashboard in real time, enforcing transparent statutory surge limits.
          </p>

          <div className="rounded-2xl border border-rose-400/30 bg-[#090514]/80 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">Active Surge Cap</span>
              <span className="font-mono text-2xl font-bold text-amber-300">
                {adminMaxSurgeCap.toFixed(1)}x
              </span>
            </div>
            <input
              type="range"
              min="1.0"
              max="2.0"
              step="0.1"
              value={adminMaxSurgeCap}
              onChange={(e) => setAdminMaxSurgeCap(Number(e.target.value))}
              className="mt-3 w-full cursor-pointer accent-rose-500"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
              <span>1.0x (Standard)</span>
              <span>1.5x (Peak Cap)</span>
              <span>2.0x (MoRTH Ceiling)</span>
            </div>
          </div>

          <div className="rounded-xl border border-teal-400/25 bg-teal-500/10 p-3 text-xs text-teal-200">
            <ShieldCheck className="mr-1.5 inline h-4 w-4" />
            Pre-ride advance tip prompts remain strictly disabled platform-wide.
          </div>
        </div>

        {/* Interactive Weekly Bookings Bar Chart */}
        <div className="glass-panel rounded-3xl p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-amber-300" />
              <h2 className="font-display text-base font-bold text-white">
                Weekly Bookings &amp; EV Telemetry
              </h2>
            </div>
            <div className="rounded-xl border border-fuchsia-300/20 bg-white/[0.04] px-3 py-1 text-xs text-amber-200">
              <strong>{selectedDay.day}:</strong> {selectedDay.bookings} rides · {selectedDay.evShare}% EV · ₹
              {selectedDay.revenueK}k
            </div>
          </div>

          <div className="mt-6 flex h-52 items-end justify-between gap-2 sm:gap-4">
            {WEEKLY_BOOKINGS_DATA.map((d) => {
              const heightPct = Math.round((d.bookings / maxBookings) * 100);
              const isActive = selectedDay.day === d.day;
              return (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => setSelectedDay(d)}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-2 focus:outline-none"
                >
                  <span className="font-mono text-[10px] text-slate-400 group-hover:text-amber-300">
                    {d.bookings}
                  </span>
                  <div className="flex h-36 w-full items-end justify-center rounded-xl bg-white/[0.03] p-1">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-lg transition-all duration-300 ${
                        isActive
                          ? 'bg-gradient-to-t from-rose-500 via-fuchsia-500 to-amber-400 shadow-glow'
                          : 'bg-gradient-to-t from-fuchsia-600/50 to-rose-400/70 group-hover:from-rose-500 group-hover:to-amber-400'
                      }`}
                    />
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      isActive ? 'text-amber-300' : 'text-slate-400'
                    }`}
                  >
                    {d.day}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Driver Compliance Audit Queue */}
      <section className="glass-panel rounded-3xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Driver Verification &amp; Compliance Audit Queue (FR-04)
            </h2>
            <p className="text-xs text-slate-400">
              Enforces DL validity, PUC compliance, Vehicle Age ≤ 8 years, and ₹5 Lakh passenger insurance
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead>
              <tr className="border-b border-fuchsia-300/15 text-slate-400">
                <th className="pb-2.5 font-semibold">Driver &amp; Vehicle</th>
                <th className="pb-2.5 font-semibold">DL Expiry</th>
                <th className="pb-2.5 font-semibold">PUC Status</th>
                <th className="pb-2.5 font-semibold">Vehicle Age</th>
                <th className="pb-2.5 font-semibold">Insurance</th>
                <th className="pb-2.5 font-semibold">Audit Status</th>
                <th className="pb-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-fuchsia-300/10">
              {drivers.map((drv) => {
                const ageViolation = drv.vehicleAgeYears > 8;
                return (
                  <tr key={drv.id} className="hover:bg-white/[0.02]">
                    <td className="py-3">
                      <div className="font-bold text-white">
                        {drv.name}{' '}
                        <span className="font-mono text-[10px] text-slate-400">({drv.id})</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {drv.vehicleModel} · {drv.plate}
                      </div>
                    </td>
                    <td className="py-3 font-mono text-slate-200">{drv.dlExpiry}</td>
                    <td className="py-3 text-slate-300">{drv.pucStatus}</td>
                    <td className="py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${
                          ageViolation
                            ? 'bg-red-500/20 text-red-300'
                            : 'bg-teal-500/20 text-teal-200'
                        }`}
                      >
                        {drv.vehicleAgeYears} yrs {ageViolation ? '(>8y!)' : '✓'}
                      </span>
                    </td>
                    <td className="py-3 text-teal-300">{drv.insuranceCover}</td>
                    <td className="py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          drv.complianceStatus === 'verified'
                            ? 'bg-teal-500/20 text-teal-200'
                            : drv.complianceStatus === 'flagged'
                            ? 'bg-red-500/20 text-red-200'
                            : 'bg-amber-500/20 text-amber-200'
                        }`}
                      >
                        {drv.complianceStatus}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateDriverCompliance(drv.id, 'verified')}
                          className="inline-flex items-center gap-1 rounded-lg bg-teal-500/20 px-2.5 py-1 text-[11px] font-semibold text-teal-200 hover:bg-teal-500/30"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Verify
                        </button>
                        <button
                          type="button"
                          onClick={() => updateDriverCompliance(drv.id, 'flagged')}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-500/20 px-2.5 py-1 text-[11px] font-semibold text-red-200 hover:bg-red-500/30"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Flag
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Complaint Resolution Queue */}
      <section className="glass-panel rounded-3xl p-5">
        <div className="mb-4 flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-amber-400" />
          <h2 className="font-display text-lg font-bold text-white">
            Complaint Resolution Queue (FR-19)
          </h2>
        </div>

        <div className="space-y-3">
          {complaints.map((cmp) => (
            <div
              key={cmp.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-fuchsia-300/15 bg-white/[0.03] p-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-amber-300">{cmp.id}</span>
                  <span className="text-xs font-semibold text-white">{cmp.category}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      cmp.status === 'resolved'
                        ? 'bg-teal-500/20 text-teal-200'
                        : 'bg-amber-500/20 text-amber-200'
                    }`}
                  >
                    {cmp.status}
                  </span>
                </div>
                <p className="text-xs text-slate-300">{cmp.description}</p>
                <div className="text-[11px] text-slate-400">
                  Rider: {cmp.userName} · Ride: {cmp.rideId} · {cmp.createdAt}
                </div>
                {cmp.resolutionNote && (
                  <div className="text-[11px] text-teal-300">Resolution: {cmp.resolutionNote}</div>
                )}
              </div>

              {cmp.status === 'open' && (
                <div className="flex flex-col gap-2 sm:w-72">
                  <input
                    type="text"
                    value={resolutionDrafts[cmp.id] || ''}
                    onChange={(e) =>
                      setResolutionDrafts({ ...resolutionDrafts, [cmp.id]: e.target.value })
                    }
                    placeholder="Resolution note / credit..."
                    className="rounded-xl border border-fuchsia-300/20 bg-[#090514]/85 px-3 py-1.5 text-xs text-white focus:border-teal-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => resolveComplaint(cmp.id, resolutionDrafts[cmp.id])}
                    className="btn-primary py-1.5 text-xs"
                  >
                    Mark Resolved
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
