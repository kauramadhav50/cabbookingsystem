import React, { useState } from 'react';
import {
  Car,
  CheckCircle2,
  Compass,
  IndianRupee,
  KeyRound,
  MapPin,
  Navigation,
  Power,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useVeloCab } from '../../context/VeloCabContext';
import { TRANSLATIONS } from '../../data/translations';
import Tilt3DCard from '../3d/Tilt3DCard';

export default function DriverConsole() {
  const {
    language,
    driverOnline,
    setDriverOnline,
    driverSaasPass,
    setDriverSaasPass,
    driverGoHomeFilter,
    setDriverGoHomeFilter,
    driverTodayEarnings,
    driverTripsToday,
    driverRequests,
    driverActiveJob,
    setDriverActiveJob,
    acceptDriverRequest,
    bookingStatus,
    rideOtp,
    pickup,
    drop,
    distanceKm,
    selectedFare,
    verifyOtpAndStartRide,
    completeCurrentRide,
    simulateDriverCancel,
    drivers,
    pushNotification,
  } = useVeloCab();

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const [otpInput, setOtpInput] = useState('');
  const primaryDriver = drivers[0];

  const visibleRequests = driverGoHomeFilter
    ? driverRequests.filter((r) => r.matchesGoHome)
    : driverRequests;

  const calcNetPayout = (gross) => (driverSaasPass ? gross : Math.round(gross * 0.82));

  const hasLiveRiderSession = bookingStatus === 'arriving' || bookingStatus === 'ongoing';
  const activeTrip = hasLiveRiderSession
    ? {
        id: 'LIVE-RIDER-TRIP',
        pickup,
        drop,
        distanceKm,
        grossFare: selectedFare.total,
        rideOtp,
        isLive: true,
      }
    : driverActiveJob;

  const handleOtpStart = (e) => {
    e.preventDefault();
    if (activeTrip?.isLive) {
      const ok = verifyOtpAndStartRide(otpInput);
      if (ok) setOtpInput('');
    } else if (activeTrip) {
      if (otpInput.trim() === String(activeTrip.rideOtp)) {
        setDriverActiveJob({ ...activeTrip, started: true });
        setOtpInput('');
        pushNotification('Trip Started', `Ride OTP verified for ${activeTrip.id}.`, 'success');
      } else {
        pushNotification('Invalid OTP', `Expected passenger OTP: ${activeTrip.rideOtp}`, 'danger');
      }
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-3 py-5 sm:px-6">
      {/* Driver Header */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 via-fuchsia-500 to-amber-400 text-slate-950 shadow-glow">
              <Car className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white">{t.driverConsole}</h1>
              <p className="text-xs text-slate-300">
                {primaryDriver.name} · {primaryDriver.vehicleModel} ({primaryDriver.plate})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setDriverGoHomeFilter((p) => !p)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                driverGoHomeFilter
                  ? 'border-rose-400 bg-rose-500/20 text-amber-200'
                  : 'border-fuchsia-300/20 bg-white/[0.04] text-slate-300'
              }`}
            >
              <Compass className="h-4 w-4" />
              {t.goHomeFilter}: {driverGoHomeFilter ? 'Whitefield' : 'All'}
            </button>

            <button
              type="button"
              onClick={() => setDriverOnline((p) => !p)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                driverOnline
                  ? 'bg-gradient-to-r from-teal-400 to-emerald-400 text-slate-950 shadow-glow-emerald'
                  : 'border border-red-400/40 bg-red-500/15 text-red-200'
              }`}
            >
              <Power className="h-4 w-4" />
              {driverOnline ? t.online : t.offline}
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <Tilt3DCard maxTilt={5} className="rounded-2xl border border-fuchsia-300/15 bg-white/[0.04] p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Today&apos;s Net Earnings</span>
              <IndianRupee className="h-4 w-4 text-amber-400" />
            </div>
            <div className="mt-1 bg-gradient-to-r from-white to-amber-200 bg-clip-text font-mono text-2xl font-bold text-transparent">
              ₹{driverTodayEarnings}
            </div>
            <div className="mt-1 text-[11px] text-teal-300">{driverTripsToday} completed trips today</div>
          </Tilt3DCard>

          <Tilt3DCard
            maxTilt={5}
            className={`rounded-2xl border p-4 md:col-span-2 ${
              driverSaasPass
                ? 'border-teal-400/40 bg-gradient-to-r from-teal-500/15 to-fuchsia-500/10'
                : 'border-amber-400/40 bg-amber-500/10'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  {t.saasPass}
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  {driverSaasPass
                    ? 'Active: You keep 100% of every ride fare (0% commission deducted).'
                    : 'Standard Plan: 18% aggregator commission deducted per ride.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDriverSaasPass((p) => !p)}
                className={driverSaasPass ? 'btn-primary text-xs' : 'btn-secondary text-xs'}
              >
                {driverSaasPass ? '0% Commission Active ✓' : 'Activate ₹49/day Pass'}
              </button>
            </div>
          </Tilt3DCard>
        </div>
      </section>

      {/* Active Trip OTP Verification */}
      {activeTrip && (
        <section className="glass-panel rounded-3xl border border-rose-400/45 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-200">
                Active Assignment · {activeTrip.id}
              </span>
              <h2 className="mt-1 font-display text-lg font-bold text-white">
                {activeTrip.pickup} → {activeTrip.drop}
              </h2>
              <p className="text-xs text-slate-300">
                Distance: {activeTrip.distanceKm} km · Net Payout:{' '}
                <strong className="font-mono text-teal-300">
                  ₹{calcNetPayout(activeTrip.grossFare)}
                </strong>{' '}
                ({driverSaasPass ? '0% Commission' : 'After 18% fee'})
              </p>
            </div>

            {((activeTrip.isLive && bookingStatus === 'arriving') ||
              (!activeTrip.isLive && !activeTrip.started)) && (
              <form onSubmit={handleOtpStart} className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-[#090514] px-3 py-1.5">
                  <KeyRound className="h-4 w-4 text-amber-300" />
                  <input
                    type="text"
                    maxLength={4}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                    placeholder={`OTP (${activeTrip.rideOtp})`}
                    className="w-28 bg-transparent font-mono text-sm font-bold text-white focus:outline-none"
                  />
                </div>
                <button type="submit" className="btn-primary text-xs">
                  Verify OTP & Start Ride
                </button>
                {activeTrip.isLive && (
                  <button
                    type="button"
                    onClick={simulateDriverCancel}
                    className="rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-200"
                  >
                    Driver Cancel
                  </button>
                )}
              </form>
            )}

            {((activeTrip.isLive && bookingStatus === 'ongoing') ||
              (!activeTrip.isLive && activeTrip.started)) && (
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-teal-500/20 px-3 py-1 text-xs font-bold text-teal-200">
                  Ride In Progress
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (activeTrip.isLive) completeCurrentRide();
                    else {
                      setDriverActiveJob(null);
                      pushNotification('Ride Completed', `Collected ₹${calcNetPayout(activeTrip.grossFare)}.`, 'success');
                    }
                  }}
                  className="btn-primary text-xs"
                >
                  Complete Trip
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Incoming Request Queue */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-white">
            Incoming Ride Requests (Upfront Drop & Net Payout)
          </h2>
          <span className="text-xs text-slate-400">
            Showing {driverOnline ? visibleRequests.length : 0} requests
          </span>
        </div>

        {!driverOnline ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
            You are currently <strong className="text-red-300">Offline</strong>. Switch Online above to receive upfront ride requests.
          </div>
        ) : visibleRequests.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
            No requests matching your Go-To Home corridor right now. Turn off filter to see all requests.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visibleRequests.map((req) => {
              const net = calcNetPayout(req.grossFare);
              const commission = req.grossFare - net;
              return (
                <Tilt3DCard
                  key={req.id}
                  maxTilt={6}
                  className={`glass-panel flex flex-col justify-between rounded-2xl p-4 ${
                    req.isLiveRiderBooking ? 'border border-rose-400/60 shadow-glow' : ''
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-amber-300">
                        {req.id} · {req.riderName}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          req.mode === 'Bid-to-Ride'
                            ? 'bg-amber-400/20 text-amber-200'
                            : 'bg-teal-400/20 text-teal-200'
                        }`}
                      >
                        {req.mode}
                      </span>
                    </div>

                    <div className="space-y-1 rounded-xl border border-fuchsia-300/15 bg-white/[0.03] p-2.5 text-xs">
                      <div className="flex items-start gap-1.5 text-slate-200">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                        <span>{req.pickup}</span>
                      </div>
                      <div className="flex items-start gap-1.5 text-slate-200">
                        <Navigation className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-400" />
                        <span>{req.drop}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>
                        {req.vehicleType} · <strong>{req.distanceKm} km</strong>
                      </span>
                      {req.matchesGoHome && (
                        <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200">
                          Towards Home
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 border-t border-fuchsia-300/15 pt-3">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <div className="text-[10px] uppercase text-slate-400">Your Net Payout</div>
                        <div className="font-mono text-xl font-bold text-teal-300">₹{net}</div>
                      </div>
                      <div className="text-right text-[11px] text-slate-400">
                        <div>Gross: ₹{req.grossFare}</div>
                        <div className={driverSaasPass ? 'text-teal-300' : 'text-amber-300'}>
                          {driverSaasPass ? '0% Fee (SaaS Pass)' : `-₹${commission} (18% Fee)`}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => acceptDriverRequest(req)}
                      className="btn-primary mt-3 w-full text-xs"
                    >
                      Accept Ride (₹{net} Net)
                    </button>
                  </div>
                </Tilt3DCard>
              );
            })}
          </div>
        )}
      </section>

      {/* Driver MoRTH Compliance Vault */}
      <section className="glass-panel rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-teal-400" />
            <h3 className="font-display text-base font-bold text-white">
              MoRTH 2026 Compliance & Document Vault
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/20 px-3 py-1 text-xs font-bold text-teal-200">
            <CheckCircle2 className="h-3.5 w-3.5" /> {primaryDriver.complianceStatus.toUpperCase()}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
          <div className="rounded-xl border border-fuchsia-300/15 bg-white/[0.03] p-3">
            <div className="text-slate-400">Driving License Expiry</div>
            <div className="mt-1 font-mono font-bold text-white">{primaryDriver.dlExpiry}</div>
          </div>
          <div className="rounded-xl border border-fuchsia-300/15 bg-white/[0.03] p-3">
            <div className="text-slate-400">PUC Status</div>
            <div className="mt-1 font-semibold text-teal-300">{primaryDriver.pucStatus}</div>
          </div>
          <div className="rounded-xl border border-fuchsia-300/15 bg-white/[0.03] p-3">
            <div className="text-slate-400">Vehicle Age (Max 8 yrs)</div>
            <div className="mt-1 font-mono font-bold text-amber-300">
              {primaryDriver.vehicleAgeYears} Years ✓
            </div>
          </div>
          <div className="rounded-xl border border-fuchsia-300/15 bg-white/[0.03] p-3">
            <div className="text-slate-400">Passenger Insurance</div>
            <div className="mt-1 font-bold text-teal-300">{primaryDriver.insuranceCover}</div>
          </div>
        </div>
      </section>
    </div>
  );
}
