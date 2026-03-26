import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { calculateBalances } from './utils/calculator';
import MemberCard from './components/MemberCard';
import AddBillModal from './components/AddBillModal';
import AddPaymentModal from './components/AddPaymentModal';
import HistoryLog from './components/HistoryLog';
import PrintReport from './components/PrintReport';
import ManageMembersModal from './components/ManageMembersModal';
const logo = '/Logos/logo_with_transperent_bg.png';
import { PlusCircle, Printer, Users, Wallet, Receipt, DollarSign, LayoutDashboard, Download, Share2, Settings } from 'lucide-react';

const INITIAL_MEMBERS = [
  { id: '1', name: 'Alex Johnson', nickname: 'Alex', initialBalance: 0 },
  { id: '2', name: 'Blake Smith', nickname: 'Blake', initialBalance: 0 },
  { id: '3', name: 'Casey Lee', nickname: 'Casey', initialBalance: 0 },
  { id: '4', name: 'Drew Miller', nickname: 'Drew', initialBalance: 0 },
  { id: '5', name: 'Ellis Brown', nickname: 'Ellis', initialBalance: 0 },
  { id: '6', name: 'Finley Wilson', nickname: 'Finley', initialBalance: 0 },
  { id: '7', name: 'Gale Moore', nickname: 'Gale', initialBalance: 0 },
  { id: '8', name: 'Harper Taylor', nickname: 'Harper', initialBalance: 0 },
  { id: '9', name: 'Jamie Garcia', nickname: 'Jamie', initialBalance: 0 },
  { id: '10', name: 'Kris Clark', nickname: 'Kris', initialBalance: 0 },
];

const API_URL = 'http://127.0.0.1:5000/api';

