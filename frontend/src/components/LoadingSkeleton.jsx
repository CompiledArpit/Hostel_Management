import React from 'react';

const LoadingSkeleton = ({ type = 'card', count = 1 }) => {
  const cards = Array(count).fill(0);

  if (type === 'table') {
    return (
      <div className="w-full glass-panel rounded-2xl p-6 border border-glassBorder space-y-4">
        <div className="h-6 w-1/4 rounded-lg skeleton-shimmer bg-slate-800"></div>
        <div className="space-y-3">
          {cards.map((_, i) => (
            <div key={i} className="flex space-x-4">
              <div className="h-8 flex-1 rounded skeleton-shimmer bg-slate-800"></div>
              <div className="h-8 w-24 rounded skeleton-shimmer bg-slate-800"></div>
              <div className="h-8 w-24 rounded skeleton-shimmer bg-slate-800"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'stat') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((_, i) => (
          <div key={i} className="glass-panel rounded-2xl p-6 border border-glassBorder space-y-3">
            <div className="h-4 w-1/2 rounded skeleton-shimmer bg-slate-800"></div>
            <div className="h-8 w-3/4 rounded skeleton-shimmer bg-slate-800"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {cards.map((_, i) => (
        <div key={i} className="glass-panel rounded-2xl p-6 border border-glassBorder space-y-4">
          <div className="h-48 w-full rounded-xl skeleton-shimmer bg-slate-800"></div>
          <div className="h-6 w-3/4 rounded skeleton-shimmer bg-slate-800"></div>
          <div className="h-4 w-1/2 rounded skeleton-shimmer bg-slate-800"></div>
        </div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
