'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { collection, addDoc, onSnapshot, query, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function SubmitForm() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [projects, setProjects] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [requesters, setRequesters] = useState<any[]>([]);

  // Form State
  const [project, setProject] = useState('');
  const [supplier, setSupplier] = useState('');
  const [amount, setAmount] = useState('');
  const [bank, setBank] = useState('');
  const [iban, setIban] = useState('');
  const [accountName, setAccountName] = useState('');
  const [requester, setRequester] = useState('');
  const [comment, setComment] = useState('');

  // UI State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newProject, setNewProject] = useState('');
  const [showNewProject, setShowNewProject] = useState(false);
  const [newSupplier, setNewSupplier] = useState('');
  const [showNewSupplier, setShowNewSupplier] = useState(false);
  const [newRequester, setNewRequester] = useState('');
  const [showNewRequester, setShowNewRequester] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  useEffect(() => {
    const qProjects = query(collection(db, 'projects'), orderBy('name'));
    const unsubscribeProjects = onSnapshot(qProjects, (snapshot) => {
      setProjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const qSuppliers = query(collection(db, 'suppliers'), orderBy('name'));
    const unsubscribeSuppliers = onSnapshot(qSuppliers, (snapshot) => {
      setSuppliers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const qRequesters = query(collection(db, 'requesters'), orderBy('name'));
    const unsubscribeRequesters = onSnapshot(qRequesters, (snapshot) => {
      setRequesters(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubscribeProjects();
      unsubscribeSuppliers();
      unsubscribeRequesters();
    };
  }, []);

  const handleAddProject = async () => {
    if (!newProject.trim()) return;
    try {
      await addDoc(collection(db, 'projects'), {
        name: newProject,
        addedBy: user?.uid,
        createdAt: Timestamp.now()
      });
      setProject(newProject);
      setNewProject('');
      setShowNewProject(false);
    } catch (err) {
      console.error("Error adding project", err);
    }
  };

  const handleAddSupplier = async () => {
    if (!newSupplier.trim()) return;
    try {
      await addDoc(collection(db, 'suppliers'), {
        name: newSupplier,
        addedBy: user?.uid,
        createdAt: Timestamp.now()
      });
      setSupplier(newSupplier);
      setNewSupplier('');
      setShowNewSupplier(false);
    } catch (err) {
      console.error("Error adding supplier", err);
    }
  };

  const handleAddRequester = async () => {
    if (!newRequester.trim()) return;
    try {
      await addDoc(collection(db, 'requesters'), {
        name: newRequester,
        addedBy: user?.uid,
        createdAt: Timestamp.now()
      });
      setRequester(newRequester);
      setNewRequester('');
      setShowNewRequester(false);
    } catch (err) {
      console.error("Error adding requester", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (!project || !supplier || !requester) {
      setError("Please select or add a Project, a Supplier, and a Requester.");
      setIsSubmitting(false);
      return;
    }

    try {
      await addDoc(collection(db, 'submissions'), {
        userId: user?.uid,
        date: Timestamp.now(),
        project,
        supplier,
        amount: Number(amount),
        bank,
        iban,
        accountName,
        requester,
        comment,
        status: 'Pending',
        statusColor: '#FFA500' // Orange for Pending
      });
      
      // Sync to Google Sheets
      try {
        await fetch('/api/submit-to-sheet', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            date: new Date().toLocaleDateString(),
            project,
            supplier,
            amount: Number(amount),
            bank,
            iban,
            accountName,
            requester,
            comment,
            status: 'Pending'
          })
        });
      } catch (sheetErr) {
        console.error("Failed to sync to Google Sheets:", sheetErr);
      }
      
      router.push('/dashboard');
    } catch (err: any) {
      console.error("Error submitting form", err);
      setError("Failed to submit form. Please try again.");
      setIsSubmitting(false);
    }
  };

  if (loading || !user) return null;

  return (
    <div>
      <h1 className="page-title" style={{ marginBottom: '2rem' }}>Submit Supplier Form</h1>
      
      <div className="card glass-panel" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <form onSubmit={handleSubmit}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {/* Project Selection */}
            <div className="input-group">
              <label className="input-label">Project</label>
              {!showNewProject ? (
                <>
                  <select 
                    className="input-field" 
                    value={project} 
                    onChange={(e) => setProject(e.target.value)}
                    required
                  >
                    <option value="" disabled>Select a project</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                  <button 
                    type="button" 
                    className="link-small" 
                    style={{ color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', marginTop: '0.5rem' }}
                    onClick={() => setShowNewProject(true)}
                  >
                    + Enter new Project name
                  </button>
                </>
              ) : (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="New Project Name"
                    value={newProject}
                    onChange={(e) => setNewProject(e.target.value)}
                  />
                  <button type="button" className="btn btn-primary" onClick={handleAddProject}>Add</button>
                  <button type="button" className="btn btn-outline" onClick={() => setShowNewProject(false)}>Cancel</button>
                </div>
              )}
            </div>

            {/* Supplier Selection */}
            <div className="input-group">
              <label className="input-label">Supplier</label>
              {!showNewSupplier ? (
                <>
                  <select 
                    className="input-field" 
                    value={supplier} 
                    onChange={(e) => setSupplier(e.target.value)}
                    required
                  >
                    <option value="" disabled>Select a supplier</option>
                    {suppliers.map(s => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                  <button 
                    type="button" 
                    className="link-small" 
                    style={{ color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', marginTop: '0.5rem' }}
                    onClick={() => setShowNewSupplier(true)}
                  >
                    + Enter new supplier
                  </button>
                </>
              ) : (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="New Supplier Name"
                    value={newSupplier}
                    onChange={(e) => setNewSupplier(e.target.value)}
                  />
                  <button type="button" className="btn btn-primary" onClick={handleAddSupplier}>Add</button>
                  <button type="button" className="btn btn-outline" onClick={() => setShowNewSupplier(false)}>Cancel</button>
                </div>
              )}
            </div>

            <div className="input-group">
              <label className="input-label">Amount</label>
              <input 
                type="number" 
                className="input-field" 
                value={amount} 
                onChange={(e) => setAmount(e.target.value)} 
                required 
                placeholder="0.00"
                step="0.01"
              />
            </div>

            <div className="input-group">
              <label className="input-label">Bank</label>
              <input 
                type="text" 
                className="input-field" 
                value={bank} 
                onChange={(e) => setBank(e.target.value)} 
                required 
                placeholder="Bank Name"
              />
            </div>

            <div className="input-group">
              <label className="input-label">IBAN</label>
              <input 
                type="text" 
                className="input-field" 
                value={iban} 
                onChange={(e) => setIban(e.target.value)} 
                required 
                placeholder="SA..."
              />
            </div>

            <div className="input-group">
              <label className="input-label">Account Name</label>
              <input 
                type="text" 
                className="input-field" 
                value={accountName} 
                onChange={(e) => setAccountName(e.target.value)} 
                required 
                placeholder="Account Holder Name"
              />
            </div>
          </div>

          {/* Requester Selection (Moved right before Comment) */}
          <div className="input-group" style={{ marginTop: '1.5rem' }}>
            <label className="input-label">Requester</label>
            {!showNewRequester ? (
              <>
                <select 
                  className="input-field" 
                  value={requester} 
                  onChange={(e) => setRequester(e.target.value)}
                  required
                >
                  <option value="" disabled>Select a requester</option>
                  {requesters.map(r => (
                    <option key={r.id} value={r.name}>{r.name}</option>
                  ))}
                </select>
                <button 
                  type="button" 
                  className="link-small" 
                  style={{ color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', marginTop: '0.5rem' }}
                  onClick={() => setShowNewRequester(true)}
                >
                  + Enter new Requester name
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="New Requester Name"
                  value={newRequester}
                  onChange={(e) => setNewRequester(e.target.value)}
                />
                <button type="button" className="btn btn-primary" onClick={handleAddRequester}>Add</button>
                <button type="button" className="btn btn-outline" onClick={() => setShowNewRequester(false)}>Cancel</button>
              </div>
            )}
          </div>

          <div className="input-group" style={{ marginTop: '1rem' }}>
            <label className="input-label">Comment</label>
            <textarea 
              className="input-field" 
              value={comment} 
              onChange={(e) => setComment(e.target.value)} 
              rows={4}
              placeholder="Any additional notes..."
            />
          </div>

          {error && <p className="error-message">{error}</p>}

          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div> : 'Submit Form'}
            </button>
          </div>
          
        </form>
      </div>
    </div>
  );
}
