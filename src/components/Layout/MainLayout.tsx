import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-[#1e1e2f]">
      <Sidebar />
      <Navbar />
      <main className="ml-60 pt-16 p-6">
        <Outlet />
      </main>
    </div>
  );
}
