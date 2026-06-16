import { useAppStore } from '@/store/useAppStore';
import { CheckCircle, XCircle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function MessageToast() {
  const { message } = useAppStore();

  if (!message) return null;

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-green-500" />,
    error: <XCircle className="w-5 h-5 text-red-500" />,
    info: <Info className="w-5 h-5 text-blue-500" />,
  };

  const bgColors = {
    success: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200',
    info: 'bg-blue-50 border-blue-200',
  };

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in">
      <div className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg',
        bgColors[message.type]
      )}>
        {icons[message.type]}
        <span className="text-sm font-medium text-gray-800">{message.text}</span>
      </div>
    </div>
  );
}
