'use client';

import React from 'react';

type BadgeVariant = 'gold' | 'green' | 'red' | 'amber' | 'blue' | 'gray' | 'purple' | 'charcoal';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: React.ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  gold: 'badge-gold',
  green: 'badge-green',
  red: 'badge-red',
  amber: 'badge-amber',
  blue: 'badge-blue',
  gray: 'badge-gray',
  purple: 'badge-purple',
  charcoal: 'badge-charcoal',
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-2xs',
  md: 'px-3 py-1 text-xs',
};

export function Badge({
  children,
  variant = 'gray',
  size = 'md',
  icon,
  className = '',
}: BadgeProps) {
  return (
    <span className={`${variantClasses[variant]} ${sizeClasses[size]} ${className}`}>
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </span>
  );
}

export default Badge;
