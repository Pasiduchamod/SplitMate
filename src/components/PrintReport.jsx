import React from 'react';

const PrintReport = ({ members, totalSpent, resetDate, logo, bills = [], payments = [] }) => {
  const today = new Date().toLocaleDateString();
  const todayISO = new Date().toISOString().split('T')[0];

  const currentPeriodBills = bills.filter(b => b.date >= resetDate);
  const currentPeriodPayments = payments.filter(p => p.date >= resetDate);
  
  return (
    <div id="report-to-download" className="print-only" style={{ padding: '2rem', color: '#000', backgroundColor: '#fff', width: '800px' }}>
      <header style={{ borderBottom: '2px solid #000', paddingBottom: '1rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', margin: 0 }}>SplitMate</h1>
          <p style={{ color: '#666', margin: '4px 0 0 0' }}>Boarding House Expense Report</p>
        </div>
        <img src={logo} alt="Logo" style={{ width: '64px', height: '64px' }} />
      </header>

      <div style={{ marginBottom: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div style={{ padding: '1rem', border: '1px solid #ddd', borderRadius: '4px' }}>
          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem', textTransform: 'uppercase', color: '#666' }}>Report Date</h3>
          <p style={{ margin: 0, fontWeight: '700' }}>{today}</p>
        </div>
        <div style={{ padding: '1rem', border: '1px solid #ddd', borderRadius: '4px' }}>
          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem', textTransform: 'uppercase', color: '#666' }}>Period Expenditure</h3>
          <p style={{ margin: 0, fontWeight: '700', fontSize: '1.25rem' }}>Rs. {totalSpent.toLocaleString()}</p>
        </div>
      </div>

      <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>Individual Balances (Total Debt/Credit)</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '3rem' }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: '2px solid #eee' }}>
            <th style={{ padding: '12px 0' }}>Member</th>
            <th style={{ padding: '12px 0', textAlign: 'right' }}>Status</th>
            <th style={{ padding: '12px 0', textAlign: 'right' }}>Current Balance</th>
          </tr>
        </thead>
        <tbody>
          {members.map(member => (
            <tr key={member.id} style={{ borderBottom: '1px solid #f9f9f9' }}>
              <td style={{ padding: '12px 0', fontWeight: '700' }}>
                {member.nickname} <span style={{ fontWeight: 'normal', color: '#666', fontSize: '0.8rem' }}>({member.name})</span>
              </td>
              <td style={{ padding: '12px 0', textAlign: 'right', fontWeight: '600', color: member.balance >= 0 ? '#059669' : '#dc2626' }}>
                {member.balance >= 0 ? 'TO RECEIVE' : 'AMOUNT DUE'}
              </td>
              <td style={{ padding: '12px 0', textAlign: 'right', fontWeight: '800' }}>
                {member.balance >= 0 ? '+' : '-'} Rs. {Math.abs(member.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {(currentPeriodBills.length > 0 || currentPeriodPayments.length > 0) && (
        <div style={{ marginTop: '2rem', padding: '1.5rem', background: '#fcfcfc', border: '1px solid #eee', borderRadius: '8px' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#444' }}>Daily Expenditure & Settlement Log</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', color: '#666', borderBottom: '1px solid #ddd' }}>
                <th style={{ padding: '8px 0' }}>Date</th>
                <th style={{ padding: '8px 0' }}>Activity</th>
                <th style={{ padding: '8px 0', textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {[...currentPeriodBills.map(b => ({ ...b, type: 'bill' })), ...currentPeriodPayments.map(p => ({ ...p, type: 'pay' }))]
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map((event, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #f5f5f5' }}>
                    <td style={{ padding: '10px 0' }}>{event.date}</td>
                    <td style={{ padding: '10px 0' }}>
                      {event.type === 'bill' 
                        ? <strong>{event.description}</strong> 
                        : <strong>Settlement</strong>}
                      <span style={{ color: '#888', marginLeft: '0.5rem' }}>
                        {event.type === 'bill' 
                          ? `(Paid by ${members.find(m => m.id === event.spenderId)?.nickname})`
                          : `(${members.find(m => m.id === event.memberId)?.nickname} → ${members.find(m => m.id === event.receiverId)?.nickname})`}
                      </span>
                    </td>
                    <td style={{ padding: '10px 0', textAlign: 'right', fontWeight: '700' }}>
                      Rs. {event.amount.toLocaleString()}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      <footer style={{ marginTop: 'auto', paddingTop: '2rem', borderTop: '1px solid #eee', color: '#888', fontSize: '0.75rem', textAlign: 'center' }}>
        <p>This report was automatically generated by SplitMate on {today}.</p>
        <p>Please check the Expenditure Log above for detailed daily grocery breakdowns.</p>
      </footer>
    </div>
  );
};

export default PrintReport;
