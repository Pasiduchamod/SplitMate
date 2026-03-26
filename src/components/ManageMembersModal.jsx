import React, { useState } from 'react';
import { X, UserPlus, UserMinus, User } from 'lucide-react';

const ManageMembersModal = ({ isOpen, onClose, members, onAddMember, onRemoveMember }) => {
  const [newName, setNewName] = useState('');
  const [newNickname, setNewNickname] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newName || !newNickname) return;
    onAddMember(newName, newNickname);
    setNewName('');
    setNewNickname('');
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
      display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
    }}>
      <div className="glass-card" style={{ width: '90%', maxWidth: '600px', padding: '2rem', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-secondary)' }}>
          <X size={24} />
        </button>
        
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <User size={24} color="var(--accent-blue)" /> Manage Boarding Members
        </h2>

        <form onSubmit={handleAdd} style={{ marginBottom: '2rem', padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--card-border)' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Add New Member</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Full Name</label>
              <input 
                type="text" required value={newName} onChange={e => setNewName(e.target.value)}
                style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--card-border)', borderRadius: '10px', padding: '0.6rem', color: 'white' }}
                placeholder="e.g. John Doe"
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Nickname</label>
              <input 
                type="text" required value={newNickname} onChange={e => setNewNickname(e.target.value)}
                style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--card-border)', borderRadius: '10px', padding: '0.6rem', color: 'white' }}
                placeholder="e.g. Johnny"
              />
            </div>
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <UserPlus size={18} /> Add Member
          </button>
        </form>

        <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Current Members</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
          {members.map(member => (
            <div key={member.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
              <div>
                <div style={{ fontWeight: '700' }}>{member.nickname}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{member.name}</div>
              </div>
              <button 
                onClick={() => onRemoveMember(member.id)}
                style={{ background: 'rgba(239, 68, 68, 0.1)', border: 'none', padding: '0.5rem', borderRadius: '8px', color: '#ef4444', transition: 'all 0.2s' }}
                title="Remove Member"
              >
                <UserMinus size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ManageMembersModal;
