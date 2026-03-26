import React, { useState } from 'react';
import { X, CheckCircle2, Circle } from 'lucide-react';

const AddBillModal = ({ isOpen, onClose, onAdd, members }) => {
  const [amount, setAmount] = useState('');
  const [spenderId, setSpenderId] = useState(members[0]?.id || '');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [attendees, setAttendees] = useState(members.map(m => m.id));

  const toggleAttendee = (id) => {
    setAttendees(prev => 
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || !spenderId || attendees.length === 0) return;
    
    onAdd({
      id: Date.now().toString(),
      amount: parseFloat(amount),
      spenderId,
      date,
      description,
      attendees
    });
    setAmount('');
    setDescription('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
      display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
    }}>
      <div className="glass-card" style={{ width: '90%', maxWidth: '500px', padding: '2rem', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-secondary)' }}>
          <X size={24} />
        </button>
        
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Log Daily Grocery Split</h2>
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Amount (Rs.)</label>
            <input 
              type="number" step="0.01" required value={amount} onChange={e => setAmount(e.target.value)}
              style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--card-border)', borderRadius: '12px', padding: '0.75rem', color: 'white', fontSize: '1rem' }}
              placeholder="0.00"
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Who Spent?</label>
            <select 
              required value={spenderId} onChange={e => setSpenderId(e.target.value)}
              style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--card-border)', borderRadius: '12px', padding: '0.75rem', color: 'white', fontSize: '1rem' }}
            >
              {members.map(member => (
                <option key={member.id} value={member.id} style={{ background: '#111' }}>{member.nickname || member.name}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Spent for what? (e.g. Vegetables, Oil)</label>
            <input 
              type="text" required value={description} onChange={e => setDescription(e.target.value)}
              style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--card-border)', borderRadius: '12px', padding: '0.75rem', color: 'white', fontSize: '1rem' }}
              placeholder="Description..."
            />
          </div>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Who was present?</label>
            <div style={{ 
              display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', 
              maxHeight: '300px', overflowY: 'auto', padding: '0.75rem', 
              background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--card-border)' 
            }}>
              {members.map(member => (
                <div 
                  key={member.id} 
                  onClick={() => toggleAttendee(member.id)}
                  style={{ 
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem', 
                    cursor: 'pointer', borderRadius: '8px',
                    backgroundColor: attendees.includes(member.id) ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                    border: '1px solid', borderColor: attendees.includes(member.id) ? 'rgba(16, 185, 129, 0.2)' : 'transparent'
                  }}
                >
                  <span style={{ fontSize: '0.875rem' }}>{member.nickname || member.name}</span>
                  {attendees.includes(member.id) ? <CheckCircle2 size={16} color="var(--accent-emerald)" /> : <Circle size={16} color="rgba(255,255,255,0.2)" />}
                </div>
              ))}
            </div>
            <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Split among {attendees.length} members (Rs.{(parseFloat(amount || 0) / (attendees.length || 1)).toFixed(2)} each)
            </p>
          </div>
          
          <button type="submit" className="btn-primary" style={{ width: '100%' }}>Add Daily Bill</button>
        </form>
      </div>
    </div>
  );
};

export default AddBillModal;
