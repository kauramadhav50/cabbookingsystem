import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  FileText,
  Lock,
  MessageSquare,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Printer,
  Send,
  ShieldAlert,
  Star,
  User,
  Volume2,
  X,
} from 'lucide-react';
import { useVeloCab } from '../../context/VeloCabContext';
import { CANCELLATION_REASONS, QUICK_CHAT_PRESETS } from '../../data/mockData';

export default function AllModals() {
  return (
    <>
      <ToastStack />
      <AuthModal />
      <ProfileDrawer />
      <NotificationsDrawer />
      <CancelRideModal />
      <GstInvoiceModal />
      <RatingAndComplaintModal />
      <MaskedCallModal />
      <QuickChatDrawer />
      <SosEmergencyModal />
    </>
  );
}

function ToastStack() {
  const { toasts } = useVeloCab();
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className={`pointer-events-auto rounded-xl border p-3 shadow-2xl backdrop-blur-xl ${
              toast.type === 'danger'
                ? 'border-red-500/50 bg-red-950/90 text-red-100'
                : toast.type === 'warning'
                ? 'border-amber-400/50 bg-amber-950/90 text-amber-100'
                : toast.type === 'success'
                ? 'border-teal-400/50 bg-teal-950/90 text-teal-100'
                : 'border-fuchsia-400/40 bg-[#120b24]/95 text-slate-100'
            }`}
          >
            <div className="text-xs font-bold">{toast.title}</div>
            <div className="mt-0.5 text-[11px] opacity-90">{toast.message}</div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function AuthModal() {
  const { authModalOpen, setAuthModalOpen, user, setUser, pushNotification } = useVeloCab();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState(user.name || '');
  const [phone, setPhone] = useState('9845021890');
  const [sosName, setSosName] = useState(user.emergencyContactName || '');
  const [sosPhone, setSosPhone] = useState(user.emergencyContactPhone || '');
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');

  if (!authModalOpen) return null;

  const handleSendOtp = (e) => {
    e.preventDefault();
    setOtpSent(true);
    setOtpInput('4209');
    pushNotification('SMS OTP Sent', 'Your 4-digit passwordless login OTP is 4209.', 'info');
  };

  const handleVerify = (e) => {
    e.preventDefault();
    if (otpInput.trim().length !== 4) return;
    const masked = `+91 ${phone.slice(0, 2)}XX-XX${phone.slice(-4)}`;
    setUser((prev) => ({
      ...prev,
      isAuthenticated: true,
      name: mode === 'register' && name.trim() ? name.trim() : prev.name,
      phone: `+91 ${phone}`,
      maskedPhone: masked,
      emergencyContactName: mode === 'register' && sosName.trim() ? sosName.trim() : prev.emergencyContactName,
      emergencyContactPhone: mode === 'register' && sosPhone.trim() ? sosPhone.trim() : prev.emergencyContactPhone,
    }));
    setAuthModalOpen(false);
    setOtpSent(false);
    pushNotification('Authenticated', 'Signed in securely with passwordless SMS OTP.', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-md rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-white">
            {mode === 'login' ? 'Passwordless Mobile OTP Login' : 'Create VeloCab Account'}
          </h3>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex rounded-xl bg-white/[0.05] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setOtpSent(false);
            }}
            className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${
              mode === 'login'
                ? 'bg-gradient-to-r from-rose-500 to-amber-400 text-slate-950'
                : 'text-slate-300'
            }`}
          >
            Sign In (OTP)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setOtpSent(false);
            }}
            className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${
              mode === 'register'
                ? 'bg-gradient-to-r from-rose-500 to-amber-400 text-slate-950'
                : 'text-slate-300'
            }`}
          >
            New Registration
          </button>
        </div>

        <form onSubmit={otpSent ? handleVerify : handleSendOtp} className="mt-4 space-y-3">
          {mode === 'register' && (
            <div>
              <label className="text-xs font-medium text-slate-300">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="mt-1 w-full rounded-xl border border-fuchsia-300/20 bg-[#090514] px-3 py-2 text-sm text-white focus:border-rose-400 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-slate-300">Mobile Number (+91)</label>
            <input
              type="tel"
              required
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
              placeholder="10-digit mobile number"
              className="mt-1 w-full rounded-xl border border-fuchsia-300/20 bg-[#090514] px-3 py-2 text-sm text-white focus:border-rose-400 focus:outline-none"
            />
          </div>

          {mode === 'register' && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-slate-300">Emergency SOS Name</label>
                <input
                  type="text"
                  required
                  value={sosName}
                  onChange={(e) => setSosName(e.target.value)}
                  placeholder="Contact Name"
                  className="mt-1 w-full rounded-xl border border-fuchsia-300/20 bg-[#090514] px-3 py-2 text-xs text-white focus:border-rose-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300">SOS Phone</label>
                <input
                  type="tel"
                  required
                  value={sosPhone}
                  onChange={(e) => setSosPhone(e.target.value)}
                  placeholder="+91 98..."
                  className="mt-1 w-full rounded-xl border border-fuchsia-300/20 bg-[#090514] px-3 py-2 text-xs text-white focus:border-rose-400 focus:outline-none"
                />
              </div>
            </div>
          )}

          {otpSent && (
            <div>
              <label className="text-xs font-medium text-teal-300">
                Enter 4-Digit SMS OTP (Demo OTP: 4209)
              </label>
              <input
                type="text"
                maxLength={4}
                required
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                className="mt-1 w-full rounded-xl border border-teal-400/50 bg-[#090514] px-3 py-2 text-center font-mono text-lg tracking-[0.5em] text-teal-300 focus:outline-none"
              />
            </div>
          )}

          <div className="rounded-xl border border-fuchsia-300/20 bg-fuchsia-500/10 p-2.5 text-[11px] text-slate-200">
            <Lock className="mr-1 inline h-3.5 w-3.5 text-rose-300" />
            <strong>DPDP Privacy Shield:</strong> Your phone number is always masked via proxy (
            <span className="font-mono text-amber-300">+91 80XX-XX4910</span>) and never exposed to drivers.
          </div>

          <button type="submit" className="btn-primary w-full">
            {otpSent ? 'Verify OTP & Continue' : 'Send 4-Digit SMS OTP'}
          </button>
        </form>
      </div>
    </div>
  );
}

