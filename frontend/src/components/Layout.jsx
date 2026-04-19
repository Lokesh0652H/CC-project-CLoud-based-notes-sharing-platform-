import Navigation from './Navigation';

const Layout = ({ children, onLogout }) => {
  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden font-sans">
      <Navigation onLogout={onLogout} />
      <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth z-10 w-full h-full relative">
        <div className="max-w-7xl mx-auto h-full">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
