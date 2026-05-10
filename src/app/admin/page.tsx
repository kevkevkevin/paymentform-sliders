'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
  const { user, role, loading } = useAuth();
  const router = useRouter();
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/');
      } else if (role !== 'admin') {
        router.push('/dashboard');
      } else {
        fetchSubmissions();
      }
    }
  }, [user, role, loading, router]);

  const fetchSubmissions = async () => {
    try {
      const res = await fetch('/api/get-sheets');
      const result = await res.json();
      if (result.success) {
        setSubmissions(result.data);
      } else {
        console.error("Failed to load:", result.message);
      }
    } catch (error) {
      console.error("Error fetching submissions:", error);
    } finally {
      setFetching(false);
    }
  };

  if (loading || fetching) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '4rem' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="header">
        <h1 className="page-title">Admin Dashboard</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            onClick={() => { setFetching(true); fetchSubmissions(); }} 
            className="btn btn-outline"
            style={{ backgroundColor: 'white' }}
          >
            🔄 Refresh Data
          </button>
          <a 
            href={`https://docs.google.com/spreadsheets/d/${process.env.NEXT_PUBLIC_GOOGLE_SHEET_ID || ''}/edit`}
            target="_blank" 
            rel="noreferrer"
            className="btn btn-primary"
          >
            Edit Google Sheet
          </a>
        </div>
      </div>

      <div className="card glass-panel">
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>All Submissions (Synced from Google Sheets)</h2>
        
        {submissions.length === 0 ? (
          <p style={{ color: 'var(--text-light)', textAlign: 'center', padding: '2rem 0' }}>
            No submissions found in the Google Sheet.
          </p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Project</th>
                  <th>Supplier</th>
                  <th>Amount</th>
                  <th>Bank Info</th>
                  <th>Requester</th>
                  <th>Comment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub) => (
                  <tr key={sub.id}>
                    <td>{sub.date}</td>
                    <td>{sub.project}</td>
                    <td>{sub.supplier}</td>
                    <td style={{ fontWeight: 600 }}>{sub.amount}</td>
                    <td>
                      <div style={{ fontSize: '0.8rem' }}>
                        <div><strong>Bank:</strong> {sub.bank}</div>
                        <div><strong>IBAN:</strong> {sub.iban}</div>
                        <div><strong>Name:</strong> {sub.accountName}</div>
                      </div>
                    </td>
                    <td>{sub.requester}</td>
                    <td style={{ maxWidth: '200px', wordWrap: 'break-word', fontSize: '0.8rem' }}>{sub.comment}</td>
                    <td>
                      <span 
                        className="status-badge" 
                        style={{ 
                          backgroundColor: `${sub.statusColor}20`, 
                          color: sub.statusColor,
                          border: `1px solid ${sub.statusColor}50`,
                          display: 'inline-block'
                        }}
                      >
                        {sub.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