function App() {
  const [members, setMembers] = useState([]);
  const [bills, setBills] = useState([]);
  const [payments, setPayments] = useState([]);
  const [expenditureResetDate, setExpenditureResetDate] = useState('2000-01-01');
  const [isLoading, setIsLoading] = useState(true);
  const [dbStatus, setDbStatus] = useState('connecting');

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`${API_URL}/data`);
        if (!res.ok) throw new Error("Server response error");
        const data = await res.json();
        
        // Auto-Migration: If DB is empty but we have local data, upload it!
        if (data.members.length === 0) {
          const localM = localStorage.getItem('boarding_members');
          if (localM) {
            const parsedM = JSON.parse(localM);
            for (const m of parsedM) {
              await fetch(`${API_URL}/members`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: m.name, nickname: m.nickname, initialBalance: m.initialBalance })
              });
            }
            // Refresh after migration
            const refreshRes = await fetch(`${API_URL}/data`);
            const refreshData = await refreshRes.json();
            setMembers(refreshData.members.map(m => ({ ...m, id: m._id })));
          }
        } else {
          setMembers(data.members.map(m => ({ ...m, id: m._id })));
        }
        
        setBills(data.bills.map(b => ({ ...b, id: b._id })));
        setPayments(data.payments.map(p => ({ ...p, id: p._id })));
        if (data.settings?.expenditureResetDate) {
          setExpenditureResetDate(data.settings.expenditureResetDate);
        }
        setDbStatus('connected');
      } catch (err) {
        console.warn("Using offline storage", err);
        setDbStatus('offline');
        const m = localStorage.getItem('boarding_members');
        if (m) setMembers(JSON.parse(m));
        const b = localStorage.getItem('boarding_bills');
        if (b) setBills(JSON.parse(b));
        const p = localStorage.getItem('boarding_payments');
        if (p) setPayments(JSON.parse(p));
        const d = localStorage.getItem('expenditure_reset_date');
        if (d) setExpenditureResetDate(d);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (members.length > 0) localStorage.setItem('boarding_members', JSON.stringify(members));
    localStorage.setItem('boarding_bills', JSON.stringify(bills));
    localStorage.setItem('boarding_payments', JSON.stringify(payments));
    localStorage.setItem('expenditure_reset_date', expenditureResetDate);
  }, [members, bills, payments, expenditureResetDate]);

  const updatedMembers = calculateBalances(members, bills, payments);

  const totalSpent = bills
    .filter(b => b.timestamp ? b.timestamp >= expenditureResetDate : b.date >= expenditureResetDate)
    .reduce((sum, b) => sum + b.amount, 0);

  const todayISO = new Date().toISOString().split('T')[0];
  const todaySpent = bills
    .filter(b => b.date === todayISO)
    .reduce((sum, b) => sum + b.amount, 0);
  
  const [isCapturing, setIsCapturing] = useState(false);

  const handleDownloadPDF = async () => {
    const element = document.getElementById('report-to-download');
    if (!element) return;

    setIsCapturing(true);
    
    // TEMPORARILY BRING INTO VIEWPORT for the browser engine to paint it
    element.style.position = 'fixed';
    element.style.left = '0';
    element.style.top = '0';
    element.style.zIndex = '9999';
    element.style.backgroundColor = 'white';
    
    const opt = {
      margin: 0,
      filename: `SplitMate_Report_${new Date().toISOString().split('T')[0]}.pdf`,
      image: { type: 'jpeg', quality: 1 },
      html2canvas: { 
        scale: 3, 
        useCORS: true, 
        backgroundColor: '#ffffff',
        windowWidth: 800,
        height: element.scrollHeight,
        y: 0, x: 0
      },
      jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
    };

    if (window.html2pdf) {
      try {
        // Wait for browser to finish painting the and rendering the new position
        await new Promise(resolve => setTimeout(resolve, 800));
        await window.html2pdf().set(opt).from(element).save();
      } catch (err) {
        console.error("PDF Export error:", err);
        alert("Wait! Writing failed. Please check your connection.");
      } finally {
        // RESET styles after capture
        element.style.position = 'absolute';
        element.style.left = '-9999px';
        element.style.top = '-9999px';
        setIsCapturing(false);
      }
    } else {
      setIsCapturing(false);
      alert("System initializing components. Try in 5 seconds.");
    }
  };

  const resetExpenditure = async () => {
    if (window.confirm("Confirm reset group expenditure? (A PDF report will download first)")) {
      handleDownloadPDF();
      const now = new Date().toISOString();
      setExpenditureResetDate(now);
      try {
        await fetch(`${API_URL}/settings/reset`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date: now })
        });
      } catch (err) { console.error("Sync failed", err); }
    }
  };

  const handleAddMember = async (name, nickname) => {
    const res = await fetch(`${API_URL}/members`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, nickname, initialBalance: 0 })
    });
    const m = await res.json();
    setMembers(prev => [...prev, { ...m, id: m._id }]);
  };

  const handleRemoveMember = async (id) => {
    if (window.confirm("Are you sure? This will remove the member.")) {
      try {
        // Optimistic UI update
        setMembers(prev => prev.filter(m => m.id !== id));
        
        // Try backend delete
        await fetch(`${API_URL}/members/${id}`, { 
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' }
        });
      } catch (err) {
        console.warn("Backend sync failed for removal", err);
      }
    }
  };

  const [isBillModalOpen, setIsBillModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isManageMembersOpen, setIsManageMembersOpen] = useState(false);


  const handleShare = async () => {
    let text = `📊 *SplitMate Boarding Report*\n`;
    text += `Period: ${expenditureResetDate === '2000-01-01' ? 'All-time' : `Since ${expenditureResetDate}`}\n`;
    text += `Total Spent: Rs. ${totalSpent.toLocaleString()}\n\n`;
    
    updatedMembers.forEach(m => {
      const status = m.balance >= 0 ? "✅ Credit" : "🛑 Debt";
      text += `${m.nickname || m.name}: ${status} (Rs. ${Math.abs(m.balance).toFixed(2)})\n`;
    });

    if (navigator.share) {
      try {
        await navigator.share({ title: 'SplitMate Balance Sheet', text: text });
      } catch (err) { console.error("Share failed", err); }
    } else {
      navigator.clipboard.writeText(text);
      alert("Report summary copied to clipboard!");
    }
  };

  const handleAddBill = async (bill) => {
    const billWithTime = { ...bill, timestamp: new Date().toISOString() };
    try {
      const res = await fetch(`${API_URL}/bills`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(billWithTime)
      });
      const savedBill = await res.json();
      setBills(prev => [{ ...savedBill, id: savedBill._id, timestamp: savedBill.timestamp }, ...prev]);
    } catch (err) {
      setBills(prev => [billWithTime, ...prev]);
    }
  };

  const handleAddPayment = async (payment) => {
    const payWithTime = { ...payment, timestamp: new Date().toISOString() };
    try {
      const res = await fetch(`${API_URL}/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payWithTime)
      });
      const savedPayment = await res.json();
      setPayments(prev => [{ ...savedPayment, id: savedPayment._id, timestamp: savedPayment.timestamp }, ...prev]);
    } catch (err) {
      setPayments(prev => [payWithTime, ...prev]);
    }
  };

  return (
    <>
      <AnimatePresence>
        {isCapturing && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 10000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(10px)' }}
          >
            <div className="spinner" style={{ width: '50px', height: '50px', border: '3px solid rgba(255,255,255,0.1)', borderTop: '3px solid var(--accent-blue)', borderRadius: '50%', marginBottom: '1.5rem' }}></div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Generating Premium Report...</h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Splits are being cross-referenced with the cloud.</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="dashboard-container no-print">
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3.5rem' }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
              <img src={logo} alt="Logo" style={{ width: '56px', height: '56px', objectFit: 'contain' }} />
              <h1 style={{ fontSize: '2.5rem', fontWeight: '800', margin: 0, background: 'var(--gradient-blue)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                SplitMate
              </h1>
            </div>
            <p style={{ color: 'var(--text-secondary)', marginLeft: '4.5rem' }}>
              Intelligent peer-to-peer expense tracking (Rs.)
              <span style={{ 
                marginLeft: '1rem', padding: '2px 8px', borderRadius: '4px', fontSize: '0.7rem', 
                backgroundColor: dbStatus === 'connected' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                color: dbStatus === 'connected' ? '#10b981' : '#ef4444',
                border: `1px solid ${dbStatus === 'connected' ? '#10b981' : '#ef4444'}`
              }}>
                {dbStatus === 'connected' ? 'CLOUD SYNC: ON' : 'OFFLINE MODE'}
              </span>
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }} className="no-print">
            <button className="btn-primary" onClick={handleShare} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Share2 size={18} /> Share Report
            </button>
            <button 
              className="btn-primary" 
              onClick={handleDownloadPDF} 
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: 0.8, background: 'rgba(59, 130, 246, 0.1)', border: '1px solid var(--accent-blue)', color: 'var(--accent-blue)' }}
            >
              <Download size={18} /> Download Report
            </button>
          </div>
        </motion.header>

        <section className="bento-grid" style={{ marginBottom: '3.5rem', gridTemplateColumns: '1fr' }}>
          <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }} className="glass-card stat-card" style={{ borderLeft: '4px solid var(--accent-emerald)', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)', padding: '2.5rem', position: 'relative' }}>
          <div style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', fontWeight: '500', marginBottom: '1rem' }}>
            <Wallet size={24} /> PERIOD EXPENDITURE
          </div>
            <div className="stat-value" style={{ fontSize: '3.5rem' }}>Rs.{totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', display: 'inline-block', marginBottom: '1rem', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Today's Spends: </span>
              <span style={{ fontWeight: '700', color: 'var(--accent-emerald)' }}>Rs.{todaySpent.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
              <p style={{ color: 'var(--text-secondary)' }}>
                {expenditureResetDate === '2000-01-01' ? 'All-time expenditure' : `Expenditure since last reset (${expenditureResetDate})`}
              </p>
              <button 
                onClick={resetExpenditure}
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--card-border)', color: 'var(--text-secondary)', padding: '4px 12px', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer' }}
                className="no-print"
              >
                Reset Counter
              </button>
            </div>
          </motion.div>
        </section>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '700', letterSpacing: '-0.5px' }}>Member Overview</h2>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', background: 'rgba(255,255,255,0.05)', padding: '4px 12px', borderRadius: '8px' }}>
            {members.length} active boarders
          </span>
        </div>

        <motion.div 
          className="member-grid"
          variants={{
            hidden: { opacity: 0 },
            show: { opacity: 1, transition: { staggerChildren: 0.05 } }
          }}
          initial="hidden"
          animate="show"
        >
          <AnimatePresence mode='popLayout'>
            {updatedMembers.map(member => (
              <motion.div
                layout
                key={member.id}
                variants={{ hidden: { opacity: 0, scale: 0.9 }, show: { opacity: 1, scale: 1 } }}
                initial="hidden"
                animate="show"
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <MemberCard member={member} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <div className="no-print" style={{ marginTop: '5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          <motion.div whileHover={{ y: -5 }} className="glass-card" style={{ padding: '2.5rem', textAlign: 'center', border: '1px solid var(--card-border)', background: 'linear-gradient(180deg, rgba(59, 130, 246, 0.05) 0%, transparent 100%)' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '20px', backgroundColor: 'rgba(59, 130, 246, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 1.5rem auto' }}>
              <PlusCircle size={32} color="var(--accent-blue)" />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Daily Bill Log</h3>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.75rem', fontSize: '0.95rem' }}>Splits groceries only between members who are present.</p>
            <button className="btn-primary" style={{ marginTop: '2rem', background: 'var(--accent-blue)', padding: '0.75rem 2rem' }} onClick={() => setIsBillModalOpen(true)}>
              Add Daily Expense
            </button>
          </motion.div>

          <motion.div whileHover={{ y: -5 }} className="glass-card" style={{ padding: '2.5rem', textAlign: 'center', border: '1px solid var(--card-border)', background: 'linear-gradient(180deg, rgba(16, 185, 129, 0.05) 0%, transparent 100%)' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '20px', backgroundColor: 'rgba(16, 185, 129, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 1.5rem auto' }}>
              <DollarSign size={32} color="var(--accent-emerald)" />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Member Payment</h3>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.75rem', fontSize: '0.95rem' }}>Accept contributions to reduce individual debt scores.</p>
            <button className="btn-primary" style={{ marginTop: '2rem', padding: '0.75rem 2rem' }} onClick={() => setIsPaymentModalOpen(true)}>
              Record Payment
            </button>
          </motion.div>
        </div>

        <HistoryLog bills={bills} payments={payments} members={members} />

        <AddBillModal 
          isOpen={isBillModalOpen} 
          onClose={() => setIsBillModalOpen(false)} 
          onAdd={handleAddBill} 
          members={members} 
        />
        <AddPaymentModal 
          isOpen={isPaymentModalOpen} 
          onClose={() => setIsPaymentModalOpen(false)} 
          onAdd={handleAddPayment} 
          members={members} 
        />
        <ManageMembersModal 
          isOpen={isManageMembersOpen} 
          onClose={() => setIsManageMembersOpen(false)} 
          members={members} 
          onAddMember={handleAddMember} 
          onRemoveMember={handleRemoveMember} 
        />

        <div className="no-print" style={{ display: 'flex', justifyContent: 'center', marginTop: '3rem' }}>
          <button 
            onClick={() => setIsManageMembersOpen(true)}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '0.6rem', 
              background: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)',
              padding: '0.8rem 2rem', borderRadius: '14px', color: 'var(--text-secondary)',
              cursor: 'pointer', transition: 'all 0.3s'
            }}
          >
            <Settings size={20} /> Manage Boarding Members
          </button>
        </div>

        <footer style={{ marginTop: '5rem', padding: '2rem', textAlign: 'center', borderTop: '1px solid var(--card-border)', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          &copy; 2026 SplitMate &bull; Premium Expense Tracking
        </footer>
      </div>

      <div className="print-only">
        <PrintReport 
          members={updatedMembers} 
          totalSpent={totalSpent} 
          resetDate={expenditureResetDate} 
          logo={logo} 
          bills={bills}
          payments={payments}
        />
      </div>
    </>
  );
}

export default App;
