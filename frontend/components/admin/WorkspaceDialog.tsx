'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { ReactNode } from 'react';

export function WorkspaceDialog({
  title,
  onClose,
  children,
  side = 'center',
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  side?: 'center' | 'right' | 'left';
}) {
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs" />
        <Dialog.Content aria-describedby={undefined} className={'ops workspaceDialog ' + side}>
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
