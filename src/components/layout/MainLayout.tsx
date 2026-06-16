import { ReactNode } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import MessageToast from '../ui/MessageToast';

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="flex-1 p-6 overflow-auto">
          <div className="animate-fade-in-up">{children}</div>
        </main>
      </div>
      <MessageToast />
    </div>
  );
}
