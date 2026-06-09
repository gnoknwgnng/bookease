import React, { useState, useEffect } from 'react';
import { X, User, Mail, Phone, FileText, Calendar, Clock, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { submitBooking } from '../services/api';

const INITIAL_FORM = { name: '', email: '', phone: '', purpose: '' };

export default function BookingModal({ isOpen, onClose, selectedDate, selectedSlot, displayDate, onSuccess }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Reset form whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setForm(INITIAL_FORM);
      setErrors({});
      setSubmitError('');
      setIsSubmitting(false);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') onClose();
    }
    if (isOpen) window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  // Lock body scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  function validate() {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required.';
    if (!form.email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!form.phone.trim()) {
      errs.phone = 'Phone number is required.';
    } else if (!/^\+?[\d\s\-()]{7,15}$/.test(form.phone)) {
      errs.phone = 'Please enter a valid phone number.';
    }
    if (!form.purpose.trim()) errs.purpose = 'Meeting purpose is required.';
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setSubmitError('');
    setIsSubmitting(true);

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      purpose: form.purpose.trim(),
      date: selectedDate,
      timeSlot: selectedSlot,
    };

    try {
      await submitBooking(payload);
      onSuccess({ ...payload });
      onClose();
    } catch (err) {
      console.error('Booking submission error:', err);
      setSubmitError(
        'Something went wrong while booking. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  }

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn"
      style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(6px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label="Book Appointment"
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl animate-slideUp overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header */}
        <div
          className="px-6 py-5 flex items-center justify-between border-b border-gray-100"
          style={{ background: 'linear-gradient(135deg, #eff6ff, #f0f9ff)' }}
        >
          <div>
            <h2 className="text-xl font-bold text-gray-900">Book Appointment</h2>
            <div className="flex items-center gap-3 mt-1">
              <div className="flex items-center gap-1.5 text-sm text-blue-600 font-medium">
                <Calendar className="w-4 h-4" />
                <span>{displayDate}</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-blue-600 font-medium">
                <Clock className="w-4 h-4" />
                <span>{selectedSlot}</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all"
            aria-label="Close modal"
            id="modal-close-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4 overflow-y-auto max-h-[70vh]">
          {submitError && (
            <div
              className="flex items-start gap-3 p-3.5 rounded-xl text-sm"
              style={{ background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca' }}
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Full Name */}
          <FormField
            id="field-name"
            label="Full Name"
            icon={<User className="w-4 h-4" />}
            error={errors.name}
          >
            <input
              id="field-name"
              type="text"
              placeholder="e.g. John Smith"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className={inputClass(errors.name)}
              autoComplete="name"
              autoFocus
            />
          </FormField>

          {/* Email */}
          <FormField
            id="field-email"
            label="Email Address"
            icon={<Mail className="w-4 h-4" />}
            error={errors.email}
          >
            <input
              id="field-email"
              type="email"
              placeholder="e.g. john@example.com"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className={inputClass(errors.email)}
              autoComplete="email"
            />
          </FormField>

          {/* Phone */}
          <FormField
            id="field-phone"
            label="Phone Number"
            icon={<Phone className="w-4 h-4" />}
            error={errors.phone}
          >
            <input
              id="field-phone"
              type="tel"
              placeholder="e.g. 9876543210"
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              className={inputClass(errors.phone)}
              autoComplete="tel"
            />
          </FormField>

          {/* Purpose */}
          <FormField
            id="field-purpose"
            label="Meeting Purpose"
            icon={<FileText className="w-4 h-4" />}
            error={errors.purpose}
          >
            <textarea
              id="field-purpose"
              placeholder="e.g. Project Discussion, Consultation, Follow-up..."
              value={form.purpose}
              onChange={(e) => handleChange('purpose', e.target.value)}
              className={inputClass(errors.purpose) + ' resize-none'}
              rows={3}
            />
          </FormField>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl text-white font-semibold text-base flex items-center justify-center gap-2 transition-all duration-200 mt-2"
            style={{
              background: isSubmitting
                ? '#93c5fd'
                : 'linear-gradient(135deg, #2563eb, #0ea5e9)',
              boxShadow: isSubmitting ? 'none' : '0 4px 18px rgba(37,99,235,0.4)',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              transform: isSubmitting ? 'none' : 'translateY(0)',
            }}
            onMouseEnter={(e) => {
              if (!isSubmitting) e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
            }}
            id="confirm-appointment-btn"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Booking your appointment…</span>
              </>
            ) : (
              <>
                <CheckCircle className="w-5 h-5" />
                <span>Confirm Appointment</span>
              </>
            )}
          </button>

          <p className="text-center text-xs text-gray-400 pb-1">
            A confirmation email will be sent to your inbox after booking.
          </p>
        </form>
      </div>
    </div>
  );
}

function FormField({ id, label, icon, error, children }) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="flex items-center gap-1.5 text-sm font-semibold text-gray-700"
      >
        <span className="text-blue-500">{icon}</span>
        {label}
      </label>
      {children}
      {error && (
        <p className="text-xs text-red-500 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          {error}
        </p>
      )}
    </div>
  );
}

function inputClass(hasError) {
  return [
    'w-full px-4 py-3 rounded-xl text-sm border transition-all duration-200',
    'bg-gray-50 text-gray-800 placeholder-gray-400',
    'focus:bg-white focus:border-blue-400',
    hasError ? 'border-red-300 bg-red-50' : 'border-gray-200',
  ].join(' ');
}