function ProfileDrawer() {
  const {
    profileDrawerOpen,
    setProfileDrawerOpen,
    user,
    setUser,
    setAuthModalOpen,
    pushNotification,
  } = useVeloCab();

  const [form, setForm] = useState(user);
  useEffect(() => setForm(user), [user, profileDrawerOpen]);

  if (!profileDrawerOpen) return null;

  const saveProfile = (e) => {
    e.preventDefault();
    setUser(form);
    setProfileDrawerOpen(false);
    pushNotification('Profile Saved', 'Safety preferences and emergency contact updated.', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm">
      <div className="glass-panel h-full w-full max-w-md overflow-y-auto p-6">
        <div className="flex items-center justify-between border-b border-fuchsia-300/15 pb-4">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-rose-400" />
            <h3 className="font-display text-lg font-bold text-white">Profile &amp; Safety Preferences</h3>
          </div>
          <button
            type="button"
            onClick={() => setProfileDrawerOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={saveProfile} className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-300">Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-xl border border-fuchsia-300/20 bg-[#090514] px-3 py-2 text-sm text-white focus:border-rose-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300">Phone Number (Masked to Drivers)</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="mt-1 w-full rounded-xl border border-fuchsia-300/20 bg-[#090514] px-3 py-2 text-sm text-white focus:border-rose-400 focus:outline-none"
            />
          </div>

          <div className="space-y-2 rounded-xl border border-fuchsia-300/15 bg-white/[0.03] p-3">
            <div className="text-xs font-bold text-amber-300">Emergency SOS Contact (FR-01 / FR-03)</div>
            <input
              type="text"
              value={form.emergencyContactName}
              onChange={(e) => setForm({ ...form, emergencyContactName: e.target.value })}
              placeholder="Contact Name"
              className="w-full rounded-lg border border-fuchsia-300/15 bg-[#090514] px-3 py-1.5 text-xs text-white"
            />
            <input
              type="text"
              value={form.emergencyContactPhone}
              onChange={(e) => setForm({ ...form, emergencyContactPhone: e.target.value })}
              placeholder="Emergency Phone"
              className="w-full rounded-lg border border-fuchsia-300/15 bg-[#090514] px-3 py-1.5 text-xs text-white"
            />
          </div>

          <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3">
            <div>
              <div className="text-xs font-bold text-rose-200">Women-Safety Priority Mode (FR-28)</div>
              <div className="mt-0.5 text-[11px] text-slate-300">
                Prioritizes verified female driver partners &amp; enables late-night route check-ins.
              </div>
            </div>
            <input
              type="checkbox"
              checked={form.womenSafetyMode}
              onChange={(e) => setForm({ ...form, womenSafetyMode: e.target.checked })}
              className="mt-1 h-4 w-4 accent-rose-500"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-teal-400/30 bg-teal-500/10 p-3">
            <div>
              <div className="text-xs font-bold text-teal-200">VeloPass Monthly (₹149/mo)</div>
              <div className="mt-0.5 text-[11px] text-slate-300">
                Automatic 15% fare discount on all rides + priority radar matching.
              </div>
            </div>
            <input
              type="checkbox"
              checked={form.veloPassActive}
              onChange={(e) => setForm({ ...form, veloPassActive: e.target.checked })}
              className="mt-1 h-4 w-4 accent-teal-400"
            />
          </label>

          <div className="flex gap-2 pt-2">
            <button type="submit" className="btn-primary flex-1 text-sm">
              Save Changes
            </button>
            <button
              type="button"
              onClick={() => {
                setProfileDrawerOpen(false);
                setUser((p) => ({ ...p, isAuthenticated: false }));
                setAuthModalOpen(true);
              }}
              className="btn-secondary text-xs"
            >
              Switch / OTP Login
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function NotificationsDrawer() {
  const { notifDrawerOpen, setNotifDrawerOpen, notifications, setNotifications } = useVeloCab();
  if (!notifDrawerOpen) return null;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm">
      <div className="glass-panel h-full w-full max-w-md overflow-y-auto p-5">
        <div className="flex items-center justify-between border-b border-fuchsia-300/15 pb-3">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-amber-300" />
            <h3 className="font-display text-base font-bold text-white">Live Notification Center</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={markAllRead}
              className="text-xs font-semibold text-rose-300 hover:underline"
            >
              Mark all read
            </button>
            <button
              type="button"
              onClick={() => setNotifDrawerOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-xl border p-3 ${
                n.read
                  ? 'border-fuchsia-300/15 bg-white/[0.03]'
                  : 'border-rose-400/40 bg-rose-500/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">{n.title}</span>
                <span className="text-[10px] text-slate-400">{n.time}</span>
              </div>
              <p className="mt-1 text-xs text-slate-300">{n.message}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CancelRideModal() {
  const { cancelModalOpen, setCancelModalOpen, cancelCurrentRide, selectedFare, bookingStatus } =
    useVeloCab();
  const [selectedId, setSelectedId] = useState(CANCELLATION_REASONS[0].id);

  if (!cancelModalOpen) return null;

  const chosen = CANCELLATION_REASONS.find((r) => r.id === selectedId) || CANCELLATION_REASONS[0];
  const waived = bookingStatus === 'matching' || chosen.waiver;
  const fee = waived ? 0 : Math.min(50, Math.round((selectedFare?.total || 200) * 0.1));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-md rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-white">Cancel Ride (MoRTH Regulated)</h3>
          <button
            type="button"
            onClick={() => setCancelModalOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Select a reason. Driver-fault or matching cancellations automatically waive fees (₹0).
        </p>

        <div className="mt-4 space-y-2">
          {CANCELLATION_REASONS.map((r) => (
            <label
              key={r.id}
              className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 text-xs transition ${
                selectedId === r.id
                  ? 'border-rose-400 bg-rose-500/15 text-white'
                  : 'border-fuchsia-300/15 bg-white/[0.03] text-slate-300'
              }`}
            >
              <span className="flex items-center gap-2">
                <input
                  type="radio"
                  name="cancel-reason"
                  checked={selectedId === r.id}
                  onChange={() => setSelectedId(r.id)}
                  className="accent-rose-500"
                />
                {r.label}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  r.waiver || bookingStatus === 'matching'
                    ? 'bg-teal-500/20 text-teal-200'
                    : 'bg-amber-500/20 text-amber-200'
                }`}
              >
                {r.waiver || bookingStatus === 'matching' ? '₹0 Waiver' : '10% Capped'}
              </span>
            </label>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-fuchsia-300/15 bg-[#090514]/85 p-3 text-xs">
          <span className="text-slate-300">Applicable Cancellation Fee</span>
          <span className={`font-mono text-base font-bold ${fee === 0 ? 'text-teal-300' : 'text-amber-300'}`}>
            ₹{fee}
          </span>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setCancelModalOpen(false)}
            className="btn-secondary flex-1 text-xs"
          >
            Keep Ride
          </button>
          <button
            type="button"
            onClick={() => cancelCurrentRide(chosen)}
            className="flex-1 rounded-xl bg-red-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-red-600"
          >
            Confirm Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function GstInvoiceModal() {
  const { invoiceRide, setInvoiceRide } = useVeloCab();
  if (!invoiceRide) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-md rounded-2xl p-6">
        <div className="flex items-center justify-between border-b border-fuchsia-300/15 pb-3">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-amber-300" />
            <div>
              <h3 className="font-display text-base font-bold text-white">GST Tax Invoice</h3>
              <p className="font-mono text-[11px] text-slate-400">{invoiceRide.id}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setInvoiceRide(null)}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-2 text-xs">
          <div className="flex justify-between text-slate-300">
            <span>Date &amp; Time</span>
            <span className="font-medium text-white">{invoiceRide.date}</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Category / Driver</span>
            <span className="font-medium text-white">
              {invoiceRide.vehicleName} · {invoiceRide.driverName}
            </span>
          </div>
          <div className="rounded-xl border border-fuchsia-300/15 bg-white/[0.03] p-2.5 text-[11px] text-slate-300">
            <div>
              <strong className="text-rose-300">Pickup:</strong> {invoiceRide.pickup}
            </div>
            {invoiceRide.stops?.length > 0 && (
              <div>
                <strong className="text-amber-300">Stops:</strong> {invoiceRide.stops.join(' → ')}
              </div>
            )}
            <div>
              <strong className="text-teal-300">Drop:</strong> {invoiceRide.drop}
            </div>
          </div>

          <div className="space-y-1.5 border-t border-fuchsia-300/15 pt-2">
            <div className="flex justify-between text-slate-300">
              <span>Base Fare</span>
              <span>₹{invoiceRide.baseFare}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Distance Charge ({invoiceRide.distanceKm} km)</span>
              <span>₹{invoiceRide.distanceFare}</span>
            </div>
            {invoiceRide.discount > 0 && (
              <div className="flex justify-between text-teal-300">
                <span>VeloPass 15% Discount</span>
                <span>-₹{invoiceRide.discount}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-400">
              <span>CGST (2.5%)</span>
              <span>₹{invoiceRide.cgst}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>SGST (2.5%)</span>
              <span>₹{invoiceRide.sgst}</span>
            </div>
            <div className="flex justify-between border-t border-fuchsia-300/15 pt-2 text-sm font-bold text-white">
              <span>Total Paid ({invoiceRide.paymentMethod})</span>
              <span className="text-amber-300">₹{invoiceRide.totalFare}</span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-secondary flex-1 text-xs"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
          <button
            type="button"
            onClick={() => setInvoiceRide(null)}
            className="btn-primary flex-1 text-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

function RatingAndComplaintModal() {
  const { ratingModalRide, setRatingModalRide, submitRating, submitComplaint } = useVeloCab();
  const [tab, setTab] = useState('rate');
  const [stars, setStars] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [category, setCategory] = useState('Driver Behavior / Safety');
  const [desc, setDesc] = useState('');

  if (!ratingModalRide) return null;

  const handleRate = (e) => {
    e.preventDefault();
    submitRating(ratingModalRide.id, stars, feedback);
    setRatingModalRide(null);
    setFeedback('');
  };

  const handleComplaint = (e) => {
    e.preventDefault();
    if (!desc.trim()) return;
    submitComplaint({ rideId: ratingModalRide.id, category, description: desc });
    setRatingModalRide(null);
    setDesc('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-md rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-white">Trip {ratingModalRide.id}</h3>
          <button
            type="button"
            onClick={() => setRatingModalRide(null)}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 flex rounded-xl bg-white/[0.05] p-1">
          <button
            type="button"
            onClick={() => setTab('rate')}
            className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${
              tab === 'rate'
                ? 'bg-gradient-to-r from-rose-500 to-amber-400 text-slate-950'
                : 'text-slate-300'
            }`}
          >
            Rate &amp; Feedback
          </button>
          <button
            type="button"
            onClick={() => setTab('complaint')}
            className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${
              tab === 'complaint' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
            }`}
          >
            Report Issue / Complaint
          </button>
        </div>

        {tab === 'rate' ? (
          <form onSubmit={handleRate} className="mt-4 space-y-4">
            <div className="text-center">
              <p className="text-xs text-slate-300">
                How was your ride with <strong className="text-white">{ratingModalRide.driverName}</strong>?
              </p>
              <div className="mt-3 flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setStars(n)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-8 w-8 ${
                        n <= stars ? 'fill-amber-400 text-amber-400' : 'text-slate-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['Clean EV Cabin', 'Smooth Driving', 'Followed Route', 'Polite'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setFeedback((f) => (f ? `${f}, ${tag}` : tag))}
                  className="rounded-full border border-fuchsia-300/20 bg-white/[0.05] px-2.5 py-1 text-[11px] text-slate-200 hover:border-rose-400/50"
                >
                  + {tag}
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Optional compliment or note..."
              className="w-full rounded-xl border border-fuchsia-300/20 bg-[#090514] p-3 text-xs text-white focus:border-rose-400 focus:outline-none"
            />
            <button type="submit" className="btn-primary w-full text-sm">
              Submit {stars}★ Rating
            </button>
          </form>
        ) : (
          <form onSubmit={handleComplaint} className="mt-4 space-y-3">
            <div>
              <label className="text-xs font-medium text-slate-300">Issue Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-fuchsia-300/20 bg-[#090514] px-3 py-2 text-xs text-white"
              >
                <option>Driver Behavior / Safety</option>
                <option>Route Deviation Inquiry</option>
                <option>Fare / Billing Discrepancy</option>
                <option>AC / Vehicle Hygiene</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-300">Details (Routed to Admin Queue)</label>
              <textarea
                rows={3}
                required
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Describe what happened..."
                className="mt-1 w-full rounded-xl border border-fuchsia-300/20 bg-[#090514] p-3 text-xs text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              Submit to Admin Complaint Queue
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function MaskedCallModal() {
  const { maskedCallOpen, setMaskedCallOpen, assignedDriver } = useVeloCab();
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    if (!maskedCallOpen) {
      setSeconds(0);
      return undefined;
    }
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [maskedCallOpen]);

  if (!maskedCallOpen) return null;

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-xs rounded-2xl p-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-teal-400/50 bg-teal-500/15 text-teal-300 shadow-glow-emerald">
          <Phone className="h-7 w-7 animate-pulse" />
        </div>
        <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-bold text-rose-200">
          <Lock className="h-3 w-3" /> Encrypted VoIP Proxy
        </div>
        <h3 className="mt-2 font-display text-lg font-bold text-white">
          {assignedDriver?.name || 'Driver Partner'}
        </h3>
        <p className="font-mono text-xs text-slate-400">
          {assignedDriver?.maskedPhone || '+91 80XX-XX4910'}
        </p>
        <p className="mt-2 font-mono text-sm font-bold text-teal-300">
          Connected · {mins}:{secs}
        </p>

        <div className="mt-5 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className={`rounded-full p-3 ${
              muted ? 'bg-amber-500/20 text-amber-300' : 'bg-white/10 text-white'
            }`}
          >
            {muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={() => setMaskedCallOpen(false)}
            className="rounded-full bg-red-500 p-3.5 text-white shadow-glow-danger hover:bg-red-600"
          >
            <PhoneOff className="h-5 w-5" />
          </button>
          <button type="button" className="rounded-full bg-white/10 p-3 text-white" title="Speaker">
            <Volume2 className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function QuickChatDrawer() {
  const { quickChatOpen, setQuickChatOpen, chatMessages, sendChatMessage, assignedDriver } =
    useVeloCab();
  const [text, setText] = useState('');

  if (!quickChatOpen) return null;

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendChatMessage(text, 'rider');
    setText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm">
      <div className="glass-panel flex h-full w-full max-w-md flex-col p-5">
        <div className="flex items-center justify-between border-b border-fuchsia-300/15 pb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-rose-400" />
            <div>
              <h3 className="font-display text-sm font-bold text-white">
                In-App Encrypted Chat · {assignedDriver?.name || 'Driver'}
              </h3>
              <p className="text-[11px] text-teal-300">Personal numbers hidden (DPDP Safe)</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setQuickChatOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="my-4 flex-1 space-y-2.5 overflow-y-auto pr-1">
          {chatMessages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.sender === 'rider' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs ${
                  m.sender === 'rider'
                    ? 'bg-gradient-to-r from-rose-500 to-amber-400 font-semibold text-slate-950'
                    : 'border border-fuchsia-300/15 bg-white/[0.06] text-slate-100'
                }`}
              >
                <div>{m.text}</div>
                <div className="mt-1 text-[9px] opacity-65">{m.time}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="mb-2 flex flex-wrap gap-1.5">
          {QUICK_CHAT_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => sendChatMessage(preset, 'rider')}
              className="rounded-full border border-rose-400/30 bg-rose-500/10 px-2.5 py-1 text-[11px] text-amber-200 hover:bg-rose-500/20"
            >
              {preset}
            </button>
          ))}
        </div>

        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type masked message..."
            className="flex-1 rounded-xl border border-fuchsia-300/20 bg-[#090514] px-3 py-2 text-xs text-white focus:border-rose-400 focus:outline-none"
          />
          <button type="submit" className="btn-primary px-3 py-2">
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

function SosEmergencyModal() {
  const { sosModalOpen, setSosModalOpen, setSosActive, user, assignedDriver, activeBookingId } =
    useVeloCab();
  if (!sosModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-red-950/75 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-2xl border-2 border-red-500 bg-[#18060d] p-6 shadow-glow-danger">
        <div className="flex items-center gap-3 text-red-400">
          <ShieldAlert className="h-8 w-8 animate-pulse" />
          <div>
            <h3 className="font-display text-lg font-bold text-white">SOS Emergency Alert Active</h3>
            <p className="text-xs text-red-300">Priority 112 &amp; VeloCab Safety Command Notified</p>
          </div>
        </div>

        <div className="mt-4 space-y-2 rounded-xl border border-red-500/30 bg-red-950/40 p-3 text-xs text-slate-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-teal-400" />
            <span>
              Live GPS Telemetry streamed to <strong>{user.emergencyContactName}</strong> (
              {user.emergencyContactPhone})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-teal-400" />
            <span>
              Trip ID <strong>{activeBookingId || 'VC-LIVE'}</strong> · Vehicle{' '}
              <strong>{assignedDriver?.plate || 'KA-03-EV-4921'}</strong> locked
            </span>
          </div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <span>24x7 Rapid Response Audio Recording Armed</span>
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={() => {
              setSosActive(false);
              setSosModalOpen(false);
            }}
            className="btn-secondary flex-1 text-xs"
          >
            Stand Down (False Alarm)
          </button>
          <button
            type="button"
            onClick={() => setSosModalOpen(false)}
            className="flex-1 rounded-xl bg-red-500 px-4 py-2.5 text-xs font-bold text-white"
          >
            Keep SOS Armed
          </button>
        </div>
      </div>
    </div>
  );
}
