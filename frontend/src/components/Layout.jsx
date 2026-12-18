import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import ChatSidebar from './ChatSidebar';

const Layout = () => {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <Navbar />
      <main className="flex-grow flex flex-col pt-20 relative z-10">
        <Outlet />
      </main>
      <Footer />
      <ChatSidebar />
    </div>
  );
};

export default Layout;
