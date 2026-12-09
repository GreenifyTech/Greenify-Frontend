import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import FloatingDoctor from '../support/FloatingDoctor';

// Every route change starts at the top of the new page, including back and
// forward. Without this the router keeps the previous scroll position and a tab
// opens halfway down its own page.
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const MainLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-page text-ink">
      <Navbar />
      {/* The doctor bubble floats 96px up from the bottom edge, so the page keeps
          room under its last row for the bubble and the round button. */}
      <ScrollToTop />
      <main className="flex-grow pb-44 sm:pb-28">
        <Outlet />
      </main>
      <Footer />
      <FloatingDoctor />
    </div>
  );
};

export default MainLayout;
