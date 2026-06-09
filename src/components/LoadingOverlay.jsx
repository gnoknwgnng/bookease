import React from 'react';
import { Loader2, RefreshCw } from 'lucide-react';

export default function LoadingOverlay({ message = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-8 text-blue-600">
      <Loader2 className="w-5 h-5 animate-spin" />
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
}
