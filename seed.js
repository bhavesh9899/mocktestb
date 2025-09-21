// seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const Question = require('./models/Question');

// ================== QUESTIONS ==================

// Quantitative Aptitude
const aptitude = [
  { text: "What is 42.84% of 210?", options: ["89.96","90","91.96","92.96"], correctIndex: 1 },
  { text: "What is 133.33% of 450?", options: ["599.98","600","603.33","620"], correctIndex: 1 },
  { text: "What is 116.66% of 1230?", options: ["1435","1450","1399.76","1414.41"], correctIndex: 0 },
  { text: "What is 41.66% of 1440?", options: ["600","599.90","590","580"], correctIndex: 0 },
  { text: "What is 237.5% of 960?", options: ["2280","2250","2350","2265"], correctIndex: 0 },
  { text: "John’s salary is 25% more than Martin’s salary. By what percent is Martin’s salary less than John’s?", options: ["20","25","23","22"], correctIndex: 0 },
  { text: "X is 40% of Y, Y is 70% of Z. Then X is what percent of Z? Also, by what percent is X less than Z?", options: ["30%, 70%","28%, 72%","25%, 75%","35%, 65%"], correctIndex: 1 },
  { text: "If 5% of A’s income = 15% of B’s income, and 10% of B’s income = 20% of C’s income. If C’s income is ₹100/day, what is the total per day income of A, B, and C?", options: ["₹900","₹1200","₹1250","₹1300"], correctIndex: 1 },
  { text: "If 15% of 45% of a number is 105.3, What is 24% of that number?", options: ["2800","2900","3000","3744"], correctIndex: 2 },
  { text: "What is 27% of 36 of (5/9) of 4500?", options: ["16200","18220","18225","24300"], correctIndex: 2 },
  { text: "65% of a number is more than its 36% by 58%. What is 23% of that number?", options: ["46","48","49.58","50.28"], correctIndex: 1 },
  { text: "40% of 60% of (3/5) of a number is 504. Find 25% of (2/5) of that number.", options: ["210","240","350","265"], correctIndex: 1 }
].map(q => ({ ...q, marks: 1, negativeMarks: 0.33, section: "Quantitative Aptitude" }));

// Reasoning
const reasoning = [
  { text: "If A is taller than B and B is taller than C, who is the shortest?", options: ["A", "B", "C", "Cannot determine"], correctIndex: 2 },
  { text: "Find the odd one out: Apple, Mango, Banana, Carrot", options: ["Apple", "Mango", "Banana", "Carrot"], correctIndex: 3 },
  { text: "If CAT = 24 and DOG = 26, what is BAT?", options: ["23", "24", "25", "26"], correctIndex: 0 },
].map(q => ({ ...q, marks: 1, negativeMarks: 0.33, section: "Reasoning" }));

// General Science
const science = [
  { text: "What is the chemical symbol of water?", options: ["O2", "H2O", "CO2", "NaCl"], correctIndex: 1 },
  { text: "Which planet is known as the Red Planet?", options: ["Earth", "Mars", "Venus", "Jupiter"], correctIndex: 1 },
  { text: "Which gas is most abundant in Earth's atmosphere?", options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], correctIndex: 1 },
].map(q => ({ ...q, marks: 1, negativeMarks: 0.33, section: "General Science" }));

// General Knowledge
const gk = [
  { text: "Who is known as the Father of the Nation in India?", options: ["Mahatma Gandhi", "Jawaharlal Nehru", "Subhas Chandra Bose", "Sardar Patel"], correctIndex: 0 },
  { text: "What is the capital of Gujarat?", options: ["Ahmedabad", "Gandhinagar", "Surat", "Vadodara"], correctIndex: 1 },
  { text: "Which is the national animal of India?", options: ["Lion", "Elephant", "Tiger", "Leopard"], correctIndex: 2 },
].map(q => ({ ...q, marks: 1, negativeMarks: 0.33, section: "General Knowledge" }));

// ================== SEED SCRIPT ==================
(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected");

    // Wipe all old questions
    await Question.deleteMany({});
    console.log("🗑️ Old questions deleted");

    // Insert new questions (all subjects)
    const allQuestions = [...aptitude, ...reasoning, ...science, ...gk];
    await Question.insertMany(allQuestions);
    console.log(`✅ Inserted ${allQuestions.length} questions`);

    process.exit(0);
  } catch (err) {
    console.error("❌ Error seeding data:", err);
    process.exit(1);
  }
})();