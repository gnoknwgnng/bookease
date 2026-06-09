import React, { useEffect } from 'react';
import { CheckCircle, X, Calendar, Clock, User, Mail, Phone } from 'lucide-react';

export default function SuccessModal({ isOpen, onClose, bookingDetails }) {
  // Auto-close after 8 seconds
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(onClose, 8000);
    return () => clearTimeout(timer);
  }, [isOpen, onClose]);

  // ESC key to close
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') onClose();
    }
    if (isOpen) window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen || !bookingDetails) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 animate-fadeIn"
      style={{ background: 'rgba(15,23,42,0.75)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label="Booking Confirmed"
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden animate-slideUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Success header */}
        <div
          className="px-6 pt-10 pb-6 text-center relative"
          style={{ background: 'linear-gradient(160deg, #ecfdf5, #d1fae5, #f0fdf4)' }}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-all"
            id="success-close-btn"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white shadow-lg mb-4 animate-successPop">
            <CheckCircle className="w-10 h-10 text-emerald-500" />
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Appointment Confirmed! 🎉
          </h2>
          <p className="text-gray-600 text-sm leading-relaxed">
            Your appointment has been booked successfully.
            <br />
            A confirmation email has been sent to{' '}
            <span className="font-semibold text-emerald-700">{bookingDetails.email}</span>
          </p>
        </div>

        {/* Booking details */}
        <div className="p-6 space-y-3">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Booking Summary
          </h3>

          <DetailRow icon={<User className="w-4 h-4 text-blue-500" />} label="Name" value={bookingDetails.name} />
          <DetailRow icon={<Mail className="w-4 h-4 text-blue-500" />} label="Email" value={bookingDetails.email} />
          <DetailRow icon={<Phone className="w-4 h-4 text-blue-500" />} label="Phone" value={bookingDetails.phone} />
          <DetailRow icon={<Calendar className="w-4 h-4 text-blue-500" />} label="Date" value={bookingDetails.date} />
          <DetailRow icon={<Clock className="w-4 h-4 text-blue-500" />} label="Time" value={bookingDetails.timeSlot} />
        </div>

        {/* Action */}
        <div className="px-6 pb-6">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl font-semibold text-white transition-all duration-200"
            style={{
              background: 'linear-gradient(135deg, #10b981, #059669)',
              boxShadow: '0 4px 18px rgba(16,185,129,0.35)',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
            id="success-done-btn"
          >
            Done
          </button>
          <p className="text-center text-xs text-gray-400 mt-3">
            This dialog will close automatically in a few seconds.
          </p>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 py-2.5 px-3 rounded-xl bg-gray-50 border border-gray-100">
      {icon}
      <span className="text-xs font-semibold text-gray-500 w-12 shrink-0">{label}</span>
      <span className="text-sm text-gray-800 font-medium truncate">{value}</span>
    </div>
  );
}
