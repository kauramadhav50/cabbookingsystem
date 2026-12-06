import React, { useState } from 'react';
import {
  AlertOctagon,
  ArrowUpDown,
  Bike,
  Calendar,
  Car,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  CreditCard,
  FileText,
  Gift,
  Leaf,
  Lock,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  Plus,
  RefreshCw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
  Trash2,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import { useVeloCab } from '../../context/VeloCabContext';
import { RENTAL_PACKAGES, ROUTE_PRESETS, VEHICLE_CATEGORIES } from '../../data/mockData';
import { TRANSLATIONS } from '../../data/translations';
import Scene3DCab from '../3d/Scene3DCab';
import LiveMap3D from '../3d/LiveMap3D';
import Tilt3DCard from '../3d/Tilt3DCard';

const VEHICLE_ICONS = {
  moto: Bike,
  auto: Navigation,
  ev: Zap,
  mini: Car,
  sedan: Car,
  suv: Users,
  share: Leaf,
};

const STATE_STEPS = [
  { key: 'idle', label: 'Plan' },
  { key: 'matching', label: 'Radar' },
  { key: 'arriving', label: 'Pickup' },
  { key: 'ongoing', label: 'En Route' },
  { key: 'completed', label: 'Done' },
];

export default function RiderDashboard() {
  const {
    language,
    lowNetworkMode,
    user,
    setUser,
    adminMaxSurgeCap,
    pickup,
    setPickup,
    drop,
    setDrop,
    stops,
    setStops,
    tripType,
    setTripType,
    scheduledDateTime,
    setScheduledDateTime,
    rentalPackageId,
    setRentalPackageId,
    selectedVehicleId,
    setSelectedVehicleId,
    selectedVehicle,
    pricingMode,
    setPricingMode,
    bidAmount,
    setBidAmount,
    paymentMethod,
    setPaymentMethod,
    switchPaymentMethod,
    distanceKm,
    computeFareForVehicle,
    selectedFare,
    bookingStatus,
    activeBookingId,
    matchingRadiusKm,
    assignedDriver,
    rideOtp,
    tripProgress,
    routeDeviated,
    toggleRouteDeviation,
    sosActive,
    triggerSos,
    driverCancelledNotice,
    simulateDriverCancel,
    autoReassignDriver,
    startBooking,
    verifyOtpAndStartRide,
    completeCurrentRide,
    resetBookingToIdle,
    rideHistory,
    setCancelModalOpen,
    setInvoiceRide,
    setRatingModalRide,
    setMaskedCallOpen,
    setQuickChatOpen,
    pushNotification,
    setRole,
  } = useVeloCab();

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const [fareExpanded, setFareExpanded] = useState(true);

  const handleSwap = () => {
    const tmp = pickup;
    setPickup(drop);
    setDrop(tmp);
  };

  const handleAddStop = () => {
    if (stops.length < 2) {
      setStops([...stops, 'Domlur Flyover Bus Stop']);
    }
  };

  const handleShareTrip = () => {
    const link = `https://velocab3d.in/track/${activeBookingId || 'LIVE'}?token=dpdp-masked`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).catch(() => {});
    }
    pushNotification('Live Trip Link Copied', `Encrypted tracking link ready: ${link}`, 'success');
  };

  const handleCopyReferral = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(user.referralCode).catch(() => {});
    }
    pushNotification('Referral Code Copied', `Share ${user.referralCode} for ₹50 ride credits!`, 'success');
  };

  const currentStepIdx = STATE_STEPS.findIndex((s) => s.key === bookingStatus);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-3 py-5 sm:px-6">
      {/* Safety / SOS / Deviation Top Banners */}
      {sosActive && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-red-500 bg-red-950/90 px-4 py-3 text-xs font-bold text-red-100 shadow-glow-danger">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 animate-pulse text-red-400" />
            <span>{t.sosActiveBanner}</span>
          </div>
          <span className="rounded-full bg-red-500 px-2.5 py-1 text-[11px] text-white">
            Contact: {user.emergencyContactName}
          </span>
        </div>
      )}

      {routeDeviated && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/60 bg-red-950/80 px-4 py-3 text-xs font-semibold text-red-100">
          <div className="flex items-center gap-2">
            <AlertOctagon className="h-5 w-5 text-red-400" />
            <span>{t.deviationBanner}</span>
          </div>
          <button
            type="button"
            onClick={toggleRouteDeviation}
            className="rounded-lg border border-red-400/50 bg-red-500/20 px-3 py-1 text-[11px] font-bold text-red-200 hover:bg-red-500/30"
          >
            Acknowledge & Re-center Route
          </button>
        </div>
      )}

      {/* Hero Section with Hyper-Aurora 3D City */}
      <section className="glass-panel relative overflow-hidden rounded-3xl p-5 sm:p-7">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-400/35 bg-gradient-to-r from-rose-500/15 via-fuchsia-500/15 to-amber-400/15 px-3.5 py-1 text-xs font-semibold text-amber-200">
              <Sparkles className="h-3.5 w-3.5 text-rose-400" />
              <span>{t.heroBadge} · Aurora Edition</span>
            </div>
            <h1 className="font-display text-2xl font-bold leading-tight text-white sm:text-4xl">
              <span className="bg-gradient-to-r from-white via-rose-100 to-amber-200 bg-clip-text text-transparent">
                {t.heroTitle}
              </span>
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">{t.heroSubtitle}</p>

            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-teal-400/30 bg-teal-500/10 px-3 py-1.5 text-xs font-medium text-teal-200">
                <ShieldCheck className="h-4 w-4 text-teal-300" /> Zero Pre-Ride Tip Prompts
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-fuchsia-400/30 bg-fuchsia-500/10 px-3 py-1.5 text-xs font-medium text-fuchsia-200">
                <Lock className="h-4 w-4 text-rose-300" /> DPDP Masked ({user.maskedPhone})
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200">
                <Leaf className="h-4 w-4 text-amber-300" /> {user.co2SavedKg} kg CO₂ Saved
              </span>
            </div>
          </div>

          <div className="h-64 w-full overflow-hidden rounded-2xl border border-fuchsia-300/20 bg-[#07040f] shadow-glow-violet sm:h-72 lg:col-span-6">
            <Scene3DCab surgeCap={adminMaxSurgeCap} activeStatus={bookingStatus} />
          </div>
        </div>
      </section>

      {/* Main Workspace: Booking Studio + Live 3D Mission Control */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Booking Studio */}
        <div className="glass-panel rounded-3xl p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-white">{t.bookNow}</h2>
            <div className="flex rounded-xl border border-fuchsia-300/15 bg-[#090514]/80 p-1">
              {[
                { id: 'instant', label: t.instantTab },
                { id: 'schedule', label: t.scheduleTab },
                { id: 'rentals', label: t.rentalsTab },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTripType(tab.id)}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                    tripType === tab.id
                      ? 'bg-gradient-to-r from-rose-500 to-amber-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {tripType === 'schedule' && (
            <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-fuchsia-400/30 bg-fuchsia-500/10 p-3">
              <Calendar className="h-4 w-4 text-amber-300" />
              <span className="text-xs font-semibold text-fuchsia-100">Pickup Date & Time:</span>
              <input
                type="datetime-local"
                value={scheduledDateTime}
                onChange={(e) => setScheduledDateTime(e.target.value)}
                className="rounded-lg border border-fuchsia-300/20 bg-[#090514] px-2.5 py-1 text-xs text-white"
              />
            </div>
          )}

          {tripType === 'rentals' && (
            <div className="mt-3 grid grid-cols-3 gap-2">
              {RENTAL_PACKAGES.map((pkg) => (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setRentalPackageId(pkg.id)}
                  className={`rounded-xl border p-2.5 text-center text-xs font-bold transition ${
                    rentalPackageId === pkg.id
                      ? 'border-rose-400 bg-rose-500/15 text-amber-200'
                      : 'border-fuchsia-300/15 bg-white/[0.04] text-slate-300 hover:border-rose-300/35'
                  }`}
                >
                  {pkg.label}
                </button>
              ))}
            </div>
          )}

          {/* Route Inputs */}
          <div className="mt-4 space-y-2.5">
            <div className="relative flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-rose-400" />
              <input
                type="text"
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                placeholder={t.pickupLabel}
                className="w-full rounded-xl border border-fuchsia-300/20 bg-[#090514]/85 px-3 py-2 text-xs text-white focus:border-rose-400 focus:outline-none sm:text-sm"
              />
              <button
                type="button"
                onClick={handleSwap}
                title="Swap Pickup & Drop"
                className="rounded-xl border border-fuchsia-300/20 bg-white/[0.05] p-2 text-slate-200 hover:border-amber-300/50 hover:text-amber-300"
              >
                <ArrowUpDown className="h-4 w-4" />
              </button>
            </div>

            {stops.map((stop, idx) => (
              <div key={idx} className="flex items-center gap-2 pl-3">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400" />
                <input
                  type="text"
                  value={stop}
                  onChange={(e) => {
                    const next = [...stops];
                    next[idx] = e.target.value;
                    setStops(next);
                  }}
                  placeholder={`Stop ${idx + 1}`}
                  className="w-full rounded-xl border border-amber-400/35 bg-[#090514]/85 px-3 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setStops(stops.filter((_, i) => i !== idx))}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/20 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}

            <div className="flex items-center gap-2">
              <Navigation className="h-4 w-4 shrink-0 text-teal-400" />
              <input
                type="text"
                value={drop}
                onChange={(e) => setDrop(e.target.value)}
                placeholder={t.dropLabel}
                className="w-full rounded-xl border border-fuchsia-300/20 bg-[#090514]/85 px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none sm:text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {stops.length < 2 && (
                  <button
                    type="button"
                    onClick={handleAddStop}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/20"
                  >
                    <Plus className="h-3 w-3" /> {t.addStop}
                  </button>
                )}
                {ROUTE_PRESETS.slice(0, 3).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setPickup(preset.pickup);
                      setDrop(preset.drop);
                      setStops([]);
                    }}
                    className="rounded-lg border border-fuchsia-300/15 bg-white/[0.04] px-2 py-1 text-[10px] text-slate-300 hover:border-rose-400/45 hover:text-amber-200"
                  >
                    {preset.pickup.split(' ')[0]} → {preset.drop.split(' ')[0]}
                  </button>
                ))}
              </div>
              <span className="rounded-full bg-fuchsia-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-amber-300">
                {distanceKm} km route
              </span>
            </div>
          </div>

          {/* Pricing Mode Switcher */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-fuchsia-300/15 bg-white/[0.03] p-3">
            <div className="flex rounded-xl bg-[#090514]/90 p-1">
              <button
                type="button"
                onClick={() => setPricingMode('fixed')}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  pricingMode === 'fixed'
                    ? 'bg-gradient-to-r from-teal-400 to-emerald-400 text-slate-950'
                    : 'text-slate-300'
                }`}
              >
                {t.fixedFare}
              </button>
              <button
                type="button"
                onClick={() => setPricingMode('bid')}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  pricingMode === 'bid'
                    ? 'bg-gradient-to-r from-amber-400 to-rose-400 text-slate-950'
                    : 'text-slate-300'
                }`}
              >
                {t.bidToRide}
              </button>
            </div>

            {pricingMode === 'bid' ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-amber-300">Your Offer:</span>
                <input
                  type="number"
                  min={30}
                  max={3000}
                  value={bidAmount}
                  onChange={(e) => setBidAmount(Number(e.target.value))}
                  className="w-24 rounded-lg border border-amber-400/50 bg-[#090514] px-2.5 py-1 font-mono text-sm font-bold text-amber-300 focus:outline-none"
                />
                <span className="text-[11px] text-slate-300">
                  ({bidAmount >= computeFareForVehicle(selectedVehicle).total * 0.85 ? 'High Accept %' : 'Low Offer'})
                </span>
              </div>
            ) : (
              <span className="text-[11px] font-medium text-teal-300">
                Upfront fare locked · Regulated Surge {adminMaxSurgeCap.toFixed(1)}x
              </span>
            )}
          </div>

          {/* 7 Multi-Modal Vehicle Categories (Holographic 3D Tilt Cards) */}
          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-fuchsia-200/75">
                {t.chooseVehicle} (7 Modes)
              </h3>
              {user.womenSafetyMode && (
                <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-rose-200">
                  Women-Safety Priority ON
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
              {VEHICLE_CATEGORIES.map((v) => {
                const Icon = VEHICLE_ICONS[v.id] || Car;
                const fareObj = computeFareForVehicle(v);
                const isSelected = selectedVehicleId === v.id;
                return (
                  <Tilt3DCard
                    key={v.id}
                    maxTilt={8}
                    active={isSelected}
                    onClick={() => setSelectedVehicleId(v.id)}
                    className={`cursor-pointer rounded-2xl border p-3 transition ${
                      isSelected
                        ? 'border-rose-400 bg-gradient-to-br from-rose-500/15 via-fuchsia-500/10 to-amber-500/10'
                        : 'border-fuchsia-300/15 bg-white/[0.03] hover:border-rose-300/35'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10"
                          style={{ backgroundColor: `${v.accent}24`, color: v.accent }}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">{v.name}</div>
                          <div className="text-[10px] text-slate-400">
                            {v.etaMin} min · {v.seats} seat{v.seats > 1 ? 's' : ''}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-sm font-bold text-white">₹{fareObj.total}</div>
                        <span className="inline-block rounded bg-fuchsia-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-amber-200">
                          {v.ecoTag}
                        </span>
                      </div>
                    </div>
                  </Tilt3DCard>
                );
              })}
            </div>
          </div>

          {/* Perforated Digital Boarding-Pass Fare Breakdown (FR-07) */}
          <div className="mt-4 overflow-hidden rounded-2xl border border-fuchsia-300/20 bg-gradient-to-br from-[#170d2e] to-[#0b0618]">
            <div className="p-4">
              <button
                type="button"
                onClick={() => setFareExpanded((e) => !e)}
                className="flex w-full items-center justify-between text-left"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300">
                    <Ticket className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">
                      {t.fareBreakdown} — {selectedVehicle.name}
                    </div>
                    <div className="text-[11px] text-teal-300">{t.noTipNotice}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="bg-gradient-to-r from-rose-300 to-amber-300 bg-clip-text font-mono text-xl font-bold text-transparent">
                    ₹{selectedFare.total}
                  </span>
                  {fareExpanded ? (
                    <ChevronUp className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  )}
                </div>
              </button>

              {fareExpanded && (
                <div className="mt-3 space-y-1.5 border-t border-dashed border-fuchsia-300/20 pt-3 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span>Base + Distance ({distanceKm} km)</span>
                    <span>₹{selectedFare.baseFare + selectedFare.distanceFare}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Regulated Surge Multiplier (Admin Cap)</span>
                    <span className="font-mono text-amber-300">
                      {selectedFare.surgeMultiplier.toFixed(2)}x
                    </span>
                  </div>
                  {selectedFare.discount > 0 && (
                    <div className="flex justify-between text-teal-300">
                      <span>VeloPass Monthly (15% Off)</span>
                      <span>-₹{selectedFare.discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-400">
                    <span>GST (CGST 2.5% + SGST 2.5%)</span>
                    <span>₹{(selectedFare.cgst + selectedFare.sgst).toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="ticket-divider h-3 w-full border-t border-dashed border-fuchsia-300/20" />

            <div className="flex flex-wrap items-center justify-between gap-3 px-4 pb-4 pt-1">
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'UPI', icon: Zap },
                  { id: 'VeloWallet', icon: Wallet },
                  { id: 'Cash', icon: CreditCard },
                ].map((pm) => {
                  const Icon = pm.icon;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                        paymentMethod === pm.id
                          ? 'border-rose-400 bg-rose-500/20 text-amber-200'
                          : 'border-fuchsia-300/15 bg-white/[0.04] text-slate-300'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {pm.id}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={startBooking}
                disabled={
                  bookingStatus === 'matching' ||
                  bookingStatus === 'arriving' ||
                  bookingStatus === 'ongoing'
                }
                className="btn-primary w-full text-sm sm:w-auto"
              >
                {lowNetworkMode ? 'Dispatch via 2G-SMS' : t.confirmBooking}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Mission Control Telemetry & State Stepper */}
        <div className="glass-panel flex flex-col justify-between rounded-3xl p-5 lg:col-span-5">
          <div>
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-white">
                  {bookingStatus === 'matching'
                    ? t.matchingTitle
                    : bookingStatus === 'arriving'
                    ? t.arrivingTitle
                    : bookingStatus === 'ongoing'
                    ? t.ongoingTitle
                    : bookingStatus === 'completed'
                    ? t.completedTitle
                    : bookingStatus === 'cancelled'
                    ? t.cancelledTitle
                    : 'Live 3D Route Telemetry'}
                </h2>
                <p className="font-mono text-[11px] text-slate-400">
                  State: <span className="uppercase text-amber-300">{bookingStatus}</span>
                  {activeBookingId ? ` · ${activeBookingId}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={triggerSos}
                className="inline-flex items-center gap-1 rounded-xl border border-red-500/50 bg-red-500/15 px-3 py-1.5 text-xs font-bold text-red-200 hover:bg-red-500/25"
              >
                <ShieldAlert className="h-4 w-4" />
                {t.sosBtn}
              </button>
            </div>

            {/* Mission Control Stepper */}
            <div className="mb-3 flex items-center justify-between rounded-xl border border-fuchsia-300/15 bg-[#090514]/80 px-3 py-2">
              {STATE_STEPS.map((st, idx) => {
                const reached = bookingStatus !== 'cancelled' && currentStepIdx >= idx;
                const active = bookingStatus === st.key;
                return (
                  <div key={st.key} className="flex flex-1 items-center">
                    <div className="flex flex-col items-center gap-0.5">
                      <span
                        className={`h-2.5 w-2.5 rounded-full transition-all ${
                          active
                            ? 'scale-125 bg-gradient-to-r from-rose-400 to-amber-300 shadow-glow'
                            : reached
                            ? 'bg-teal-400'
                            : 'bg-slate-700'
                        }`}
                      />
                      <span
                        className={`text-[9px] font-bold uppercase ${
                          active ? 'text-amber-300' : reached ? 'text-teal-300' : 'text-slate-500'
                        }`}
                      >
                        {st.label}
                      </span>
                    </div>
                    {idx < STATE_STEPS.length - 1 && (
                      <div
                        className={`mx-1 h-[2px] flex-1 ${
                          currentStepIdx > idx ? 'bg-teal-400/60' : 'bg-white/10'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="h-64 w-full overflow-hidden rounded-2xl border border-fuchsia-300/20 bg-[#07040f] sm:h-72">
              <LiveMap3D
                bookingStatus={bookingStatus}
                tripProgress={tripProgress}
                stops={stops}
                routeDeviated={routeDeviated}
                matchingRadiusKm={matchingRadiusKm}
              />
            </div>
          </div>

          {/* State Machine Controls */}
          <div className="mt-4 space-y-3">
            {bookingStatus === 'idle' && (
              <div className="rounded-2xl border border-fuchsia-300/15 bg-white/[0.03] p-4 text-xs text-slate-300">
                Customize your stops, bid offer, or EV ride on the left, then click{' '}
                <strong className="text-amber-300">{t.confirmBooking}</strong> to start 3D radar matching.
              </div>
            )}

            {bookingStatus === 'matching' && (
              <div className="rounded-2xl border border-rose-400/40 bg-rose-500/10 p-4">
                <div className="flex items-center gap-3">
                  <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-rose-500/20">
                    <span className="animate-pulse-ring absolute inset-0 rounded-full border border-rose-400" />
                    <Clock className="h-4 w-4 text-amber-300" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">
                      Scanning drivers within {matchingRadiusKm.toFixed(1)} km...
                    </div>
                    <div className="text-[11px] text-rose-200">
                      Broadcasting upfront drop ({drop.split(',')[0]}) & ₹{selectedFare.total} payout
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('driver')}
                    className="btn-secondary flex-1 py-1.5 text-[11px]"
                  >
                    Accept in Driver Console
                  </button>
                  <button
                    type="button"
                    onClick={() => setCancelModalOpen(true)}
                    className="rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-1.5 text-[11px] font-semibold text-red-200"
                  >
                    {t.cancelRide}
                  </button>
                </div>
              </div>
            )}

            {bookingStatus === 'arriving' && assignedDriver && (
              <div className="space-y-3 rounded-2xl border border-teal-400/35 bg-teal-500/10 p-4">
                {driverCancelledNotice ? (
                  <div className="space-y-2 rounded-xl border border-red-500/50 bg-red-950/70 p-3">
                    <div className="text-xs font-bold text-red-200">
                      Driver Cancelled! Your route & locked ₹{selectedFare.total} fare are preserved.
                    </div>
                    <button type="button" onClick={autoReassignDriver} className="btn-primary w-full text-xs">
                      <RefreshCw className="h-4 w-4" />
                      {t.autoReassign}
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">{assignedDriver.name}</span>
                          <span className="inline-flex items-center gap-0.5 rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                            <Star className="h-3 w-3 fill-amber-300" /> {assignedDriver.rating}
                          </span>
                        </div>
                        <div className="text-xs text-slate-300">
                          {assignedDriver.vehicleModel} ·{' '}
                          <span className="font-mono font-bold text-amber-300">{assignedDriver.plate}</span>
                        </div>
                        <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-teal-400/15 px-2 py-0.5 text-[10px] font-semibold text-teal-200">
                          <ShieldCheck className="h-3 w-3" /> ₹5L Passenger Insurance Active
                        </div>
                      </div>

                      <div className="rounded-xl border border-rose-400/45 bg-[#090514] px-3 py-2 text-center">
                        <div className="text-[10px] font-semibold uppercase text-slate-400">
                          {t.rideOtpLabel}
                        </div>
                        <div className="font-mono text-lg font-bold tracking-widest text-amber-300">
                          {rideOtp}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setMaskedCallOpen(true)}
                        className="btn-secondary py-1.5 text-[11px]"
                      >
                        <Phone className="h-3.5 w-3.5 text-teal-300" /> {t.maskedCall}
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuickChatOpen(true)}
                        className="btn-secondary py-1.5 text-[11px]"
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-rose-300" /> {t.quickChat}
                      </button>
                      <button
                        type="button"
                        onClick={handleShareTrip}
                        className="btn-secondary py-1.5 text-[11px]"
                      >
                        <Share2 className="h-3.5 w-3.5 text-amber-300" /> {t.shareTrip}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-fuchsia-300/15 bg-[#090514]/70 px-3 py-2 text-[11px]">
                      <span className="text-slate-300">Payment Mode:</span>
                      <div className="flex gap-1">
                        {['UPI', 'VeloWallet', 'Cash'].map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => switchPaymentMethod(m)}
                            className={`rounded-md px-2 py-0.5 font-semibold ${
                              paymentMethod === m
                                ? 'bg-gradient-to-r from-rose-500 to-amber-400 text-slate-950'
                                : 'bg-white/5 text-slate-300'
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => verifyOtpAndStartRide(rideOtp)}
                        className="btn-primary flex-1 py-2 text-xs"
                      >
                        Verify OTP & Start Trip
                      </button>
                      <button
                        type="button"
                        onClick={simulateDriverCancel}
                        className="btn-secondary py-2 text-[11px]"
                      >
                        Sim Driver Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => setCancelModalOpen(true)}
                        className="rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2 text-[11px] font-semibold text-red-200"
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {bookingStatus === 'ongoing' && (
              <div className="space-y-3 rounded-2xl border border-fuchsia-400/40 bg-fuchsia-500/10 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">En Route to {drop.split(',')[0]}</span>
                  <span className="font-mono font-bold text-amber-300">{Math.round(tripProgress)}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#090514]">
                  <div
                    className={`h-full transition-all duration-300 ${
                      routeDeviated
                        ? 'bg-red-500'
                        : 'bg-gradient-to-r from-rose-500 via-fuchsia-500 to-amber-400'
                    }`}
                    style={{ width: `${tripProgress}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-fuchsia-300/15 bg-[#090514]/70 px-3 py-2 text-[11px]">
                  <span className="text-slate-300">Mid-Ride Payment Switch:</span>
                  <div className="flex gap-1">
                    {['UPI', 'VeloWallet', 'Cash'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => switchPaymentMethod(m)}
                        className={`rounded-md px-2 py-0.5 font-semibold ${
                          paymentMethod === m
                            ? 'bg-teal-400 text-slate-950'
                            : 'bg-white/5 text-slate-300'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <button
                    type="button"
                    onClick={toggleRouteDeviation}
                    className={`rounded-xl border px-2 py-2 text-[11px] font-semibold ${
                      routeDeviated
                        ? 'border-red-400 bg-red-500/25 text-red-200'
                        : 'border-amber-400/40 bg-amber-500/10 text-amber-200'
                    }`}
                  >
                    {routeDeviated ? 'Clear Deviation' : 'Sim Deviation'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMaskedCallOpen(true)}
                    className="btn-secondary py-2 text-[11px]"
                  >
                    <Phone className="h-3.5 w-3.5" /> Call
                  </button>
                  <button
                    type="button"
                    onClick={handleShareTrip}
                    className="btn-secondary py-2 text-[11px]"
                  >
                    <Share2 className="h-3.5 w-3.5" /> Share
                  </button>
                  <button
                    type="button"
                    onClick={completeCurrentRide}
                    className="btn-primary py-2 text-[11px]"
                  >
                    Finish Trip
                  </button>
                </div>
              </div>
            )}

            {(bookingStatus === 'completed' || bookingStatus === 'cancelled') && (
              <div className="space-y-3 rounded-2xl border border-fuchsia-300/20 bg-white/[0.04] p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <CheckCircle2
                    className={`h-5 w-5 ${
                      bookingStatus === 'completed' ? 'text-teal-400' : 'text-amber-400'
                    }`}
                  />
                  <span>
                    {bookingStatus === 'completed'
                      ? 'Trip Completed & GST Invoice Ready'
                      : 'Booking Cancelled Safely'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={resetBookingToIdle} className="btn-primary text-xs">
                    Book Another Ride
                  </button>
                  {rideHistory[0] && (
                    <button
                      type="button"
                      onClick={() => setInvoiceRide(rideHistory[0])}
                      className="btn-secondary text-xs"
                    >
                      <FileText className="h-4 w-4 text-amber-300" /> View GST Invoice
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* VeloPass Monthly & Loyalty Rewards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Tilt3DCard
          maxTilt={6}
          className="glass-panel rounded-2xl border border-rose-400/30 bg-gradient-to-r from-rose-500/10 via-fuchsia-500/10 to-amber-500/10 p-5 md:col-span-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                <Sparkles className="h-3.5 w-3.5 text-rose-300" /> VeloPass Monthly · ₹149/mo
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                Automatic 15% Off Every Ride + Zero Cancellation Surge
              </h3>
              <p className="text-xs text-slate-300">
                Status:{' '}
                <strong className={user.veloPassActive ? 'text-teal-300' : 'text-amber-300'}>
                  {user.veloPassActive ? 'ACTIVE (15% Applied)' : 'INACTIVE'}
                </strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setUser((p) => ({ ...p, veloPassActive: !p.veloPassActive }));
                pushNotification(
                  'VeloPass Updated',
                  !user.veloPassActive ? 'VeloPass activated! 15% fare discount applied.' : 'VeloPass paused.',
                  'info'
                );
              }}
              className={user.veloPassActive ? 'btn-secondary text-xs' : 'btn-primary text-xs'}
            >
              {user.veloPassActive ? 'Pause VeloPass' : 'Activate VeloPass (₹149)'}
            </button>
          </div>
        </Tilt3DCard>

        <Tilt3DCard maxTilt={6} className="glass-panel rounded-2xl border border-fuchsia-300/25 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-rose-400" />
              <span className="font-display text-sm font-bold text-white">Green & Referral Rewards</span>
            </div>
            <span className="font-mono text-xs font-bold text-amber-300">₹{user.referralCredits}</span>
          </div>
          <div className="mt-2 text-xs text-slate-300">
            Green Impact: <strong className="text-teal-300">{user.co2SavedKg} kg CO₂ saved</strong>
          </div>
          <button
            type="button"
            onClick={handleCopyReferral}
            className="mt-3 flex w-full items-center justify-between rounded-xl border border-fuchsia-300/20 bg-white/[0.04] px-3 py-2 font-mono text-xs text-amber-200 hover:border-rose-400/50"
          >
            <span>{user.referralCode}</span>
            <Copy className="h-3.5 w-3.5" />
          </button>
        </Tilt3DCard>
      </section>

      {/* Ride History & GST Invoices */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">{t.rideHistory}</h2>
          <span className="text-xs text-slate-400">{rideHistory.length} trips recorded</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rideHistory.map((ride) => (
            <Tilt3DCard
              key={ride.id}
              maxTilt={6}
              className="glass-panel flex flex-col justify-between rounded-2xl p-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-amber-300">{ride.id}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      ride.status === 'completed'
                        ? 'bg-teal-500/20 text-teal-200'
                        : 'bg-amber-500/20 text-amber-200'
                    }`}
                  >
                    {ride.status}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">{ride.date}</div>
                <div className="space-y-1 rounded-xl border border-fuchsia-300/15 bg-white/[0.03] p-2.5 text-xs">
                  <div className="truncate text-slate-200">
                    <span className="text-rose-400">From:</span> {ride.pickup}
                  </div>
                  <div className="truncate text-slate-200">
                    <span className="text-teal-400">To:</span> {ride.drop}
                  </div>
                </div>
                {ride.cancelReason && <p className="text-[11px] text-amber-300">{ride.cancelReason}</p>}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-fuchsia-300/15 pt-3">
                <div>
                  <div className="font-mono text-base font-bold text-white">₹{ride.totalFare}</div>
                  <div className="text-[10px] text-slate-400">
                    {ride.vehicleName} · {ride.paymentMethod}
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setInvoiceRide(ride)}
                    className="btn-secondary px-2.5 py-1.5 text-[11px]"
                  >
                    <FileText className="h-3.5 w-3.5 text-rose-300" /> GST
                  </button>
                  <button
                    type="button"
                    onClick={() => setRatingModalRide(ride)}
                    className="btn-secondary px-2.5 py-1.5 text-[11px]"
                  >
                    <Star className="h-3.5 w-3.5 text-amber-300" />
                    {ride.rating ? `${ride.rating}★` : 'Rate'}
                  </button>
                </div>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </section>
    </div>
  );
}
