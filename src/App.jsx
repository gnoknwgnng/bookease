import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { RefreshCw, Loader2 } from 'lucide-react';

import Header from './components/Header';
import CalendarView from './components/CalendarView';
import TimeSlots from './components/TimeSlots';
import BookingModal from './components/BookingModal';
import SuccessModal from './components/SuccessModal';
import ErrorBanner from './components/ErrorBanner';

import { fetchBookings } from './services/api';
import { formatDateDisplay, getBookedSlotsForDate } from './utils/dateUtils';

export default function App() {
  const [bookings, setBookings] = useState([]);
  const [isFetchingBookings, setIsFetchingBookings] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [selectedDate, setSelectedDate] = useState(null);   // "YYYY-MM-DD"
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isSlotsLoading, setIsSlotsLoading] = useState(false);

  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [lastBookingDetails, setLastBookingDetails] = useState(null);

  const timeSlotsRef = useRef(null);

  // Fetch all bookings on mount
  const loadBookings = useCallback(async () => {
    setIsFetchingBookings(true);
    setFetchError('');
    try {
      const data = await fetchBookings();
      setBookings(data);
    } catch (err) {
      setFetchError(
        'Unable to fetch booking data. Showing all slots as available.'
      );
    } finally {
      setIsFetchingBookings(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  // When user clicks a date on the calendar
  function handleDateSelect(dateStr) {
    if (selectedDate === dateStr) return;
    setSelectedDate(dateStr);
    setSelectedSlot(null);
    setIsSlotsLoading(true);
    
    // Simulate a brief UX delay so the slots panel feels responsive
    setTimeout(() => {
      setIsSlotsLoading(false);
      
      // On mobile/tablet, scroll down to the slots panel
      if (window.innerWidth < 1024) {
        timeSlotsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 300);
  }

  // When user clicks a time slot
  function handleSlotSelect(slot) {
    const booked = getBookedSlotsForDate(bookings, selectedDate);
    if (booked.has(slot)) {
      toast.error(`${slot} is already booked. Please choose another slot.`, {
        duration: 3000,
        icon: '🚫',
      });
      return;
    }
    setSelectedSlot(slot);
    setIsBookingModalOpen(true);
  }

  // After successful booking submission
  function handleBookingSuccess(details) {
    setLastBookingDetails(details);
    setIsSuccessModalOpen(true);
    setSelectedSlot(null);

    // ── Optimistic update ─────────────────────────────────────
    // Immediately mark this slot as booked in local state so the
    // UI reflects the change instantly — no need to wait for GAS GET.
    setBookings(prev => [
      ...prev,
      { date: details.date, timeSlot: details.timeSlot, name: details.name, email: details.email }
    ]);

    // Also refresh from GAS after a short delay to sync any other bookings
    setTimeout(() => loadBookings(), 3000);
  }

  const bookedSlots = selectedDate
    ? getBookedSlotsForDate(bookings, selectedDate)
    : new Set();

  const displayDate = selectedDate ? formatDateDisplay(new Date(selectedDate + 'T00:00:00')) : '';

  return (
    <div className="min-h-screen flex flex-col font-sans transition-all duration-500">
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            borderRadius: '12px',
            fontFamily: 'Inter, sans-serif',
            fontSize: '14px',
            fontWeight: '500',
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: 'white' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: 'white' },
          },
        }}
      />

      <Header />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero text */}
        <div className="text-center mb-10 animate-slideDown">
          <h2 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
            Schedule Your{' '}
            <span
              className="bg-clip-text text-transparent relative"
              style={{ backgroundImage: 'linear-gradient(135deg, #4f46e5, #0ea5e9)' }}
            >
              Appointment
              <svg className="absolute w-full h-3 -bottom-1 left-0 text-blue-200/50" viewBox="0 0 100 20" preserveAspectRatio="none">
                <path d="M0 10 Q 50 20 100 10" fill="none" stroke="currentColor" strokeWidth="4"/>
              </svg>
            </span>
          </h2>
          <p className="text-gray-500 text-lg max-w-xl mx-auto font-medium">
            Pick a date, choose a time, and book your slot — quick and easy.
          </p>
        </div>

        {/* Error banner */}
        {fetchError && (
          <div className="mb-4">
            <ErrorBanner message={fetchError} onRetry={loadBookings} />
          </div>
        )}

        {/* Global loading indicator */}
        {isFetchingBookings && (
          <div className="flex items-center justify-center gap-2 mb-6 text-blue-600 text-sm font-medium">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Checking availability…</span>
          </div>
        )}

        {/* Refresh button */}
        {!isFetchingBookings && (
          <div className="flex justify-end mb-4">
            <button
              onClick={loadBookings}
              className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-blue-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-blue-50"
              id="refresh-bookings-btn"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh Availability
            </button>
          </div>
        )}

        {/* Main two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
          {/* Calendar */}
          <CalendarView
            bookings={bookings}
            onDateSelect={handleDateSelect}
            selectedDate={selectedDate}
          />

          {/* Time Slots panel */}
          <div ref={timeSlotsRef} className="scroll-mt-6">
            <TimeSlots
              selectedDate={selectedDate}
              bookedSlots={bookedSlots}
              selectedSlot={selectedSlot}
              onSlotSelect={handleSlotSelect}
              isLoading={isSlotsLoading || isFetchingBookings}
              displayDate={displayDate}
            />
          </div>
        </div>

        {/* How it works section */}
        <HowItWorks />
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-gray-400 py-6 border-t border-gray-100 bg-white mt-8">
        <p>
          © {new Date().getFullYear()} BookEase · Powered by Google Sheets · All times are in your local timezone.
        </p>
      </footer>

      {/* Booking Modal */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => { setIsBookingModalOpen(false); setSelectedSlot(null); }}
        selectedDate={selectedDate}
        selectedSlot={selectedSlot}
        displayDate={displayDate}
        onSuccess={handleBookingSuccess}
      />

      {/* Success Modal */}
      <SuccessModal
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
        bookingDetails={lastBookingDetails}
      />
    </div>
  );
}

function HowItWorks() {
  const steps = [
    {
      number: '01',
      title: 'Pick a Date',
      desc: 'Click any available date on the calendar to see open time slots.',
      icon: '📅',
    },
    {
      number: '02',
      title: 'Choose a Time',
      desc: 'Select a green available slot. Red slots are already taken.',
      icon: '⏰',
    },
    {
      number: '03',
      title: 'Fill Details',
      desc: 'Enter your name, email, phone, and the purpose of your meeting.',
      icon: '📝',
    },
    {
      number: '04',
      title: 'Get Confirmed',
      desc: 'Receive an instant email confirmation for your appointment.',
      icon: '✅',
    },
  ];

  return (
    <div className="mt-16 animate-slideUp" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
      <h3 className="text-2xl font-bold text-gray-800 text-center mb-8">
        How It Works
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {steps.map((step) => (
          <div
            key={step.number}
            className="glass-card rounded-2xl p-6 text-center transform transition-all duration-300 hover:scale-105 hover:-translate-y-1 group"
          >
            <div className="text-4xl mb-4 transform transition-transform group-hover:scale-110 group-hover:rotate-3">{step.icon}</div>
            <div
              className="inline-block text-xs font-bold px-3 py-1.5 rounded-full mb-3 shadow-sm"
              style={{ background: 'linear-gradient(135deg, #e0e7ff, #eff6ff)', color: '#4338ca' }}
            >
              Step {step.number}
            </div>
            <h4 className="font-bold text-gray-800 mb-2 text-lg">{step.title}</h4>
            <p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
