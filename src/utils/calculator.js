/**
 * Calculate the balance for each member based on daily bills and individual payments.
 * 
 * @param {Array} members List of members [{ id, name, initialBalance }]
 * @param {Array} bills List of daily bills [{ id, amount, attendees: [memberId], date }]
 * @param {Array} payments List of payments [{ id, memberId, amount, date }]
 * @returns {Array} Updated members with calculated balances
 */
export const calculateBalances = (members, bills, payments) => {
  // Initialize user balances with their initial balance
  const memberBalances = members.reduce((acc, member) => {
    acc[member.id] = {
      ...member,
      balance: member.initialBalance || 0,
      totalSpent: 0,
      totalPaid: 0
    };
    return acc;
  }, {});

  // Process Bills:
  // 1. Add full amount to Spender (they are "out of pocket")
  // 2. Subtract shares from Attendees (they "owe" the spender)
  bills.forEach(bill => {
    const attendeeCount = bill.attendees.length;
    if (attendeeCount === 0) return;

    // Credit the Spender
    if (memberBalances[bill.spenderId]) {
      memberBalances[bill.spenderId].balance += bill.amount;
      memberBalances[bill.spenderId].totalPaid += bill.amount; // Contributed to group
    }

    // Debt the Attendees
    const totalAmountCents = Math.round(bill.amount * 100);
    const sharePerPersonCents = Math.floor(totalAmountCents / attendeeCount);
    const remainderCents = totalAmountCents % attendeeCount;

    bill.attendees.forEach((memberId, index) => {
      if (memberBalances[memberId]) {
        const finalShareCents = sharePerPersonCents + (index < remainderCents ? 1 : 0);
        const finalShare = finalShareCents / 100;
        
        memberBalances[memberId].balance -= finalShare;
        memberBalances[memberId].totalSpent += finalShare;
      }
    });
  });

  // Process Payments (Settlements):
  // 1. From Payer (reduces their debt)
  // 2. To Receiver (reduces their credit)
  payments.forEach(payment => {
    // Payer gives money (balance improves)
    if (memberBalances[payment.memberId]) {
      memberBalances[payment.memberId].balance += payment.amount;
      memberBalances[payment.memberId].totalPaid += payment.amount;
    }
    // Receiver gets money (balance decreases because they were "paid back")
    if (memberBalances[payment.receiverId]) {
      memberBalances[payment.receiverId].balance -= payment.amount;
      // We don't necessarily update totalPaid for receiver as it was a reimbursement
    }
  });

  return Object.values(memberBalances).sort((a, b) => a.balance - b.balance);
};
