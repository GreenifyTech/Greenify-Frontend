import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import FloatingDoctor from '../support/FloatingDoctor';

const MainLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-page text-ink">
      <Navbar />
      {/* The doctor bubble floats 96px up from the bottom edge, so the page keeps
          room under its last row for the bubble and the round button. */}
      <main className="flex-grow pb-44 sm:pb-28">
        <Outlet />
      </main>
      <Footer />
      <FloatingDoctor />
    </div>
  );
};

export default MainLayout;
