import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { VeloCabProvider, useVeloCab } from './context/VeloCabContext';
import Header from './components/layout/Header';
import RiderDashboard from './components/rider/RiderDashboard';
import DriverConsole from './components/driver/DriverConsole';
import AdminCenter from './components/admin/AdminCenter';
import AllModals from './components/modals/AllModals';

function AppShell() {
  const { role } = useVeloCab();

  return (
    <div className="bg-cyber-grid relative min-h-screen bg-[#07040f] text-slate-100">
      {/* Animated Aurora Ambient Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-aurora absolute -left-28 -top-28 h-[420px] w-[420px] rounded-full bg-rose-500/15 blur-[140px]" />
        <div className="animate-aurora absolute right-[-10%] top-[25%] h-[380px] w-[380px] rounded-full bg-fuchsia-600/15 blur-[145px]" />
        <div className="animate-aurora absolute -bottom-28 left-[30%] h-[360px] w-[360px] rounded-full bg-amber-500/10 blur-[140px]" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 pb-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={role}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
            >
              {role === 'rider' && <RiderDashboard />}
              {role === 'driver' && <DriverConsole />}
              {role === 'admin' && <AdminCenter />}
            </motion.div>
          </AnimatePresence>
        </main>
        <footer className="border-t border-fuchsia-300/10 bg-[#07040f]/90 py-4 text-center text-[11px] text-slate-400">
          <span className="bg-gradient-to-r from-rose-300 via-fuchsia-300 to-amber-300 bg-clip-text font-semibold text-transparent">
            VeloCab 3D Hyper-Aurora
          </span>{' '}
          · MoRTH 2026 &amp; DPDP Compliant Mobility · Zero Pre-Ride Tip Prompts · Masked VoIP &amp; 3D Telemetry
        </footer>
      </div>

      <AllModals />
    </div>
  );
}

export default function App() {
  return (
    <VeloCabProvider>
      <AppShell />
    </VeloCabProvider>
  );
}
