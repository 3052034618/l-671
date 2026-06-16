import { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, XCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AlertProps {
  children: ReactNode;
  variant?: 'success' | 'warning' | 'danger' | 'info';
  className?: string;
  title?: string;
  closable?: boolean;
  onClose?: () => void;
  icon?: ReactNode;
}

export default function Alert({ children, variant = 'info', className, title, closable, onClose, icon }: AlertProps) {
  const variants = {
    success: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-800',
      icon: CheckCircle2,
      iconColor: 'text-green-500',
    },
    warning: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-800',
      icon: AlertTriangle,
      iconColor: 'text-amber-500',
    },
    danger: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-800',
      icon: XCircle,
      iconColor: 'text-red-500',
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-800',
      icon: Info,
      iconColor: 'text-blue-500',
    },
  };

  const config = variants[variant];
  const DefaultIcon = config.icon;
  const displayIcon = icon ?? <DefaultIcon className={cn('w-5 h-5 mt-0.5 shrink-0', config.iconColor)} />;

  return (
    <div className={cn(
      'flex items-start gap-3 p-4 rounded-xl border',
      config.bg,
      config.border,
      className
    )}>
      {displayIcon}
      <div className="flex-1 min-w-0">
        {title && <div className={cn('font-medium mb-1', config.text)}>{title}</div>}
        <div className={cn('text-sm', config.text)}>{children}</div>
      </div>
      {closable && (
        <button
          onClick={onClose}
          className={cn('p-1 rounded-md shrink-0 hover:opacity-80 transition-opacity', config.text)}
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
