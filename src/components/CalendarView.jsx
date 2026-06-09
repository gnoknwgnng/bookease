import React, { useRef, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { format, startOfDay } from 'date-fns';
import { getDatesWithBookings } from '../utils/dateUtils';

export default function CalendarView({ bookings, onDateSelect, selectedDate }) {
  const calendarRef = useRef(null);
  const datesWithBookings = getDatesWithBookings(bookings);

  // Build dot events for dates that have bookings
  const dotEvents = Array.from(datesWithBookings).map((dateStr) => ({
    start: dateStr,
    display: 'background',
    backgroundColor: 'rgba(37,99,235,0.07)',
    classNames: ['booking-dot-event'],
  }));

  function handleDateClick(info) {
    const clicked = startOfDay(info.date);
    const today = startOfDay(new Date());
    if (clicked < today) return; // disable past
    onDateSelect(info.dateStr);
  }

  function dayCellDidMount(info) {
    const cellDate = startOfDay(info.date);
    const today = startOfDay(new Date());

    if (cellDate < today) {
      info.el.style.cursor = 'not-allowed';
      info.el.style.opacity = '0.45';
    }

    // Add a small dot indicator for dates with bookings
    const dateStr = format(info.date, 'yyyy-MM-dd');
    if (datesWithBookings.has(dateStr) && cellDate >= today) {
      const dot = document.createElement('div');
      dot.style.cssText = `
        width: 6px; height: 6px; border-radius: 50%;
        background: #2563eb; margin: 0 auto 4px;
        opacity: 0.7;
      `;
      const frame = info.el.querySelector('.fc-daygrid-day-frame');
      if (frame) frame.appendChild(dot);
    }

    // Highlight selected date
    if (selectedDate && dateStr === selectedDate) {
      info.el.style.background = '#dbeafe';
    }
  }

  return (
    <div className="glass-card rounded-3xl p-4 sm:p-6 animate-slideDown border-white/60">
      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: 'prev',
          center: 'title',
          right: 'next',
        }}
        events={dotEvents}
        dateClick={handleDateClick}
        dayCellDidMount={dayCellDidMount}
        height="auto"
        fixedWeekCount={false}
        showNonCurrentDates={false}
        validRange={{ start: format(new Date(), 'yyyy-MM-dd') }}
        dayMaxEvents={0}
        eventDisplay="background"
      />
      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-gray-500 border-t border-gray-100 pt-4">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-blue-600 opacity-70" />
          <span>Has Bookings</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold" style={{ fontSize: '8px' }}>T</span>
          </div>
          <span>Today</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-gray-200" />
          <span>Past (Unavailable)</span>
        </div>
      </div>
    </div>
  );
}
