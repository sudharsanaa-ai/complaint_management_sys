import React from 'react';
import { cn } from '@/src/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  trend?: string;
  trendType?: 'positive' | 'negative' | 'neutral';
  icon?: React.ReactNode;
  variant?: 'default' | 'primary';
  className?: string;
}

export function StatsCard({ 
  title, 
  value, 
  trend, 
  trendType = 'neutral', 
  icon, 
  variant = 'default',
  className 
}: StatsCardProps) {
  if (variant === 'primary') {
    return (
      <div className={cn(
        "bg-gradient-to-br from-primary to-primary-container p-6 rounded-2xl shadow-xl shadow-primary/10 flex flex-col justify-between text-white min-h-[160px]",
        className
      )}>
        <div className="flex justify-between items-start">
          <div className="p-3 bg-white/20 rounded-xl">
            {icon}
          </div>
          {trend && (
            <span className="text-[10px] font-bold text-white/80 px-2 py-1 bg-white/10 rounded-lg">
              {trend}
            </span>
          )}
        </div>
        <div>
          <h3 className="text-white/70 text-sm font-bold uppercase tracking-wider">{title}</h3>
          <p className="text-3xl font-headline font-black mt-1">{value}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/5 flex flex-col justify-between min-h-[160px] group hover:scale-[1.02] transition-transform",
      className
    )}>
      <div className="flex justify-between items-start mb-4">
        <div className={cn(
          "p-3 rounded-xl",
          trendType === 'positive' ? "bg-primary/10 text-primary" : 
          trendType === 'negative' ? "bg-error/10 text-error" : 
          "bg-surface-container-highest text-on-surface-variant"
        )}>
          {icon}
        </div>
        {trend && (
          <span className={cn(
            "text-[10px] font-bold px-2 py-1 rounded-lg",
            trendType === 'positive' && "text-primary bg-primary/5",
            trendType === 'negative' && "text-error bg-error/5",
            trendType === 'neutral' && "text-on-surface-variant bg-surface-container"
          )}>
            {trend}
          </span>
        )}
      </div>
      <div>
        <h3 className="text-on-surface-variant text-sm font-bold uppercase tracking-wider">{title}</h3>
        <p className="text-3xl font-headline font-black mt-1">{value}</p>
      </div>
    </div>
  );
}
