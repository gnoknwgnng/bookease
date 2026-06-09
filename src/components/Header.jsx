import React from 'react';
import { Calendar, Clock, CheckCircle } from 'lucide-react';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 glass border-b border-white/40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-center py-4 gap-3">
          
          {/* Logo Section */}
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-br from-indigo-500 to-sky-500 p-2 rounded-xl shadow-lg shadow-indigo-200">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-gray-900 leading-none">
                BookEase
              </h1>
              <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-500">
                Appointment Scheduler
              </span>
            </div>
          </div>

          {/* Right side badges */}
          <div className="hidden sm:flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-sm text-gray-500">
              <Clock className="w-4 h-4 text-blue-500" />
              <span>Mon – Sat, 10 AM – 5:30 PM</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm font-medium text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Instant Confirmation</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
