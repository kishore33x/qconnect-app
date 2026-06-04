import Navbar from '../components/Navbar';

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen app-shell">
      <Navbar />
      {children}
    </div>
  );
}
