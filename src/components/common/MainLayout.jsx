import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import FloatingDoctor from '../support/FloatingDoctor';

const MainLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-page text-ink">
      <Navbar />
      <main className="flex-grow pb-24 sm:pb-0">
        <Outlet />
      </main>
      <Footer />
      <FloatingDoctor />
    </div>
  );
};

export default MainLayout;
