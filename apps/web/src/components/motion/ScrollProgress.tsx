import React from 'react';

export const ScrollProgress: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="ps-scroll-progress fixed top-[env(safe-area-inset-top,0px)] inset-x-0 z-50 h-[2px] bg-accent pointer-events-none"
    />
  );
};
