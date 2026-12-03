import { type ReactElement } from 'react';

import { DialogPanel, DialogTitle, Dialog as HeadlessDialog } from '@headlessui/react';
import { XIcon } from 'lucide-react';

import { Button } from '@/presentation/ui/button/Button';
import { cn } from '@/presentation/ui/cn';
import { type DialogProps } from '@/presentation/ui/dialog/DialogProps';
import { dialogCopy } from '@/presentation/ui/dialog/dialogCopy';

/**
 * Um diálogo modal sem conteúdo do projeto. A biblioteca dá `role="dialog"`, `aria-modal`, o foco
 * para dentro ao abrir e de volta a quem abriu ao fechar, e deixa o fundo inerte. O título é parte
 * do contrato, e fechar tem três caminhos: Esc, clique fora e o botão "Fechar".
 *
 * @param props - as props de `DialogProps`
 * @returns o diálogo, que fechado não renderiza nada
 */
export const Dialog = ({ open, title, onClose, children }: DialogProps): ReactElement => (
  <HeadlessDialog open={open} onClose={onClose} className='relative z-50'>
    <div className='fixed inset-0 bg-background/80' aria-hidden='true' />
    <div className='fixed inset-0 flex items-center justify-center p-4'>
      <DialogPanel
        className={cn(
          'flex max-h-full w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-lg',
          'border border-border bg-popover p-6 text-popover-foreground',
        )}
      >
        <div className='flex items-start justify-between gap-4'>
          <DialogTitle as='h2' className='text-lg font-semibold'>
            {title}
          </DialogTitle>
          <Button variant='ghost' size='icon' aria-label={dialogCopy.close} onClick={onClose}>
            <XIcon aria-hidden='true' />
          </Button>
        </div>
        {children}
      </DialogPanel>
    </div>
  </HeadlessDialog>
);
