import React from 'react';
import { Calendar, Receipt, TrendingUp, User } from 'lucide-react';

const HistoryLog = ({ bills, payments, members }) => {
  const allEvents = [
    ...bills.map(b => ({ ...b, type: 'bill' })),
    ...payments.map(p => ({ ...p, type: 'payment' }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  const getMemberName = (id) => members.find(m => m.id === id)?.name || 'Unknown';

  return (
    <div className="glass-card" style={{ padding: '2rem', marginTop: '3rem' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Calendar size={24} color="var(--accent-blue)" /> Activity History
      </h2>
      
      <div style={{ maxHeight: '400px', overflowY: 'auto', paddingRight: '0.5rem' }}>
        {allEvents.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No activity yet.</p>
        ) : (
          allEvents.map(event => (
            <div key={event.id} style={{ 
              padding: '1.25rem', 
              borderBottom: '1px solid var(--card-border)', 
              display: 'flex', 
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ 
                  width: '44px', height: '44px', borderRadius: '12px', 
                  backgroundColor: event.type === 'bill' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                  display: 'flex', justifyContent: 'center', alignItems: 'center'
                }}>
                  {event.type === 'bill' ? <Receipt size={22} color="var(--accent-blue)" /> : <User size={22} color="var(--accent-emerald)" />}
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: '600' }}>
                    {event.type === 'bill' ? (event.description || 'Grocery Bill') : `Settlement: ${members.find(m => m.id === event.memberId)?.nickname || 'Unknown'} → ${members.find(m => m.id === event.receiverId)?.nickname || 'Unknown'}`}
                  </h4>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {event.type === 'bill' ? `Paid by ${members.find(m => m.id === event.spenderId)?.name || 'Unknown'}` : `Payer: ${members.find(m => m.id === event.memberId)?.name || 'Unknown'}`}
                    <span style={{ marginLeft: '0.5rem', opacity: 0.6 }}>• {new Date(event.date).toLocaleDateString()}</span>
                  </p>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ 
                  fontWeight: '700', 
                  fontSize: '1.1rem',
                  color: event.type === 'bill' ? 'var(--accent-rose)' : 'var(--accent-emerald)'
                }}>
                  {event.type === 'bill' ? '-' : '+'}Rs.{event.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                {event.type === 'bill' && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    Split among {event.attendees.length}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HistoryLog;
