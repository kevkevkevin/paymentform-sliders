'use client';

import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const { user, role, logout } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  return (
    <nav className="glass-panel" style={{ padding: '1rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
        <img src="https://sliders.agency/wp-content/uploads/2025/02/newLogo.png" alt="Sliders Logo" style={{ height: '35px', objectFit: 'contain' }} />
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          {role === 'user' && (
            <>
              <Link href="/dashboard" style={{ fontWeight: pathname === '/dashboard' ? 600 : 400 }}>Dashboard</Link>
              <Link href="/submit" style={{ fontWeight: pathname === '/submit' ? 600 : 400 }}>Submit Form</Link>
            </>
          )}
          {role === 'admin' && (
            <Link href="/admin" style={{ fontWeight: pathname === '/admin' ? 600 : 400 }}>Admin Panel</Link>
          )}
        </div>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <span style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>
          {user.email} <span className="status-badge" style={{ backgroundColor: 'rgba(228, 0, 43, 0.1)', color: 'var(--primary)', marginLeft: '0.5rem' }}>{role}</span>
        </span>
        <button className="btn btn-outline" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }} onClick={logout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
