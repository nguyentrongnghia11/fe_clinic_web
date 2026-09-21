'use client';

import React from 'react';

interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'luxury' | 'glass' | 'outline';
  hover?: boolean;
  className?: string;
  onClick?: () => void;
}

const variantClasses: Record<string, string> = {
  default: 'bg-white rounded-lg shadow-card border border-neutral-100 p-6',
  luxury: 'luxury-card',
  glass: 'glass-card p-6',
  outline: 'bg-white rounded-lg border-2 border-neutral-200 p-6',
};

export function Card({
  children,
  variant = 'default',
  hover = false,
  className = '',
  onClick,
}: CardProps) {
  return (
    <div
      className={`
        ${variantClasses[variant]}
        ${hover ? 'cursor-pointer' : ''}
        ${className}
      `}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`mb-4 ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h3 className={`text-lg font-semibold text-charcoal-800 ${className}`}>
      {children}
    </h3>
  );
}

export function CardDescription({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={`text-sm text-neutral-500 mt-1 ${className}`}>
      {children}
    </p>
  );
}

export function CardContent({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      {children}
    </div>
  );
}

export function CardFooter({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`mt-4 pt-4 border-t border-neutral-100 ${className}`}>
      {children}
    </div>
  );
}

export default Card;
