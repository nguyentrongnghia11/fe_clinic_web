'use client';

import React from 'react';

interface SectionProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export function Section({ children, className = '', id }: SectionProps) {
  return (
    <section id={id} className={className}>
      {children}
    </section>
  );
}

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  accent?: boolean;
  className?: string;
}

export function SectionHeader({
  title,
  subtitle,
  align = 'center',
  accent = true,
  className = '',
}: SectionHeaderProps) {
  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
  };

  return (
    <div className={`mb-12 ${alignClasses[align]} ${className}`}>
      {accent && <span className="section-accent" />}
      <h2 className="section-heading">{title}</h2>
      {subtitle && <p className="section-subheading">{subtitle}</p>}
    </div>
  );
}

interface ContainerProps {
  children: React.ReactNode;
  size?: 'default' | 'lg' | 'full';
  className?: string;
}

export function Container({ children, size = 'default', className = '' }: ContainerProps) {
  const sizeClasses = {
    default: 'container-luxury',
    lg: 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8',
    full: 'w-full',
  };

  return (
    <div className={sizeClasses[size]}>
      {children}
    </div>
  );
}

export default Section;
