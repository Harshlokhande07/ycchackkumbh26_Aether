import { Outlet } from 'react-router-dom';
import { FloatingPillHeader } from '../components/FloatingPillHeader';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <FloatingPillHeader />
      <main className="mx-auto w-full max-w-[1200px] px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pt-10">
        <Outlet />
      </main>
    </div>
  );
}
