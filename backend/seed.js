const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const FAQ = require('./models/FAQ');
const ChatMessage = require('./models/ChatMessage');

dotenv.config();

const sampleFaqs = [
  {
    question: 'What are the college library timings during regular and exam weeks?',
    answer:
      'The Central Library is open Monday to Saturday from 8:00 AM to 8:00 PM. During end-semester exam weeks, it remains open until 11:00 PM including Sundays.',
    category: 'Library',
    tags: ['library', 'timings', 'exams'],
  },
  {
    question: 'How do I pay my semester tuition fees online?',
    answer:
      'Log in to the Student ERP portal, navigate to Finance > Fee Payment, select the current semester, and pay via UPI, net banking, or debit/credit card.',
    category: 'Fees',
    tags: ['fees', 'payment', 'erp', 'tuition'],
  },
  {
    question: 'What is the hostel curfew time for students?',
    answer:
      'Hostel gates close at 10:00 PM on weekdays and 10:30 PM on weekends. Late entry requires prior approval from the hostel warden.',
    category: 'Hostel',
    tags: ['hostel', 'curfew', 'warden'],
  },
  {
    question: 'What is the minimum attendance requirement to appear in semester exams?',
    answer:
      'Students must maintain at least 75% attendance in each course to be eligible for end-semester examinations.',
    category: 'Exams',
    tags: ['attendance', 'exams', 'eligibility'],
  },
  {
    question: 'How can I apply for a bonafide certificate?',
    answer:
      'Submit a request under Student Services > Certificates in the campus portal. Digital bonafide certificates are issued within 2 working days.',
    category: 'General',
    tags: ['bonafide', 'certificate', 'documents'],
  },
];

async function seed() {
  await connectDB();

  await Promise.all([User.deleteMany({}), FAQ.deleteMany({}), ChatMessage.deleteMany({})]);

  const admin = await User.create({
    name: 'Campus Admin',
    email: 'admin@campus.edu',
    password: 'Password123!',
    role: 'admin',
  });

  const student = await User.create({
    name: 'Aarav Student',
    email: 'student@campus.edu',
    password: 'Password123!',
    role: 'student',
  });

  await FAQ.insertMany(sampleFaqs.map((faq) => ({ ...faq, createdBy: admin._id })));

  console.log('Seeded users:');
  console.log(`  Admin:   ${admin.email} / Password123!`);
  console.log(`  Student: ${student.email} / Password123!`);
  console.log(`Seeded ${sampleFaqs.length} campus FAQs.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
