import React from 'react';

interface WoodenButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'gold' | 'wood' | 'red' | 'emerald';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

/**
 * Chunky pixel-art carved wooden plaque button inspired by the user's button sheet
 * (dark pixel border, warm tan/cream beveled block letters, chestnut wood grain).
 */
export function WoodenButton({
  variant = 'wood',
  size = 'md',
  className = '',
  children,
  ...props
}: WoodenButtonProps) {
  const palette = {
    gold: 'from-[#d99b43] via-[#b8732a] to-[#8a4d17] text-[#fff3d1] border-[#261409]',
    wood: 'from-[#9e633a] via-[#7c4827] to-[#593118] text-[#f5dec0] border-[#21120a]',
    red: 'from-[#b83b3b] via-[#8f2626] to-[#631616] text-[#ffe8e0] border-[#240909]',
    emerald: 'from-[#2e9e63] via-[#1f7848] to-[#135230] text-[#e6fff0] border-[#0a2617]',
  }[variant];

  const sizing = {
    sm: 'px-3 py-1.5 text-[10px] tracking-wider',
    md: 'px-5 py-2.5 text-xs tracking-wider',
    lg: 'px-7 py-3 text-sm tracking-widest',
  }[size];

  return (
    <button
      {...props}
      className={`
        relative font-pixel uppercase whitespace-nowrap shrink-0 cursor-pointer
        bg-gradient-to-b ${palette} ${sizing}
        border-[3px] rounded-[4px]
        shadow-[inset_0_3px_0_rgba(255,255,255,0.28),inset_0_-4px_0_rgba(0,0,0,0.38),0_4px_0_rgba(0,0,0,0.55)]
        hover:brightness-110 active:translate-y-[2px] active:shadow-[inset_0_2px_0_rgba(255,255,255,0.2),inset_0_-2px_0_rgba(0,0,0,0.38),0_2px_0_rgba(0,0,0,0.55)]
        transition-[transform,filter] duration-100
        disabled:opacity-50 disabled:cursor-not-allowed
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300
        ${className}
      `}
      style={{
        textShadow: '0 2px 0 #1f1108, 1px 0 0 #1f1108, -1px 0 0 #1f1108',
      }}
    >
      {/* Subtle carved wood corner notches */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1 top-1 h-1 w-1 bg-black/25"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-1 bottom-1 h-1 w-1 bg-black/30"
      />
      {children}
    </button>
  );
}
