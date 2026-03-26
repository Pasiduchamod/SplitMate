import React from 'react';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

const MemberCard = ({ member }) => {
  const isPositive = member.balance >= 0;

  return (
    <div className="glass-card member-card" style={{ padding: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <h3 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '0.2rem', letterSpacing: '-0.5px' }}>{member.nickname || member.name}</h3>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: '500' }}>{member.name}</span>
        </div>
        <div className={`balance-chip ${isPositive ? 'balance-positive' : 'balance-negative'}`}>
          {isPositive ? <TrendingUp size={14} style={{ marginRight: '4px' }} /> : <TrendingDown size={14} style={{ marginRight: '4px' }} />}
          {isPositive ? 'Credit' : 'Debt'}
        </div>
      </div>
      
      <div className="stat-value" style={{ 
        fontSize: '2.5rem', 
        color: isPositive ? 'var(--accent-emerald)' : 'var(--accent-rose)',
        fontWeight: '800'
      }}>
        {isPositive ? '+' : ''}Rs.{Math.abs(member.balance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </div>
    </div>
  );
};

export default MemberCard;
