'use client';

import React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;
export const SheetPortal = DialogPrimitive.Portal;

export function SheetContent({
  className,
  children,
  side = 'bottom',
  ...props
}: DialogPrimitive.DialogContentProps & { side?: 'bottom' | 'center' }) {
  return (
    <SheetPortal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      <DialogPrimitive.Content
        className={twMerge(
          clsx(
            'fixed z-50 bg-white dark:bg-[#0B0F17] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100 p-6 shadow-2xl transition ease-in-out duration-300',
            side === 'bottom' &&
              'inset-x-0 bottom-0 max-h-[92vh] overflow-y-auto rounded-t-2xl border-b-0 sm:max-w-2xl sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:border',
            side === 'center' &&
              'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[95vw] max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border',
            className
          )
        )}
        {...props}
      >
        {/* Mobile Drag Indicator Bar */}
        {side === 'bottom' && (
          <div className="w-12 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />
        )}
        {children}
        <DialogPrimitive.Close className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors focus:outline-none">
          <X className="h-5 w-5" />
          <span className="sr-only">Close</span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </SheetPortal>
  );
}

export function SheetHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={twMerge(clsx('flex flex-col space-y-1.5 text-left mb-5', className))}
      {...props}
    />
  );
}

export function SheetTitle({
  className,
  ...props
}: DialogPrimitive.DialogTitleProps) {
  return (
    <DialogPrimitive.Title
      className={twMerge(
        clsx('text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white', className))
      }
      {...props}
    />
  );
}

export function SheetDescription({
  className,
  ...props
}: DialogPrimitive.DialogDescriptionProps) {
  return (
    <DialogPrimitive.Description
      className={twMerge(clsx('text-xs sm:text-sm text-slate-500 dark:text-slate-400', className))}
      {...props}
    />
  );
}
