'use client';

import React, { useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/queryClient';
import { ThemeProvider } from '@/lib/theme';
import { I18nProvider } from '@/lib/i18n';
import { useIncidentStream } from '@/lib/use-incident-stream';

function EventStreamSubscriber() {
  useIncidentStream();
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => getQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <I18nProvider>
          <EventStreamSubscriber />
          {children}
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

