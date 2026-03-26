import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected Ready'))
  .catch(err => console.error('❌ MongoDB Connection Error:', err));

// Schemas
const MemberSchema = new mongoose.Schema({
  name: String,
  nickname: String,
  initialBalance: { type: Number, default: 0 }
});

const BillSchema = new mongoose.Schema({
  amount: Number,
  spenderId: String,
  description: String,
  attendees: [String],
  date: String,
  timestamp: String
});

const PaymentSchema = new mongoose.Schema({
  amount: Number,
  memberId: String,
  receiverId: String,
  date: String,
  timestamp: String
});

const SettingsSchema = new mongoose.Schema({
  expenditureResetDate: { type: String, default: '2000-01-01' }
});

const Member = mongoose.model('Member', MemberSchema);
const Bill = mongoose.model('Bill', BillSchema);
const Payment = mongoose.model('Payment', PaymentSchema);
const Settings = mongoose.model('Settings', SettingsSchema);

// Routes
app.get('/api/data', async (req, res) => {
  try {
    const [members, bills, payments, settings] = await Promise.all([
      Member.find(),
      Bill.find().sort({ date: -1 }),
      Payment.find().sort({ date: -1 }),
      Settings.findOne()
    ]);
    res.json({ members, bills, payments, settings: settings || { expenditureResetDate: '2000-01-01' } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/members', async (req, res) => {
  const member = new Member(req.body);
  await member.save();
  res.json(member);
});

app.delete('/api/members/:id', async (req, res) => {
  await Member.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

app.post('/api/bills', async (req, res) => {
  const bill = new Bill(req.body);
  await bill.save();
  res.json(bill);
});

app.post('/api/payments', async (req, res) => {
  const payment = new Payment(req.body);
  await payment.save();
  res.json(payment);
});

app.post('/api/settings/reset', async (req, res) => {
  const settings = await Settings.findOneAndUpdate({}, 
    { expenditureResetDate: req.body.date }, 
    { upsert: true, new: true }
  );
  res.json(settings);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
