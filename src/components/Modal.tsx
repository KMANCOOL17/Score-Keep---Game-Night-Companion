import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export default function Modal({ open, title, onClose, children }: ModalProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-felt-950/80 backdrop-blur-sm cursor-default"
      />
      <div className="panel relative z-10 w-full max-w-md animate-pop-in p-6">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-xl text-gold-300">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-cream-200 transition hover:bg-white/10 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}
