import React from 'react';
import { Sun, Sunset, Coffee, Clock } from 'lucide-react';
import { MORNING_SLOTS, AFTERNOON_SLOTS } from '../config';

function SlotButton({ slot, isBooked, isSelected, onClick }) {
  if (isBooked) {
    return (
      <button
        disabled
        className="slot-btn w-full py-2.5 px-4 rounded-2xl text-sm font-medium flex items-center justify-between"
        style={{
          background: 'linear-gradient(to right, #fef2f2, #fff1f2)',
          color: '#be123c',
          border: '1px solid #ffe4e6',
          cursor: 'not-allowed',
          opacity: 0.8,
        }}
        aria-label={`${slot} - Booked`}
      >
        <span>{slot}</span>
        <span
          className="text-xs px-2 py-0.5 rounded-full font-semibold"
          style={{ background: '#fee2e2', color: '#ef4444' }}
        >
          Booked
        </span>
      </button>
    );
  }

  return (
    <button
      onClick={() => onClick(slot)}
      className={`slot-btn w-full py-2.5 px-4 rounded-2xl text-sm font-medium flex items-center justify-between group transition-all duration-300 ${isSelected ? 'animate-pulse-ring' : 'hover:scale-[1.02]'}`}
      style={{
        background: isSelected ? 'linear-gradient(135deg, #4f46e5, #3b82f6)' : 'rgba(255, 255, 255, 0.6)',
        color: isSelected ? 'white' : '#334155',
        border: isSelected ? '1px solid #818cf8' : '1px solid rgba(255, 255, 255, 0.8)',
        boxShadow: isSelected ? '0 8px 20px -6px rgba(79, 70, 229, 0.5)' : '0 2px 8px -2px rgba(0,0,0,0.05)',
      }}
      aria-label={`${slot} - Available`}
      id={`slot-${slot.replace(/[:\s]/g, '-')}`}
    >
      <div className="flex items-center gap-2">
        <Clock
          className="w-3.5 h-3.5"
          style={{ color: isSelected ? 'rgba(255,255,255,0.85)' : '#22c55e' }}
        />
        <span>{slot}</span>
      </div>
      <span
        className="text-xs px-2.5 py-0.5 rounded-full font-bold transition-all tracking-wide shadow-sm"
        style={{
          background: isSelected ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.9)',
          color: isSelected ? 'white' : '#4f46e5',
        }}
      >
        {isSelected ? 'Selected' : 'Available'}
      </span>
    </button>
  );
}

function SlotSkeleton() {
  return (
    <div className="w-full h-11 rounded-xl shimmer" />
  );
}

export default function TimeSlots({
  selectedDate,
  bookedSlots,
  selectedSlot,
  onSlotSelect,
  isLoading,
  displayDate,
}) {
  if (!selectedDate) {
    return (
      <div className="glass-card rounded-3xl p-8 flex flex-col items-center justify-center text-center min-h-64 border-white/60">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
          style={{ background: 'linear-gradient(135deg, #eff6ff, #dbeafe)' }}
        >
          <Clock className="w-8 h-8 text-blue-400" />
        </div>
        <p className="text-gray-700 font-semibold text-lg mb-1">Select a Date</p>
        <p className="text-gray-400 text-sm">
          Click any available date on the calendar to see appointment slots.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-3xl overflow-hidden animate-slideUp border-white/60 flex flex-col">
      {/* Header */}
      <div
        className="px-5 py-4 border-b border-gray-100"
        style={{ background: 'linear-gradient(135deg, #eff6ff, #f0f9ff)' }}
      >
        <h2 className="text-base font-bold text-gray-800">Available Slots</h2>
        <p className="text-sm text-blue-600 font-medium mt-0.5">{displayDate}</p>
      </div>

      <div className="p-5 space-y-6 max-h-[560px] overflow-y-auto">
        {/* Morning Session */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: '#fff7ed' }}
            >
              <Sun className="w-4 h-4 text-orange-400" />
            </div>
            <span className="text-sm font-semibold text-gray-700">Morning Session</span>
            <span className="text-xs text-gray-400">10:00 AM – 12:30 PM</span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {isLoading
              ? MORNING_SLOTS.map((_, i) => <SlotSkeleton key={i} />)
              : MORNING_SLOTS.map((slot) => (
                  <SlotButton
                    key={slot}
                    slot={slot}
                    isBooked={bookedSlots.has(slot)}
                    isSelected={selectedSlot === slot}
                    onClick={onSlotSelect}
                  />
                ))}
          </div>
        </div>

        {/* Lunch Break */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: '#fef9c3' }}
            >
              <Coffee className="w-4 h-4 text-yellow-500" />
            </div>
            <span className="text-sm font-semibold text-gray-500">Lunch Break</span>
            <span className="text-xs text-gray-400">01:00 PM – 02:00 PM</span>
          </div>
          <div
            className="w-full py-2.5 px-4 rounded-2xl text-sm font-bold text-center shadow-sm"
            style={{
              background: 'linear-gradient(to right, #fefce8, #fffbeb)',
              color: '#ca8a04',
              border: '1px dashed #fde047',
            }}
          >
            🍽 Lunch Break – Unavailable
          </div>
        </div>

        {/* Afternoon Session */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: '#eff6ff' }}
            >
              <Sunset className="w-4 h-4 text-blue-500" />
            </div>
            <span className="text-sm font-semibold text-gray-700">Afternoon Session</span>
            <span className="text-xs text-gray-400">02:00 PM – 05:30 PM</span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {isLoading
              ? AFTERNOON_SLOTS.map((_, i) => <SlotSkeleton key={i} />)
              : AFTERNOON_SLOTS.map((slot) => (
                  <SlotButton
                    key={slot}
                    slot={slot}
                    isBooked={bookedSlots.has(slot)}
                    isSelected={selectedSlot === slot}
                    onClick={onSlotSelect}
                  />
                ))}
          </div>
        </div>
      </div>
    </div>
  );
}
