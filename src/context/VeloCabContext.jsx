import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_COMPLAINTS,
  INITIAL_DRIVER_REQUESTS,
  INITIAL_DRIVERS,
  INITIAL_RIDE_HISTORY,
  RENTAL_PACKAGES,
  ROUTE_PRESETS,
  VEHICLE_CATEGORIES,
} from '../data/mockData';

const VeloCabContext = createContext(null);

function computeRouteDistance(pickup, drop, stops) {
  const preset = ROUTE_PRESETS.find(
    (p) =>
      p.pickup.toLowerCase() === pickup.trim().toLowerCase() &&
      p.drop.toLowerCase() === drop.trim().toLowerCase()
  );
  const stopExtra = stops.filter((s) => s.trim().length > 0).length * 2.4;
  if (preset) {
    return Number((preset.distanceKm + stopExtra).toFixed(1));
  }
  const seed = (pickup.trim().length * 7 + drop.trim().length * 11) % 24;
  return Number((8.5 + seed + stopExtra).toFixed(1));
}

function generateOtp() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function VeloCabProvider({ children }) {
  // App-wide UI & Accessibility State (FR-30, NFRs)
  const [role, setRole] = useState('rider'); // 'rider' | 'driver' | 'admin'
  const [language, setLanguage] = useState('en'); // 'en' | 'hi' | 'ta'
  const [largeText, setLargeText] = useState(false);
  const [lowNetworkMode, setLowNetworkMode] = useState(false); // Live vs 2G-SMS Mode

  // Auth & User Profile State (FR-01, FR-02, FR-03, FR-28, FR-29)
  const [user, setUser] = useState({
    isAuthenticated: true,
    name: 'Aarav Sharma',
    phone: '+91 98450 21890',
    maskedPhone: '+91 98XX-XX1890',
    emergencyContactName: 'Priya Sharma (Sister)',
    emergencyContactPhone: '+91 98450 77412',
    womenSafetyMode: false,
    lateNightCheckIn: true,
    veloPassActive: true,
    co2SavedKg: 14.8,
    referralCode: 'VELO-AARAV15',
    referralCredits: 120,
  });

  // Modals & Drawers
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [invoiceRide, setInvoiceRide] = useState(null);
  const [ratingModalRide, setRatingModalRide] = useState(null);
  const [maskedCallOpen, setMaskedCallOpen] = useState(false);
  const [quickChatOpen, setQuickChatOpen] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);

  // Notifications & Toasts (FR-13)
  const [notifications, setNotifications] = useState([
    {
      id: 'N-1',
      title: 'VeloPass Active',
      message: 'Your ₹149/mo VeloPass gives 15% off on every ride.',
      time: 'Just now',
      type: 'info',
      read: false,
    },
    {
      id: 'N-2',
      title: 'DPDP Privacy Shield',
      message: 'Your phone number is masked on all driver & call channels.',
      time: '12m ago',
      type: 'success',
      read: true,
    },
  ]);
  const [toasts, setToasts] = useState([]);

  const pushNotification = (title, message, type = 'info') => {
    const id = `N-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setNotifications((prev) => [{ id, title, message, time, type, read: false }, ...prev].slice(0, 25));
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  // Large-text HTML class sync
  useEffect(() => {
    const root = document.documentElement;
    if (largeText) root.classList.add('large-text');
    else root.classList.remove('large-text');
  }, [largeText]);

  // Admin & Regulatory State (FR-04, FR-19, FR-20, FR-21)
  const [adminMaxSurgeCap, setAdminMaxSurgeCap] = useState(1.0); // 1.0x to 2.0x
  const [drivers, setDrivers] = useState(INITIAL_DRIVERS);
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);

  // Booking Configuration (FR-05, FR-06, FR-07, FR-25, FR-26)
  const [pickup, setPickup] = useState(ROUTE_PRESETS[1].pickup);
  const [drop, setDrop] = useState(ROUTE_PRESETS[1].drop);
  const [stops, setStops] = useState([]); // up to 2 stops
  const [tripType, setTripType] = useState('instant'); // 'instant' | 'schedule' | 'rentals'
  const [scheduledDateTime, setScheduledDateTime] = useState('2026-12-07T09:30');
  const [rentalPackageId, setRentalPackageId] = useState('4hr');
  const [selectedVehicleId, setSelectedVehicleId] = useState('ev');
  const [pricingMode, setPricingMode] = useState('fixed'); // 'fixed' | 'bid'
  const [bidAmount, setBidAmount] = useState(210);
  const [paymentMethod, setPaymentMethod] = useState('UPI'); // 'UPI' | 'VeloWallet' | 'Cash'

  // Live Booking State Machine (FR-22)
  const [bookingStatus, setBookingStatus] = useState('idle'); // 'idle' | 'matching' | 'arriving' | 'ongoing' | 'completed' | 'cancelled'
  const [activeBookingId, setActiveBookingId] = useState(null);
  const [matchingRadiusKm, setMatchingRadiusKm] = useState(1.0);
  const [assignedDriver, setAssignedDriver] = useState(null);
  const [rideOtp, setRideOtp] = useState('4829');
  const [tripProgress, setTripProgress] = useState(0); // 0 to 100
  const [routeDeviated, setRouteDeviated] = useState(false);
  const [sosActive, setSosActive] = useState(false);
  const [driverCancelledNotice, setDriverCancelledNotice] = useState(false);
  const [lockedFareSnapshot, setLockedFareSnapshot] = useState(null);
  const [chatMessages, setChatMessages] = useState([
    { id: 'c1', sender: 'driver', text: 'I am on my way to your pickup pin.', time: 'Now' },
  ]);

  // History
  const [rideHistory, setRideHistory] = useState(INITIAL_RIDE_HISTORY);

  // Driver Module State (FR-15, FR-27)
  const [driverOnline, setDriverOnline] = useState(true);
  const [driverSaasPass, setDriverSaasPass] = useState(true); // ₹49/day 0% commission
  const [driverGoHomeFilter, setDriverGoHomeFilter] = useState(false);
  const [driverTodayEarnings, setDriverTodayEarnings] = useState(1480);
  const [driverTripsToday, setDriverTripsToday] = useState(7);
  const [driverRequests, setDriverRequests] = useState(INITIAL_DRIVER_REQUESTS);
  const [driverActiveJob, setDriverActiveJob] = useState(null);

  const matchingTimersRef = useRef([]);

  const clearMatchingTimers = () => {
    matchingTimersRef.current.forEach((t) => clearTimeout(t));
    matchingTimersRef.current = [];
  };

  // Dynamic Fare Engine (FR-06, FR-07, FR-20, FR-25, FR-26, FR-29)
  const distanceKm = useMemo(() => {
    if (tripType === 'rentals') {
      const pkg = RENTAL_PACKAGES.find((p) => p.id === rentalPackageId) || RENTAL_PACKAGES[1];
      return pkg.km;
    }
    return computeRouteDistance(pickup, drop, stops);
  }, [pickup, drop, stops, tripType, rentalPackageId]);

  const computeFareForVehicle = (vehicle) => {
    const surge = Number(adminMaxSurgeCap.toFixed(2));
    const rentalPkg = RENTAL_PACKAGES.find((p) => p.id === rentalPackageId) || RENTAL_PACKAGES[1];

    const baseFare = vehicle.baseFare;
    const distanceFare =
      tripType === 'rentals'
        ? Math.round(vehicle.baseFare * rentalPkg.multiplier + vehicle.perKm * (rentalPkg.km * 0.45))
        : Math.round(distanceKm * vehicle.perKm);

    const subtotal = Math.round((baseFare + distanceFare) * surge);
    const discount = user.veloPassActive ? Math.round(subtotal * 0.15) : 0;
    const preTax = Math.max(25, subtotal - discount);
    const cgst = Number((preTax * 0.025).toFixed(2));
    const sgst = Number((preTax * 0.025).toFixed(2));
    const total = Math.round(preTax + cgst + sgst);

    return {
      baseFare,
      distanceFare,
      surgeMultiplier: surge,
      discount,
      preTax,
      cgst,
      sgst,
      total,
    };
  };

  const selectedVehicle = useMemo(
    () => VEHICLE_CATEGORIES.find((v) => v.id === selectedVehicleId) || VEHICLE_CATEGORIES[2],
    [selectedVehicleId]
  );

  const selectedFare = useMemo(() => {
    const calc = computeFareForVehicle(selectedVehicle);
    if (pricingMode === 'bid') {
      const proposed = Math.max(30, Number(bidAmount) || calc.total);
      const cgst = Number((proposed * 0.025).toFixed(2));
      const sgst = Number((proposed * 0.025).toFixed(2));
      return {
        ...calc,
        total: proposed,
        cgst,
        sgst,
        isBid: true,
      };
    }
    return { ...calc, isBid: false };
  }, [selectedVehicle, distanceKm, adminMaxSurgeCap, user.veloPassActive, tripType, rentalPackageId, pricingMode, bidAmount]);

  // Keep bidAmount synced reasonably when switching vehicle/route
  useEffect(() => {
    const calc = computeFareForVehicle(selectedVehicle);
    setBidAmount(Math.max(30, Math.round(calc.total * 0.92)));
  }, [selectedVehicleId, distanceKm, tripType, rentalPackageId]);

  const pickBestDriver = (excludeDriverId = null) => {
    const compliant = drivers.filter(
      (d) => d.complianceStatus === 'verified' && d.vehicleAgeYears <= 8 && d.id !== excludeDriverId
    );
    const pool = compliant.length > 0 ? compliant : drivers.filter((d) => d.id !== excludeDriverId);
    if (user.womenSafetyMode) {
      const femalePool = pool.filter((d) => d.gender === 'female');
      if (femalePool.length > 0) return femalePool[0];
    }
    const categoryMatch = pool.find((d) => d.categoryIds.includes(selectedVehicleId));
    return categoryMatch || pool[0] || drivers[0];
  };

  const finalizeDriverAssignment = (driverObj, otpCode) => {
    clearMatchingTimers();
    setAssignedDriver(driverObj);
    setRideOtp(otpCode);
    setDriverCancelledNotice(false);
    setBookingStatus('arriving');
    setTripProgress(0);
    setRouteDeviated(false);
    setChatMessages([
      {
        id: `msg-${Date.now()}`,
        sender: 'driver',
        text: `Namaste! I'm ${driverObj.name} in ${driverObj.vehicleModel} (${driverObj.plate}). Share OTP ${otpCode} when I arrive.`,
        time: 'Now',
      },
    ]);
    pushNotification(
      'Driver Assigned!',
      `${driverObj.name} (${driverObj.plate}) is arriving. Ride-Start OTP: ${otpCode}`,
      'success'
    );
  };

  // Start Booking (FR-05, FR-08, FR-09, FR-22)
  const startBooking = () => {
    if (!pickup.trim() || !drop.trim()) {
      pushNotification('Missing Route', 'Please enter both pickup and drop locations.', 'warning');
      return;
    }
    clearMatchingTimers();
    const newId = `VC-2026-${Math.floor(9100 + Math.random() * 899)}`;
    const newOtp = generateOtp();
    const snapshot = { ...selectedFare, vehicleName: selectedVehicle.name, distanceKm };

    setActiveBookingId(newId);
    setRideOtp(newOtp);
    setLockedFareSnapshot(snapshot);
    setBookingStatus('matching');
    setMatchingRadiusKm(1.0);
    setAssignedDriver(null);
    setDriverCancelledNotice(false);
    setRouteDeviated(false);
    setSosActive(false);

    // Sync live booking into Driver Console incoming queue
    const liveReq = {
      id: newId,
      riderName: user.name.split(' ')[0] + ' (Live)',
      pickup,
      drop,
      distanceKm,
      grossFare: snapshot.total,
      mode: pricingMode === 'bid' ? 'Bid-to-Ride' : 'Fixed Fare',
      vehicleType: selectedVehicle.name,
      matchesGoHome: true,
      rideOtp: newOtp,
      isLiveRiderBooking: true,
    };
    setDriverRequests((prev) => [liveReq, ...prev.filter((r) => !r.isLiveRiderBooking)]);

    pushNotification(
      lowNetworkMode ? '2G-SMS Gateway Dispatch' : 'Radar Matching Active',
      lowNetworkMode
        ? `SMS packet sent to nearby drivers within 1.0km for ₹${snapshot.total}.`
        : `Broadcasting upfront ₹${snapshot.total} drop to verified drivers (1.0 km)...`,
      'info'
    );

    const t1 = setTimeout(() => setMatchingRadiusKm(2.5), 1100);
    const t2 = setTimeout(() => setMatchingRadiusKm(5.0), 2100);
    const t3 = setTimeout(() => {
      const matched = pickBestDriver();
      finalizeDriverAssignment(matched, newOtp);
    }, lowNetworkMode ? 3600 : 3100);

    matchingTimersRef.current = [t1, t2, t3];
  };

  // Ride-Start OTP Verification -> Ongoing (FR-23)
  const verifyOtpAndStartRide = (enteredOtp) => {
    if (String(enteredOtp).trim() !== String(rideOtp)) {
      pushNotification('Invalid Ride OTP', `Entered OTP does not match passenger OTP (${rideOtp}).`, 'danger');
      return false;
    }
    setBookingStatus('ongoing');
    setTripProgress(8);
    pushNotification('Ride Started', 'OTP verified! Live 3D telemetry tracking is now active.', 'success');
    return true;
  };

  // Auto-advance trip progress when ongoing
  useEffect(() => {
    if (bookingStatus !== 'ongoing') return;
    const interval = setInterval(() => {
      setTripProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return Math.min(100, prev + 2.5);
      });
    }, 550);
    return () => clearInterval(interval);
  }, [bookingStatus]);

  // Complete ride automatically when tripProgress hits 100
  useEffect(() => {
    if (bookingStatus === 'ongoing' && tripProgress >= 100) {
      completeCurrentRide();
    }
  }, [tripProgress, bookingStatus]);

  const completeCurrentRide = () => {
    if (bookingStatus === 'completed' || bookingStatus === 'idle') return;
    const snap = lockedFareSnapshot || { ...selectedFare, vehicleName: selectedVehicle.name, distanceKm };
    const driver = assignedDriver || drivers[0];
    const completedRecord = {
      id: activeBookingId || `VC-2026-${Math.floor(9100 + Math.random() * 899)}`,
      date: new Date().toLocaleString('en-IN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      pickup,
      stops: stops.filter((s) => s.trim().length > 0),
      drop,
      vehicleName: snap.vehicleName,
      driverName: driver.name,
      plate: driver.plate,
      distanceKm: snap.distanceKm,
      baseFare: snap.baseFare,
      distanceFare: snap.distanceFare,
      discount: snap.discount,
      surgeMultiplier: snap.surgeMultiplier,
      cancellationFee: 0,
      totalFare: snap.total,
      cgst: snap.cgst,
      sgst: snap.sgst,
      paymentMethod,
      status: 'completed',
      rating: null,
    };

    setRideHistory((prev) => [completedRecord, ...prev]);
    setBookingStatus('completed');
    setRouteDeviated(false);
    setSosActive(false);

    // Update Green CO2 saved & Driver Earnings (FR-27, FR-29)
    const co2Gain = selectedVehicle.co2SavedKg || 0.8;
    setUser((prev) => ({ ...prev, co2SavedKg: Number((prev.co2SavedKg + co2Gain).toFixed(1)) }));

    const driverNet = driverSaasPass ? snap.total : Math.round(snap.total * 0.82);
    setDriverTodayEarnings((prev) => prev + driverNet);
    setDriverTripsToday((prev) => prev + 1);
    setDriverActiveJob(null);
    setDriverRequests((prev) => prev.filter((r) => !r.isLiveRiderBooking));

    pushNotification(
      'Trip Completed',
      `Paid ₹${snap.total} via ${paymentMethod}. GST Invoice generated & +${co2Gain}kg CO₂ saved!`,
      'success'
    );
    setRatingModalRide(completedRecord);
  };

  // Cancellation & Fee Waiver (FR-11)
  const cancelCurrentRide = (reasonObj) => {
    clearMatchingTimers();
    const snap = lockedFareSnapshot || { ...selectedFare, vehicleName: selectedVehicle.name, distanceKm };
    const isWaived = bookingStatus === 'matching' || Boolean(reasonObj?.waiver);
    const fee = isWaived ? 0 : Math.min(50, Math.round(snap.total * 0.1));

    const cancelledRecord = {
      id: activeBookingId || `VC-2026-${Math.floor(9100 + Math.random() * 899)}`,
      date: new Date().toLocaleString('en-IN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      pickup,
      stops: stops.filter((s) => s.trim().length > 0),
      drop,
      vehicleName: snap.vehicleName,
      driverName: assignedDriver?.name || 'Matching Cancelled',
      plate: assignedDriver?.plate || '—',
      distanceKm: snap.distanceKm,
      baseFare: snap.baseFare,
      distanceFare: snap.distanceFare,
      discount: 0,
      surgeMultiplier: snap.surgeMultiplier,
      cancellationFee: fee,
      totalFare: fee,
      cgst: 0,
      sgst: 0,
      paymentMethod,
      status: 'cancelled',
      cancelReason: `${reasonObj?.label || 'User cancelled'} (${isWaived ? '₹0 Waiver' : `₹${fee} 10% Capped Fee`})`,
      rating: null,
    };

    setRideHistory((prev) => [cancelledRecord, ...prev]);
    setBookingStatus('cancelled');
    setCancelModalOpen(false);
    setDriverActiveJob(null);
    setDriverRequests((prev) => prev.filter((r) => !r.isLiveRiderBooking));
    pushNotification(
      'Ride Cancelled',
      isWaived ? 'Cancelled with ₹0 fee waiver.' : `Cancelled with 10% capped fee of ₹${fee}.`,
      isWaived ? 'info' : 'warning'
    );
  };

  // Driver Cancelled -> Zero-Step Auto-Reassignment (FR-12)
  const simulateDriverCancel = () => {
    if (bookingStatus !== 'arriving') return;
    setDriverCancelledNotice(true);
    pushNotification(
      'Driver Cancelled Trip',
      'Tap "Auto-Reassign Driver" for instant 1-click rebooking with your exact route.',
      'danger'
    );
  };

  const autoReassignDriver = () => {
    const prevId = assignedDriver?.id;
    setDriverCancelledNotice(false);
    setBookingStatus('matching');
    setMatchingRadiusKm(1.5);
    pushNotification('Zero-Step Reassignment', 'Re-matching nearest compliant driver with locked fare...', 'info');
    const newOtp = generateOtp();
    const t = setTimeout(() => {
      const nextDriver = pickBestDriver(prevId);
      finalizeDriverAssignment(nextDriver, newOtp);
    }, 1500);
    matchingTimersRef.current = [t];
  };

  const resetBookingToIdle = () => {
    clearMatchingTimers();
    setBookingStatus('idle');
    setTripProgress(0);
    setRouteDeviated(false);
    setSosActive(false);
    setDriverCancelledNotice(false);
    setAssignedDriver(null);
  };

  // Mid-Ride Payment Switch (FR-16)
  const switchPaymentMethod = (method) => {
    setPaymentMethod(method);
    pushNotification('Payment Method Updated', `Switched live ride payment to ${method}.`, 'success');
  };

  // Safety Actions (FR-17)
  const triggerSos = () => {
    setSosActive(true);
    setSosModalOpen(true);
    pushNotification(
      'SOS EMERGENCY TRIGGERED',
      `Live GPS & telemetry shared with ${user.emergencyContactName} and VeloCab Safety Desk.`,
      'danger'
    );
  };

  const toggleRouteDeviation = () => {
    setRouteDeviated((prev) => {
      const next = !prev;
      if (next) {
        pushNotification(
          'Route Deviation Alert!',
          'Vehicle strayed >400m from optimal 3D corridor. Safety check activated.',
          'danger'
        );
      } else {
        pushNotification('Back on Route', 'Vehicle returned to verified 3D route corridor.', 'success');
      }
      return next;
    });
  };

  // Rating & Complaint (FR-18, FR-19)
  const submitRating = (rideId, stars, feedback) => {
    setRideHistory((prev) =>
      prev.map((r) => (r.id === rideId ? { ...r, rating: stars, feedback } : r))
    );
    pushNotification('Thank You!', `Submitted ${stars}★ rating for ride ${rideId}.`, 'success');
  };

  const submitComplaint = ({ rideId, category, description }) => {
    const newCmp = {
      id: `CMP-${Math.floor(305 + Math.random() * 600)}`,
      rideId: rideId || activeBookingId || 'VC-2026-GENERAL',
      userName: user.name,
      category,
      description,
      createdAt: new Date().toLocaleString('en-IN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      status: 'open',
      resolutionNote: '',
    };
    setComplaints((prev) => [newCmp, ...prev]);
    pushNotification('Complaint Logged', `Ticket ${newCmp.id} routed to Admin Resolution Queue.`, 'info');
  };

  // Admin Actions (FR-04, FR-19, FR-21)
  const updateDriverCompliance = (driverId, status) => {
    setDrivers((prev) =>
      prev.map((d) => (d.id === driverId ? { ...d, complianceStatus: status } : d))
    );
    pushNotification('Compliance Updated', `Driver ${driverId} marked as ${status.toUpperCase()}.`, 'info');
  };

  const resolveComplaint = (complaintId, note) => {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId ? { ...c, status: 'resolved', resolutionNote: note || 'Resolved by Admin' } : c
      )
    );
    pushNotification('Complaint Resolved', `Ticket ${complaintId} closed by Admin.`, 'success');
  };

  // Driver Console Actions (FR-15, FR-23, FR-27)
  const acceptDriverRequest = (req) => {
    setDriverActiveJob(req);
    setDriverRequests((prev) => prev.filter((r) => r.id !== req.id));
    if (req.isLiveRiderBooking) {
      const driverObj = drivers[0];
      finalizeDriverAssignment(driverObj, req.rideOtp);
    } else {
      pushNotification('Request Accepted', `Accepted ${req.id} (${req.pickup} → ${req.drop}).`, 'success');
    }
  };

  const sendChatMessage = (text, sender = 'rider') => {
    if (!text.trim()) return;
    const msg = {
      id: `m-${Date.now()}`,
      sender,
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages((prev) => [...prev, msg]);
    if (sender === 'rider') {
      setTimeout(() => {
        setChatMessages((prev) => [
          ...prev,
          {
            id: `m-reply-${Date.now()}`,
            sender: 'driver',
            text: 'Copy that! Reaching shortly.',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }, 900);
    }
  };

  return (
    <VeloCabContext.Provider
      value={{
        role,
        setRole,
        language,
        setLanguage,
        largeText,
        setLargeText,
        lowNetworkMode,
        setLowNetworkMode,
        user,
        setUser,
        authModalOpen,
        setAuthModalOpen,
        profileDrawerOpen,
        setProfileDrawerOpen,
        notifDrawerOpen,
        setNotifDrawerOpen,
        cancelModalOpen,
        setCancelModalOpen,
        invoiceRide,
        setInvoiceRide,
        ratingModalRide,
        setRatingModalRide,
        maskedCallOpen,
        setMaskedCallOpen,
        quickChatOpen,
        setQuickChatOpen,
        sosModalOpen,
        setSosModalOpen,
        notifications,
        setNotifications,
        toasts,
        pushNotification,
        adminMaxSurgeCap,
        setAdminMaxSurgeCap,
        drivers,
        updateDriverCompliance,
        complaints,
        resolveComplaint,
        submitComplaint,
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
        setTripProgress,
        routeDeviated,
        toggleRouteDeviation,
        sosActive,
        setSosActive,
        triggerSos,
        driverCancelledNotice,
        simulateDriverCancel,
        autoReassignDriver,
        startBooking,
        verifyOtpAndStartRide,
        completeCurrentRide,
        cancelCurrentRide,
        resetBookingToIdle,
        rideHistory,
        submitRating,
        driverOnline,
        setDriverOnline,
        driverSaasPass,
        setDriverSaasPass,
        driverGoHomeFilter,
        setDriverGoHomeFilter,
        driverTodayEarnings,
        setDriverTodayEarnings,
        driverTripsToday,
        setDriverTripsToday,
        driverRequests,
        driverActiveJob,
        setDriverActiveJob,
        acceptDriverRequest,
        chatMessages,
        sendChatMessage,
      }}
    >
      {children}
    </VeloCabContext.Provider>
  );
}

export function useVeloCab() {
  const ctx = useContext(VeloCabContext);
  if (!ctx) throw new Error('useVeloCab must be used within VeloCabProvider');
  return ctx;
}
