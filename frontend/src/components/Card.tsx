import React from 'react';
import clsx from 'clsx';

interface CardProps {
  title: string;
  value: string;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
}

export function Card({ title, value, subtitle, trend, className }: CardProps) {
  return (
    <div className={clsx('bg-white rounded-lg shadow p-6', className)}>
      <h3 className="text-sm font-medium text-gray-500 mb-2">{title}</h3>
      <div className="flex items-baseline">
        <p className="text-2xl font-semibold text-gray-900">{value}</p>
      </div>
      {subtitle && (
        <p className={clsx(
          'text-sm mt-2',
          trend === 'up' && 'text-green-600',
          trend === 'down' && 'text-red-600',
          trend === 'neutral' && 'text-gray-600'
        )}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
