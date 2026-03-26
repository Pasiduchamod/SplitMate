import React, { useState } from 'react';
import { X, DollarSign } from 'lucide-react';

const AddPaymentModal = ({ isOpen, onClose, onAdd, members }) => {
  const [amount, setAmount] = useState('');
  const [memberId, setMemberId] = useState('');
  const [receiverId, setReceiverId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || !memberId || !receiverId) return;
    
    onAdd({
      id: Date.now().toString(),
      memberId,
      receiverId,
      amount: parseFloat(amount),
      date
    });
    setAmount('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
      display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
    }}>
      <div className="glass-card" style={{ width: '90%', maxWidth: '400px', padding: '2rem', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-secondary)' }}>
          <X size={24} />
        </button>
        
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Record Payment</h2>
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Who is Paying? (Payer)</label>
            <select 
              required value={memberId} onChange={e => setMemberId(e.target.value)}
              style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--card-border)', borderRadius: '12px', padding: '0.75rem', color: 'white', fontSize: '1rem' }}
            >
              <option value="" disabled style={{ background: '#111' }}>Select payer...</option>
              {members.map(member => (
                <option key={member.id} value={member.id} style={{ background: '#111' }}>{member.name}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Who is receiving? (Receiver)</label>
            <select 
              required value={receiverId} onChange={e => setReceiverId(e.target.value)}
              style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--card-border)', borderRadius: '12px', padding: '0.75rem', color: 'white', fontSize: '1rem' }}
            >
              <option value="" disabled style={{ background: '#111' }}>Select receiver...</option>
              {members.map(member => (
                <option key={member.id} value={member.id} style={{ background: '#111' }}>{member.name}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Amount (Rs.)</label>
            <div style={{ position: 'relative' }}>
              <input 
                type="number" step="0.01" required value={amount} onChange={e => setAmount(e.target.value)}
                style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--card-border)', borderRadius: '12px', padding: '0.75rem 0.75rem 0.75rem', color: 'white', fontSize: '1rem' }}
                placeholder="0.00"
              />
              <span style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-blue)', fontSize: '0.75rem', fontWeight: '800' }}>Rs.</span>
            </div>
          </div>
          
          <button type="submit" className="btn-primary" style={{ width: '100%' }}>Record Settlement</button>
        </form>
      </div>
    </div>
  );
};

export default AddPaymentModal;
