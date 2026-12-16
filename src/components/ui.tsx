import React, { useEffect, useRef, useState } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export type ButtonVariant = "primary" | "secondary" | "outline" | "danger" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#0c7c7b] text-white hover:bg-[#09595a] dark:bg-teal-600 dark:hover:bg-teal-500 shadow-sm sc-btn-primary",
  secondary:
    "bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white shadow-sm",
  outline:
    "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 sc-surface",
  danger:
    "bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500 shadow-sm",
  ghost:
    "bg-transparent text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 min-h-[38px] text-xs rounded-lg",
  md: "px-4 py-2.5 min-h-[44px] text-sm rounded-xl",
  lg: "px-6 py-3.5 min-h-[52px] text-base rounded-2xl",
};

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  leftIcon,
  className = "",
  children,
  type = "button",
  ...rest
}) => (
  <button
    type={type}
    className={`inline-flex items-center justify-center gap-2 font-bold transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap sc-senior-target ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
    {...rest}
  >
    {leftIcon}
    {children}
  </button>
);

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  muted?: boolean;
  padding?: "sm" | "md" | "lg";
}

export const Card: React.FC<CardProps> = ({
  muted = false,
  padding = "md",
  className = "",
  children,
  ...rest
}) => {
  const pad = padding === "sm" ? "p-4" : padding === "lg" ? "p-6 sm:p-8" : "p-5 sm:p-6";
  return (
    <div
      className={`rounded-2xl border transition-colors ${
        muted
          ? "bg-slate-50/90 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 sc-surface-muted"
          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm sc-surface"
      } ${pad} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  action,
  icon,
}) => (
  <div className="flex flex-wrap items-end justify-between gap-4">
    <div>
      <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f2437] dark:text-slate-50 flex items-center gap-2">
        {icon}
        <span>{title}</span>
      </h2>
      {subtitle && (
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1 sc-text-muted">
          {subtitle}
        </p>
      )}
    </div>
    {action}
  </div>
);

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className = "h-24 w-full" }) => (
  <div
    aria-hidden="true"
    className={`animate-pulse rounded-2xl bg-slate-200/80 dark:bg-slate-800/80 ${className}`}
  />
);

export const DashboardSkeleton: React.FC<{ label?: string }> = ({ label }) => (
  <div className="space-y-6 py-2" role="status" aria-live="polite" aria-label={label || "Loading"}>
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4 sc-surface">
      <div className="flex items-center gap-3">
        <SkeletonBlock className="h-10 w-10 rounded-xl" />
        <SkeletonBlock className="h-8 w-56 rounded-xl" />
      </div>
      <div className="grid sm:grid-cols-3 gap-4 pt-2">
        <SkeletonBlock className="h-24" />
        <SkeletonBlock className="h-24" />
        <SkeletonBlock className="h-24" />
      </div>
    </div>
    <div className="grid md:grid-cols-2 gap-4">
      <SkeletonBlock className="h-44" />
      <SkeletonBlock className="h-44" />
    </div>
  </div>
);

interface ErrorBannerProps {
  message: string;
  retryLabel?: string;
  onRetry?: () => void;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({
  message,
  retryLabel = "Retry",
  onRetry,
}) => (
  <div
    role="alert"
    className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/60 px-4 py-3 text-sm text-rose-900 dark:text-rose-100 flex flex-wrap items-center justify-between gap-3"
  >
    <div className="flex items-center gap-2.5">
      <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
      <span className="font-semibold">{message}</span>
    </div>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer shrink-0"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>{retryLabel}</span>
      </button>
    )}
  </div>
);

export const AnimatedNumber: React.FC<{ value: number; suffix?: string }> = ({
  value,
  suffix = "",
}) => {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const start = prevRef.current;
    const end = value;
    prevRef.current = value;
    if (start === end) {
      setDisplay(end);
      return;
    }
    const reduced =
      typeof document !== "undefined" &&
      (document.documentElement.classList.contains("reduced-motion") ||
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    if (reduced) {
      setDisplay(end);
      return;
    }
    const duration = 520;
    const startTime = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
};
