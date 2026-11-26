// LIBRARY POLICY CONSTANTS
const MAX_BOOKS_PER_STUDENT = 3;
const LOAN_DAYS = 14;
const RENEWAL_DAYS = 7;
const FINE_PER_OVERDUE_DAY = 5; // ₹5 per day late

// DATE UTILITIES (ISO YYYY-MM-DD for accurate overdue math)
function getISODateOffset(daysFromToday) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + daysFromToday);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDaysToISODate(isoDate, daysToAdd) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + daysToAdd);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function getOverdueDays(isoDueDate) {
  if (!isoDueDate) return 0;
  const [y, m, d] = isoDueDate.split("-").map(Number);
  const due = new Date(y, m - 1, d);
  due.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffMs = today - due;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
}

// AUTOMATIC OVERDUE FINE ENGINE (₹5 per overdue day per book)
function calculateBookOverdueFine(book) {
  if (!book || !book.issuedTo || !book.dueDate) return 0;
  const overdueDays = getOverdueDays(book.dueDate);
  return overdueDays * FINE_PER_OVERDUE_DAY;
}

function recalculateAllOverdueFines() {
  students.forEach((student) => {
    const activeBooks = books.filter((b) => b.issuedTo === student.id);
    const liveOverdueFine = activeBooks.reduce(
      (sum, book) => sum + calculateBookOverdueFine(book),
      0
    );
    student.liveOverdueFine = liveOverdueFine;
    student.totalFineDue = (student.pastUnpaidFine || 0) + liveOverdueFine;
  });
}

// LIBRARIAN TEST HELPER: Advance clock by 1 day
function simulateNextDay() {
  books.forEach((book) => {
    if (book.issuedTo && book.dueDate) {
      book.dueDate = addDaysToISODate(book.dueDate, -1);
    }
  });
  recalculateAllOverdueFines();
  saveState();
  renderDashboard();
}

// DEMO USERS (10 Students + 5 Librarians)
const USERS = {
  student: [
    { id: "S1001", password: "read123", name: "Aisha Khan", pastUnpaidFine: 0, finesPaid: 0 },
    { id: "S1002", password: "read123", name: "Rohan Das", pastUnpaidFine: 0, finesPaid: 0 },
    { id: "S1003", password: "read123", name: "Ananya Chatterjee", pastUnpaidFine: 0, finesPaid: 0 },
    { id: "S1004", password: "read123", name: "Vikramaditya Nair", pastUnpaidFine: 0, finesPaid: 50 },
    { id: "S1005", password: "read123", name: "Priya Sharma", pastUnpaidFine: 0, finesPaid: 0 },
    { id: "S1006", password: "read123", name: "Arjun Mukherjee", pastUnpaidFine: 15, finesPaid: 30 },
    { id: "S1007", password: "read123", name: "Sneha Kulkarni", pastUnpaidFine: 0, finesPaid: 0 },
    { id: "S1008", password: "read123", name: "Kabir Verma", pastUnpaidFine: 10, finesPaid: 10 },
    { id: "S1009", password: "read123", name: "Meera Iyer", pastUnpaidFine: 0, finesPaid: 0 },
    { id: "S1010", password: "read123", name: "Siddharth Bose", pastUnpaidFine: 0, finesPaid: 25 }
  ],
  librarian: [
    { id: "T2001", password: "teach123", name: "Mr. Sen" },
    { id: "T2002", password: "teach123", name: "Dr. Nandini Roy" },
    { id: "T2003", password: "teach123", name: "Prof. Rajeshwar Rao" },
    { id: "T2004", password: "teach123", name: "Ms. Kavita Menon" },
    { id: "T2005", password: "teach123", name: "Dr. Debashish Ghosh" }
  ]
};

// 220 BOOKS (EXACTLY 20 BOOKS PER DEPARTMENT, SORTED BY DEPARTMENT & TITLE)
const INITIAL_BOOKS = [
  // ================= 1. ARTS (20) =================
  { id: 101, title: "Art and Illusion", author: "E. H. Gombrich", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 102, title: "Art as Experience", author: "John Dewey", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 103, title: "Art Through the Ages", author: "Fred S. Kleiner", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 104, title: "Camera Lucida", author: "Roland Barthes", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 105, title: "Color and Light", author: "James Gurney", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 106, title: "Concerning the Spiritual in Art", author: "Wassily Kandinsky", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 107, title: "Drawing on the Right Side of the Brain", author: "Betty Edwards", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 108, title: "History of Beauty", author: "Umberto Eco", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 109, title: "History of Modern Art", author: "H. H. Arnason", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 110, title: "Indian Art", author: "Partha Mitter", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 111, title: "Interaction of Color", author: "Josef Albers", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 112, title: "Lives of the Artists", author: "Giorgio Vasari", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 113, title: "Modern Architecture: A Critical History", author: "Kenneth Frampton", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 114, title: "On Photography", author: "Susan Sontag", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 115, title: "Principles of Art History", author: "Heinrich Wölfflin", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 116, title: "The Lives of Indian Images", author: "Richard H. Davis", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 117, title: "The Story of Art", author: "E. H. Gombrich", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 118, title: "The Work of Art in the Age of Mechanical Reproduction", author: "Walter Benjamin", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 119, title: "Understanding Comics", author: "Scott McCloud", department: "Arts", issuedTo: null, dueDate: null, renewed: false },
  { id: 120, title: "Ways of Seeing", author: "John Berger", department: "Arts", issuedTo: null, dueDate: null, renewed: false },

  // ================= 2. BIOLOGY (20) =================
  { id: 201, title: "Animal Physiology", author: "Richard W. Hill", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 202, title: "Biology of Plants", author: "Peter H. Raven", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 203, title: "Biostatistics", author: "Wayne W. Daniel", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 204, title: "Brock Biology of Microorganisms", author: "Michael T. Madigan", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 205, title: "Campbell Biology", author: "Lisa A. Urry et al.", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 206, title: "Conservation Biology for All", author: "Navjot S. Sodhi", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 207, title: "Developmental Biology", author: "Scott F. Gilbert", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 208, title: "Ecology: Concepts and Applications", author: "Manuel C. Molles", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 209, title: "Essential Cell Biology", author: "Bruce Alberts", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 210, title: "Evolutionary Analysis", author: "Jon C. Herron", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 211, title: "Genes XI", author: "Benjamin Lewin", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 212, title: "Genetics: A Conceptual Approach", author: "Benjamin A. Pierce", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 213, title: "Guyton and Hall Textbook of Medical Physiology", author: "John E. Hall", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 214, title: "Kuby Immunology", author: "Jenni Punt et al.", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 215, title: "Molecular Biology of the Cell", author: "Bruce Alberts", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 216, title: "On the Origin of Species", author: "Charles Darwin", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 217, title: "Plant Physiology and Development", author: "Lincoln Taiz", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 218, title: "Prescott's Microbiology", author: "Joanne Willey", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 219, title: "Principles of Neural Science", author: "Eric R. Kandel", department: "Biology", issuedTo: null, dueDate: null, renewed: false },
  { id: 220, title: "The Selfish Gene", author: "Richard Dawkins", department: "Biology", issuedTo: null, dueDate: null, renewed: false },

  // ================= 3. CHEMISTRY (20) =================
  { id: 301, title: "Advanced Organic Chemistry Part A", author: "Francis A. Carey", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 302, title: "Advanced Organic Chemistry Part B", author: "Richard J. Sundberg", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 303, title: "Analytical Chemistry", author: "Gary D. Christian", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 304, title: "Chemical Applications of Group Theory", author: "F. Albert Cotton", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 305, title: "Concise Inorganic Chemistry", author: "J. D. Lee", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 306, title: "Elements of Physical Chemistry", author: "Peter Atkins", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 307, title: "Fundamentals of Analytical Chemistry", author: "Douglas A. Skoog", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 308, title: "Fundamentals of Molecular Spectroscopy", author: "Colin N. Banwell", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 309, title: "Green Chemistry: Theory and Practice", author: "Paul T. Anastas", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 310, title: "Inorganic Chemistry", author: "Gary L. Miessler", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 311, title: "Inorganic Chemistry: Principles of Structure", author: "James E. Huheey", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 312, title: "Introduction to Polymer Chemistry", author: "Charles E. Carraher", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 313, title: "Lehninger Principles of Biochemistry", author: "David L. Nelson", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 314, title: "March's Advanced Organic Chemistry", author: "Michael B. Smith", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 315, title: "Modern Electrochemistry", author: "John O'M. Bockris", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 316, title: "Organic Chemistry (Clayden)", author: "Jonathan Clayden", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 317, title: "Organic Chemistry (Morrison & Boyd)", author: "Morrison and Boyd", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 318, title: "Physical Chemistry", author: "Peter Atkins", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 319, title: "Quantum Chemistry", author: "Ira N. Levine", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },
  { id: 320, title: "Spectrometric Identification of Organic Compounds", author: "Robert M. Silverstein", department: "Chemistry", issuedTo: null, dueDate: null, renewed: false },

  // ================= 4. COMMERCE (20) =================
  { id: 401, title: "Advanced Accountancy", author: "M. C. Shukla", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 402, title: "Auditing and Assurance Standards", author: "Aruna Jha", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 403, title: "Banking Theory and Practice", author: "K. C. Shekhar", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 404, title: "Business Communication", author: "Meenakshi Raman", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 405, title: "Business Law", author: "N. D. Kapoor", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 406, title: "Business Organisation and Management", author: "C. B. Gupta", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 407, title: "Company Law", author: "Avtar Singh", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 408, title: "Consumer Behavior", author: "Leon G. Schiffman", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 409, title: "Corporate Accounting", author: "S. N. Maheshwari", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 410, title: "Cost Accounting", author: "M. N. Arora", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 411, title: "Double Entry Book Keeping", author: "T. S. Grewal", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 412, title: "E-Commerce: Business, Technology, Society", author: "Kenneth C. Laudon", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 413, title: "Entrepreneurship Development", author: "S. S. Khanka", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 414, title: "Financial Accounting", author: "P. C. Tulsian", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 415, title: "Financial Management", author: "I. M. Pandey", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 416, title: "Human Resource Management", author: "Gary Dessler", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 417, title: "Income Tax Law and Practice", author: "V. K. Singhania", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 418, title: "International Business", author: "Charles W. L. Hill", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 419, title: "Management Accounting", author: "M. Y. Khan and P. K. Jain", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },
  { id: 420, title: "Principles of Marketing", author: "Philip Kotler", department: "Commerce", issuedTo: null, dueDate: null, renewed: false },

  // ================= 5. COMPUTER SCIENCE (20) =================
  { id: 501, title: "Algorithm Design", author: "Jon Kleinberg and Éva Tardos", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 502, title: "Artificial Intelligence: A Modern Approach", author: "Stuart Russell and Peter Norvig", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 503, title: "Clean Code", author: "Robert C. Martin", department: "Computer Science", issuedTo: "S1003", dueDate: getISODateOffset(-4), renewed: false },
  { id: 504, title: "Code Complete", author: "Steve McConnell", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 505, title: "Compilers: Principles, Techniques, and Tools", author: "Alfred V. Aho", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 506, title: "Computer Architecture: A Quantitative Approach", author: "John L. Hennessy", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 507, title: "Computer Networking: A Top-Down Approach", author: "James F. Kurose", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 508, title: "Computer Organization and Design", author: "David A. Patterson", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 509, title: "Cracking the Coding Interview", author: "Gayle Laakmann McDowell", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 510, title: "Database System Concepts", author: "Abraham Silberschatz", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 511, title: "Deep Learning", author: "Ian Goodfellow", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 512, title: "Design Patterns", author: "Erich Gamma et al.", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 513, title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 514, title: "Discrete Mathematics and Its Applications", author: "Kenneth H. Rosen", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 515, title: "Introduction to Algorithms", author: "Thomas H. Cormen et al.", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 516, title: "Introduction to the Theory of Computation", author: "Michael Sipser", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 517, title: "Operating System Concepts", author: "Abraham Silberschatz", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 518, title: "Pattern Recognition and Machine Learning", author: "Christopher M. Bishop", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 519, title: "Structure and Interpretation of Computer Programs", author: "Harold Abelson", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 520, title: "The C Programming Language", author: "Kernighan and Ritchie", department: "Computer Science", issuedTo: null, dueDate: null, renewed: false },

  // ================= 6. ECONOMICS (20) =================
  { id: 601, title: "An Uncertain Glory: India and Its Contradictions", author: "Jean Drèze and Amartya Sen", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 602, title: "Basic Econometrics", author: "Damodar N. Gujarati", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 603, title: "Capital in the Twenty-First Century", author: "Thomas Piketty", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 604, title: "Development as Freedom", author: "Amartya Sen", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 605, title: "Economic Development", author: "Michael P. Todaro", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 606, title: "Freakonomics", author: "Steven D. Levitt", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 607, title: "Good Economics for Hard Times", author: "Abhijit V. Banerjee", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 608, title: "Indian Economy", author: "Ramesh Singh", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 609, title: "Intermediate Microeconomics", author: "Hal R. Varian", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 610, title: "International Economics", author: "Paul R. Krugman", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 611, title: "Macroeconomics", author: "Rudiger Dornbusch", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 612, title: "Microeconomic Theory", author: "Andreu Mas-Colell", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 613, title: "Monetary Economics", author: "Carl E. Walsh", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 614, title: "Nudge", author: "Richard H. Thaler", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 615, title: "Poor Economics", author: "Abhijit V. Banerjee and Esther Duflo", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 616, title: "Principles of Economics", author: "N. Gregory Mankiw", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 617, title: "Public Finance and Public Policy", author: "Jonathan Gruber", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 618, title: "The General Theory of Employment, Interest and Money", author: "John Maynard Keynes", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 619, title: "The Wealth of Nations", author: "Adam Smith", department: "Economics", issuedTo: null, dueDate: null, renewed: false },
  { id: 620, title: "Thinking, Fast and Slow", author: "Daniel Kahneman", department: "Economics", issuedTo: null, dueDate: null, renewed: false },

  // ================= 7. ENGINEERING (20) =================
  { id: 701, title: "Automatic Control Systems", author: "Benjamin C. Kuo", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 702, title: "Basic Electrical Engineering", author: "D. C. Kulshreshtha", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 703, title: "Communication Systems", author: "Simon Haykin", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 704, title: "Control Systems Engineering", author: "Norman S. Nise", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 705, title: "Digital Design", author: "M. Morris Mano", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 706, title: "Digital Signal Processing", author: "John G. Proakis", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 707, title: "Electric Machinery", author: "A. E. Fitzgerald", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 708, title: "Electronic Devices and Circuit Theory", author: "Robert L. Boylestad", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 709, title: "Engineering Mechanics", author: "J. L. Meriam", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 710, title: "Engineering Thermodynamics", author: "P. K. Nag", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 711, title: "Fluid Mechanics", author: "Frank M. White", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 712, title: "Fundamentals of Electric Circuits", author: "Alexander and Sadiku", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 713, title: "Heat and Mass Transfer", author: "Yunus A. Çengel", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 714, title: "Manufacturing Engineering and Technology", author: "Serope Kalpakjian", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 715, title: "Materials Science and Engineering", author: "William D. Callister", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 716, title: "Microelectronic Circuits", author: "Adel S. Sedra", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 717, title: "Power System Analysis", author: "Hadi Saadat", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 718, title: "Shigley's Mechanical Engineering Design", author: "Richard G. Budynas", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 719, title: "Signals and Systems", author: "Alan V. Oppenheim", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },
  { id: 720, title: "Strength of Materials", author: "R. K. Bansal", department: "Engineering", issuedTo: null, dueDate: null, renewed: false },

  // ================= 8. HISTORY (20) =================
  { id: 801, title: "A History of Ancient and Early Medieval India", author: "Upinder Singh", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 802, title: "A People's History of the United States", author: "Howard Zinn", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 803, title: "Age of Extremes", author: "Eric Hobsbawm", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 804, title: "Ashoka and the Decline of the Mauryas", author: "Romila Thapar", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 805, title: "Early India", author: "Romila Thapar", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 806, title: "Freedom at Midnight", author: "Larry Collins and Dominique Lapierre", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 807, title: "From Plassey to Partition", author: "Sekhar Bandyopadhyay", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 808, title: "Guns, Germs, and Steel", author: "Jared Diamond", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 809, title: "India After Gandhi", author: "Ramachandra Guha", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 810, title: "India's Struggle for Independence", author: "Bipan Chandra", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 811, title: "Medieval India", author: "Satish Chandra", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 812, title: "Modern India: 1885–1947", author: "Sumit Sarkar", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 813, title: "Sapiens", author: "Yuval Noah Harari", department: "History", issuedTo: "S1008", dueDate: getISODateOffset(-6), renewed: false },
  { id: 814, title: "The Age of Revolution", author: "Eric Hobsbawm", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 815, title: "The Argumentative Indian", author: "Amartya Sen", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 816, title: "The Discovery of India", author: "Jawaharlal Nehru", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 817, title: "The Mughal Empire", author: "John F. Richards", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 818, title: "The Rise and Fall of the Third Reich", author: "William L. Shirer", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 819, title: "The Silk Roads", author: "Peter Frankopan", department: "History", issuedTo: null, dueDate: null, renewed: false },
  { id: 820, title: "The Wonder That Was India", author: "A. L. Basham", department: "History", issuedTo: null, dueDate: null, renewed: false },

  // ================= 9. LITERATURE (20) =================
  { id: 901, title: "1984", author: "George Orwell", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 902, title: "A Suitable Boy", author: "Vikram Seth", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 903, title: "Animal Farm", author: "George Orwell", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 904, title: "Crime and Punishment", author: "Fyodor Dostoevsky", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 905, title: "Gitanjali", author: "Rabindranath Tagore", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 906, title: "Gora", author: "Rabindranath Tagore", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 907, title: "Hamlet", author: "William Shakespeare", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 908, title: "Jane Eyre", author: "Charlotte Brontë", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 909, title: "Macbeth", author: "William Shakespeare", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 910, title: "Malgudi Days", author: "R. K. Narayan", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 911, title: "Midnight's Children", author: "Salman Rushdie", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 912, title: "One Hundred Years of Solitude", author: "Gabriel García Márquez", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 913, title: "Pather Panchali", author: "Bibhutibhushan Bandyopadhyay", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 914, title: "Pride and Prejudice", author: "Jane Austen", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 915, title: "The God of Small Things", author: "Arundhati Roy", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 916, title: "The Great Gatsby", author: "F. Scott Fitzgerald", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 917, title: "The Guide", author: "R. K. Narayan", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 918, title: "The Home and the World", author: "Rabindranath Tagore", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 919, title: "To Kill a Mockingbird", author: "Harper Lee", department: "Literature", issuedTo: null, dueDate: null, renewed: false },
  { id: 920, title: "Train to Pakistan", author: "Khushwant Singh", department: "Literature", issuedTo: null, dueDate: null, renewed: false },

  // ================= 10. PHYSICS (20) =================
  { id: 1001, title: "A Brief History of Time", author: "Stephen Hawking", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1002, title: "Classical Electrodynamics", author: "John David Jackson", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1003, title: "Classical Mechanics", author: "Herbert Goldstein", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1004, title: "Concepts of Modern Physics", author: "Arthur Beiser", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1005, title: "Concepts of Physics", author: "H. C. Verma", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1006, title: "Fundamentals of Physics", author: "Halliday and Resnick", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1007, title: "Introduction to Electrodynamics", author: "David J. Griffiths", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1008, title: "Introduction to Elementary Particles", author: "David J. Griffiths", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1009, title: "Introduction to Quantum Mechanics", author: "David J. Griffiths", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1010, title: "Introduction to Solid State Physics", author: "Charles Kittel", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1011, title: "Mathematical Methods for Physicists", author: "George B. Arfken", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1012, title: "Modern Quantum Mechanics", author: "J. J. Sakurai", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1013, title: "Optics (Ghatak)", author: "Ajoy Ghatak", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1014, title: "Optics (Hecht)", author: "Eugene Hecht", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1015, title: "Principles of Quantum Mechanics", author: "R. Shankar", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1016, title: "Problems in General Physics", author: "I. E. Irodov", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1017, title: "Statistical Mechanics", author: "R. K. Pathria", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1018, title: "The Feynman Lectures on Physics", author: "Richard P. Feynman", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1019, title: "The Principles of Quantum Mechanics", author: "P. A. M. Dirac", department: "Physics", issuedTo: null, dueDate: null, renewed: false },
  { id: 1020, title: "Thermal Physics", author: "Charles Kittel", department: "Physics", issuedTo: null, dueDate: null, renewed: false },

  // ================= 11. SCIENCE (20) =================
  { id: 1101, title: "A Short History of Nearly Everything", author: "Bill Bryson", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1102, title: "Astrophysics for People in a Hurry", author: "Neil deGrasse Tyson", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1103, title: "Chaos: Making a New Science", author: "James Gleick", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1104, title: "Cosmos", author: "Carl Sagan", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1105, title: "Gödel, Escher, Bach", author: "Douglas R. Hofstadter", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1106, title: "Higher Engineering Mathematics", author: "B. S. Grewal", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1107, title: "Ignited Minds", author: "A. P. J. Abdul Kalam", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1108, title: "Linear Algebra Done Right", author: "Sheldon Axler", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1109, title: "Pale Blue Dot", author: "Carl Sagan", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1110, title: "Principles of Mathematical Analysis", author: "Walter Rudin", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1111, title: "Silent Spring", author: "Rachel Carson", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1112, title: "The Blind Watchmaker", author: "Richard Dawkins", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1113, title: "The Demon-Haunted World", author: "Carl Sagan", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1114, title: "The Double Helix", author: "James D. Watson", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1115, title: "The Elegant Universe", author: "Brian Greene", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1116, title: "The Emperor of All Maladies", author: "Siddhartha Mukherjee", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1117, title: "The Gene: An Intimate History", author: "Siddhartha Mukherjee", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1118, title: "The Man Who Knew Infinity", author: "Robert Kanigel", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1119, title: "The Structure of Scientific Revolutions", author: "Thomas S. Kuhn", department: "Science", issuedTo: null, dueDate: null, renewed: false },
  { id: 1120, title: "Wings of Fire", author: "A. P. J. Abdul Kalam", department: "Science", issuedTo: null, dueDate: null, renewed: false }
];

// STATE & AUTO-SYNC STORAGE
const BOOKS_STORAGE_KEY = "ccl_books_v4";
const STUDENTS_STORAGE_KEY = "ccl_students_v4";

let selectedRole = "student";
let currentUser = null;
let pendingIssueBookId = null;
let activeLibrarianTab = "books";

const savedBooks = JSON.parse(localStorage.getItem(BOOKS_STORAGE_KEY)) || [];
const customBooks = savedBooks.filter((sb) => !INITIAL_BOOKS.some((ib) => ib.id === sb.id));
let books = [
  ...INITIAL_BOOKS.map((defaultBook) => {
    const existing = savedBooks.find((b) => b.id === defaultBook.id);
    return existing ? existing : defaultBook;
  }),
  ...customBooks
];

const savedStudents = JSON.parse(localStorage.getItem(STUDENTS_STORAGE_KEY)) || [];
let students = USERS.student.map((defaultStudent) => {
  const existing = savedStudents.find((s) => s.id === defaultStudent.id);
  return existing ? existing : defaultStudent;
});

function saveState() {
  localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(books));
  localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(students));
}

recalculateAllOverdueFines();
saveState();

// FINE & ELIGIBILITY HELPERS
function getStudentLiveOverdueFine(studentId) {
  return books
    .filter((b) => b.issuedTo === studentId)
    .reduce((sum, b) => sum + calculateBookOverdueFine(b), 0);
}

function getStudentTotalFineDue(studentId) {
  const student = students.find((s) => s.id === studentId);
  if (!student) return 0;
  return (student.pastUnpaidFine || 0) + getStudentLiveOverdueFine(studentId);
}

function getStudentEligibility(studentId) {
  const issuedCount = books.filter((b) => b.issuedTo === studentId).length;
  const totalFine = getStudentTotalFineDue(studentId);

  if (totalFine > 0) {
    return {
      allowed: false,
      reason: `Unpaid fine of ₹${totalFine}. Clear your fine with the Librarian before issuing or renewing books.`
    };
  }
  if (issuedCount >= MAX_BOOKS_PER_STUDENT) {
    return {
      allowed: false,
      reason: `Borrowing limit reached (${MAX_BOOKS_PER_STUDENT}/${MAX_BOOKS_PER_STUDENT} books issued). Return a book to issue another.`
    };
  }
  return { allowed: true, reason: "" };
}

// LOGIN CONTROLS
function selectRole(role) {
  selectedRole = role;
  document.getElementById("role-student").classList.toggle("active", role === "student");
  document.getElementById("role-librarian").classList.toggle("active", role === "librarian");
  document.getElementById("id-label").textContent = role === "student" ? "Student ID" : "Librarian ID";
  document.getElementById("user-id").placeholder = role === "student" ? "e.g. S1001" : "e.g. T2001";
  document.getElementById("login-error").textContent = "";
}

function togglePassword() {
  const pwdInput = document.getElementById("user-password");
  const toggleBtn = document.getElementById("toggle-pwd");
  if (pwdInput.type === "password") {
    pwdInput.type = "text";
    toggleBtn.textContent = "Hide";
  } else {
    pwdInput.type = "password";
    toggleBtn.textContent = "Show";
  }
}

function handleLogin(e) {
  e.preventDefault();
  const idInput = document.getElementById("user-id").value.trim().toUpperCase();
  const pwdInput = document.getElementById("user-password").value;

  const pool = selectedRole === "student" ? students : USERS.librarian;
  const user = pool.find((u) => u.id === idInput && u.password === pwdInput);

  if (!user) {
    document.getElementById("login-error").textContent = "Invalid ID or password for the selected role.";
    return;
  }

  recalculateAllOverdueFines();
  currentUser = { ...user, role: selectedRole };
  document.getElementById("login-view").classList.add("hidden");
  document.getElementById("dashboard-view").classList.remove("hidden");

  const roleLabel = selectedRole === "student" ? "Student" : "Librarian";
  document.getElementById("current-user-label").textContent = `${currentUser.name} (${roleLabel})`;

  const isLibrarian = selectedRole === "librarian";

  document.querySelectorAll(".stat-card").forEach((card) => {
    card.classList.toggle("clickable", isLibrarian);
  });

  document.getElementById("status-filter").value = "ALL";
  document.getElementById("dept-filter").value = "ALL";
  document.getElementById("search-input").value = "";

  if (isLibrarian) {
    document.getElementById("policy-banner").classList.add("hidden");
    document.getElementById("librarian-tabs").classList.remove("hidden");
    document.getElementById("student-issued-section").classList.add("hidden");
    document.getElementById("stat-issued-label").textContent = "Total issued";
    document.getElementById("stat-fine-label").textContent = "Total fines due";
    switchLibrarianTab("books");
  } else {
    document.getElementById("librarian-tabs").classList.add("hidden");
    document.getElementById("add-book-section").classList.add("hidden");
    document.getElementById("librarian-issued-section").classList.add("hidden");
    document.getElementById("students-section").classList.add("hidden");
    document.getElementById("student-issued-section").classList.remove("hidden");
    document.getElementById("books-catalogue-section").classList.remove("hidden");
    document.getElementById("stat-issued-label").textContent = `Your issued (Max ${MAX_BOOKS_PER_STUDENT})`;
    document.getElementById("stat-fine-label").textContent = "Your fine due";
    renderDashboard();
  }
}

function signOut() {
  currentUser = null;
  document.getElementById("login-form").reset();
  document.getElementById("login-error").textContent = "";
  document.getElementById("dashboard-view").classList.add("hidden");
  document.getElementById("login-view").classList.remove("hidden");
}

// LIBRARIAN TAB NAVIGATION
function switchLibrarianTab(tabName) {
  activeLibrarianTab = tabName;

  document.getElementById("tab-books").classList.toggle("active", tabName === "books");
  document.getElementById("tab-issued").classList.toggle("active", tabName === "issued");
  document.getElementById("tab-students").classList.toggle("active", tabName === "students");
  document.getElementById("tab-add").classList.toggle("active", tabName === "add");

  document.getElementById("books-catalogue-section").classList.toggle("hidden", tabName !== "books");
  document.getElementById("librarian-issued-section").classList.toggle("hidden", tabName !== "issued");
  document.getElementById("students-section").classList.toggle("hidden", tabName !== "students");
  document.getElementById("add-book-section").classList.toggle("hidden", tabName !== "add");

  renderDashboard();
}

function handleStatClick(type) {
  if (!currentUser || currentUser.role !== "librarian") return;

  if (type === "total") {
    document.getElementById("status-filter").value = "ALL";
    switchLibrarianTab("books");
  } else if (type === "available") {
    document.getElementById("status-filter").value = "AVAILABLE";
    switchLibrarianTab("books");
  } else if (type === "issued") {
    switchLibrarianTab("issued");
  } else if (type === "fines") {
    switchLibrarianTab("students");
  }
}

// RENDER DASHBOARD
function renderDashboard() {
  recalculateAllOverdueFines();
  const isLibrarian = currentUser.role === "librarian";
  const selectedStatus = document.getElementById("status-filter").value;
  const selectedDept = document.getElementById("dept-filter").value;
  const query = document.getElementById("search-input").value.toLowerCase();

  const totalBooks = books.length;
  const totalIssuedCount = books.filter((b) => b.issuedTo !== null).length;
  const availableBooksCount = totalBooks - totalIssuedCount;

  document.getElementById("stat-total").textContent = totalBooks;
  document.getElementById("stat-available").textContent = availableBooksCount;

  let studentEligibility = { allowed: true, reason: "" };

  if (isLibrarian) {
    document.getElementById("stat-issued").textContent = totalIssuedCount;
    const totalFinesDue = students.reduce((sum, s) => sum + getStudentTotalFineDue(s.id), 0);
    document.getElementById("stat-fine").textContent = `₹${totalFinesDue}`;

    document.getElementById("badge-all-count").textContent = totalBooks;
    document.getElementById("badge-issued-count").textContent = totalIssuedCount;
    document.getElementById("badge-students-count").textContent = students.length;

    renderLibrarianIssuedTable();
    renderStudentsTable();
  } else {
    const myBooks = books.filter((b) => b.issuedTo === currentUser.id);
    const myTotalFine = getStudentTotalFineDue(currentUser.id);
    studentEligibility = getStudentEligibility(currentUser.id);

    document.getElementById("stat-issued").textContent = `${myBooks.length} / ${MAX_BOOKS_PER_STUDENT}`;
    document.getElementById("stat-fine").textContent = `₹${myTotalFine}`;

    const banner = document.getElementById("policy-banner");
    if (!studentEligibility.allowed) {
      banner.textContent = `Library Policy Notice: ${studentEligibility.reason}`;
      banner.classList.remove("hidden");
      banner.classList.toggle("warning", myTotalFine === 0);
    } else {
      banner.classList.add("hidden");
    }

    renderStudentIssuedTable(myBooks, myTotalFine);
  }

  // Filter & sort books by department, then title
  const filteredBooks = books
    .filter((b) => {
      const matchesStatus =
        selectedStatus === "ALL" ||
        (selectedStatus === "AVAILABLE" && b.issuedTo === null) ||
        (selectedStatus === "ISSUED" && b.issuedTo !== null);
      const matchesDept = selectedDept === "ALL" || b.department === selectedDept;
      const matchesSearch =
        b.title.toLowerCase().includes(query) ||
        b.author.toLowerCase().includes(query);
      return matchesStatus && matchesDept && matchesSearch;
    })
    .sort((a, b) => {
      const deptCompare = a.department.localeCompare(b.department);
      return deptCompare !== 0 ? deptCompare : a.title.localeCompare(b.title);
    });

  document.getElementById("books-heading").textContent =
    selectedDept === "ALL"
      ? `Books (${filteredBooks.length})`
      : `${selectedDept} Books (${filteredBooks.length})`;

  const tbody = document.getElementById("books-tbody");
  tbody.innerHTML = "";

  if (filteredBooks.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-row">No books found matching your filter.</td></tr>`;
    return;
  }

  filteredBooks.forEach((book) => {
    const tr = document.createElement("tr");
    const studentHolder = students.find((s) => s.id === book.issuedTo);

    let statusHtml = `<span class="badge-available">Available</span>`;
    let actionsHtml = "";

    if (book.issuedTo) {
      const overdueDays = getOverdueDays(book.dueDate);
      const bookFine = calculateBookOverdueFine(book);
      const displayDate = formatDisplayDate(book.dueDate);

      if (isLibrarian) {
        const holderLabel = studentHolder
          ? `${studentHolder.name} (${studentHolder.id})`
          : book.issuedTo;
        statusHtml =
          overdueDays > 0
            ? `<span class="badge-overdue">Overdue ${overdueDays}d (₹${bookFine}) • ${holderLabel}</span>`
            : `<span class="badge-issued">Issued to ${holderLabel}, due ${displayDate}</span>`;
        actionsHtml = `<button class="btn-sm btn-return" onclick="returnBook(${book.id})">Mark returned</button>`;
      } else if (book.issuedTo === currentUser.id) {
        statusHtml =
          overdueDays > 0
            ? `<span class="badge-overdue">Overdue by ${overdueDays} day(s) • ₹${bookFine} fine</span>`
            : `<span class="badge-issued">Issued to you, due ${displayDate}</span>`;
        actionsHtml = `<button class="btn-sm btn-return" onclick="returnBook(${book.id})">Return</button>`;
      } else {
        statusHtml = `<span class="badge-unavailable">Unavailable</span>`;
        actionsHtml = `<span style="color: var(--text-muted); font-size: 12px;">Issued out</span>`;
      }
    } else {
      if (isLibrarian) {
        actionsHtml = `
          <div class="action-stack">
            <button class="btn-sm btn-issue" onclick="openIssueModal(${book.id})">Issue</button>
            <button class="btn-sm btn-delete" onclick="deleteBook(${book.id})">Delete</button>
          </div>
        `;
      } else {
        const disabledAttr = studentEligibility.allowed ? "" : `disabled title="${studentEligibility.reason}"`;
        actionsHtml = `<button class="btn-sm btn-issue" onclick="issueToSelf(${book.id})" ${disabledAttr}>Issue to me</button>`;
      }
    }

    tr.innerHTML = `
      <td>${book.title}</td>
      <td>${book.author}</td>
      <td>${book.department}</td>
      <td>${statusHtml}</td>
      <td>${actionsHtml}</td>
    `;
    tbody.appendChild(tr);
  });
}

// STUDENT: RENDER MY ISSUED BOOKS WITH RENEWAL & OVERDUE FINE
function renderStudentIssuedTable(myBooks, myTotalFine) {
  document.getElementById("student-issued-heading").textContent =
    `Your Issued Books (${myBooks.length} / ${MAX_BOOKS_PER_STUDENT})`;
  const tbody = document.getElementById("student-issued-tbody");
  tbody.innerHTML = "";

  if (myBooks.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-row">You have not issued any books yet.</td></tr>`;
    return;
  }

  myBooks.forEach((book) => {
    const overdueDays = getOverdueDays(book.dueDate);
    const liveFine = calculateBookOverdueFine(book);
    const displayDate = formatDisplayDate(book.dueDate);

    const dueBadge =
      overdueDays > 0
        ? `<span class="badge-overdue">Due ${displayDate} (${overdueDays}d late)</span>`
        : `<span class="badge-issued">Due ${displayDate}${book.renewed ? " (Renewed)" : ""}</span>`;

    const fineCell =
      liveFine > 0
        ? `<span class="red"><strong>₹${liveFine}</strong></span>`
        : `<span style="color: var(--text-muted);">₹0</span>`;

    const canRenew = !book.renewed && overdueDays === 0 && myTotalFine === 0;
    let renewTitle = "Extend due date by 7 days";
    if (book.renewed) renewTitle = "Maximum 1 renewal already used";
    else if (overdueDays > 0 || myTotalFine > 0) renewTitle = "Cannot renew while fine is pending or book is overdue";

    const renewLabel = book.renewed ? "Renewed" : `Renew (+${RENEWAL_DAYS}d)`;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${book.title}</td>
      <td>${book.department}</td>
      <td>${dueBadge}</td>
      <td>${fineCell}</td>
      <td>
        <div class="action-stack">
          <button class="btn-sm btn-renew" onclick="renewBook(${book.id})" ${canRenew ? "" : "disabled"} title="${renewTitle}">
            ${renewLabel}
          </button>
          <button class="btn-sm btn-return" onclick="returnBook(${book.id})">Return</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// LIBRARIAN: RENDER CURRENTLY ISSUED BOOKS & STUDENT FINES
function renderLibrarianIssuedTable() {
  recalculateAllOverdueFines();
  const searchInput = document.getElementById("issued-search-input");
  const query = searchInput ? searchInput.value.toLowerCase() : "";

  const issuedBooks = books.filter((b) => {
    if (b.issuedTo === null) return false;
    const student = students.find((s) => s.id === b.issuedTo);
    const studentName = student ? student.name.toLowerCase() : "";
    const studentId = b.issuedTo.toLowerCase();
    return (
      b.title.toLowerCase().includes(query) ||
      studentName.includes(query) ||
      studentId.includes(query)
    );
  });

  document.getElementById("librarian-issued-heading").textContent = `Currently Issued Books (${issuedBooks.length})`;
  const tbody = document.getElementById("librarian-issued-tbody");
  tbody.innerHTML = "";

  if (issuedBooks.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-row">No issued books match your search.</td></tr>`;
    return;
  }

  issuedBooks.forEach((book) => {
    const student = students.find((s) => s.id === book.issuedTo);
    const studentName = student ? `${student.name} (${student.id})` : book.issuedTo;
    const overdueDays = getOverdueDays(book.dueDate);
    const bookFine = calculateBookOverdueFine(book);
    const totalStudentFine = getStudentTotalFineDue(book.issuedTo);
    const displayDate = formatDisplayDate(book.dueDate);

    const dueBadge =
      overdueDays > 0
        ? `<span class="badge-overdue">${displayDate} (${overdueDays}d overdue)</span>`
        : `<span class="badge-issued">${displayDate}</span>`;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${book.title}</td>
      <td>${book.department}</td>
      <td>${studentName}</td>
      <td>${dueBadge}</td>
      <td class="${bookFine > 0 ? "red" : ""}">₹${bookFine}</td>
      <td class="${totalStudentFine > 0 ? "red" : ""}"><strong>₹${totalStudentFine}</strong></td>
      <td><button class="btn-sm btn-return" onclick="returnBook(${book.id})">Mark returned</button></td>
    `;
    tbody.appendChild(tr);
  });
}

// LIBRARIAN: RENDER REGISTERED STUDENTS WITH ISSUED BOOK TITLES & FINES
function renderStudentsTable() {
  recalculateAllOverdueFines();
  const searchInput = document.getElementById("student-search-input");
  const query = searchInput ? searchInput.value.toLowerCase() : "";

  const filteredStudents = students.filter(
    (s) => s.name.toLowerCase().includes(query) || s.id.toLowerCase().includes(query)
  );

  document.getElementById("students-heading").textContent = `Students (${filteredStudents.length} of ${students.length} registered)`;
  const tbody = document.getElementById("students-tbody");
  tbody.innerHTML = "";

  if (filteredStudents.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-row">No students found.</td></tr>`;
    return;
  }

  filteredStudents.forEach((student) => {
    const studentBooks = books.filter((b) => b.issuedTo === student.id);
    const totalFineDue = getStudentTotalFineDue(student.id);
    const liveOverdueFine = getStudentLiveOverdueFine(student.id);

    const issuedSummary =
      studentBooks.length > 0
        ? `<strong>${studentBooks.length} / ${MAX_BOOKS_PER_STUDENT}</strong><div class="issued-list-note">${studentBooks.map((b) => b.title).join(", ")}</div>`
        : `0 / ${MAX_BOOKS_PER_STUDENT}`;

    const fineBreakdown =
      liveOverdueFine > 0 && student.pastUnpaidFine > 0
        ? `<div class="issued-list-note">(₹${liveOverdueFine} overdue + ₹${student.pastUnpaidFine} past)</div>`
        : liveOverdueFine > 0
        ? `<div class="issued-list-note">(active overdue)</div>`
        : "";

    const tr = document.createElement("tr");
    const updateCell =
      totalFineDue > 0
        ? `<button class="btn-sm btn-issue" onclick="clearFine('${student.id}')">Mark paid</button>`
        : `<span style="color: var(--text-muted);">No fine</span>`;

    tr.innerHTML = `
      <td>${student.id}</td>
      <td>${student.name}</td>
      <td>${issuedSummary}</td>
      <td class="${totalFineDue > 0 ? "red" : ""}">₹${totalFineDue}${fineBreakdown}</td>
      <td>₹${student.finesPaid}</td>
      <td>${updateCell}</td>
    `;
    tbody.appendChild(tr);
  });
}

// STUDENT & LIBRARIAN BOOK ACTIONS
function issueToSelf(bookId) {
  const eligibility = getStudentEligibility(currentUser.id);
  if (!eligibility.allowed) return;

  const book = books.find((b) => b.id === bookId);
  if (!book || book.issuedTo) return;

  book.issuedTo = currentUser.id;
  book.dueDate = getISODateOffset(LOAN_DAYS);
  book.renewed = false;
  saveState();
  renderDashboard();
}

function renewBook(bookId) {
  const book = books.find((b) => b.id === bookId);
  if (!book || book.issuedTo !== currentUser.id) return;

  const overdueDays = getOverdueDays(book.dueDate);
  const totalFine = getStudentTotalFineDue(currentUser.id);
  if (book.renewed || overdueDays > 0 || totalFine > 0) return;

  book.dueDate = addDaysToISODate(book.dueDate, RENEWAL_DAYS);
  book.renewed = true;
  saveState();
  renderDashboard();
}

function returnBook(bookId) {
  const book = books.find((b) => b.id === bookId);
  if (!book || !book.issuedTo) return;

  const accruedFine = calculateBookOverdueFine(book);
  if (accruedFine > 0) {
    const student = students.find((s) => s.id === book.issuedTo);
    if (student) {
      student.pastUnpaidFine = (student.pastUnpaidFine || 0) + accruedFine;
    }
  }

  book.issuedTo = null;
  book.dueDate = null;
  book.renewed = false;
  recalculateAllOverdueFines();
  saveState();
  renderDashboard();
}

// LIBRARIAN ACTIONS
function handleAddBook(e) {
  e.preventDefault();
  const title = document.getElementById("book-title").value.trim();
  const author = document.getElementById("book-author").value.trim();
  const department = document.getElementById("book-dept").value;

  if (!title || !author) return;

  const newBook = {
    id: Date.now(),
    title,
    author,
    department,
    issuedTo: null,
    dueDate: null,
    renewed: false
  };

  books.push(newBook);
  saveState();
  e.target.reset();
  switchLibrarianTab("books");
}

function deleteBook(bookId) {
  books = books.filter((b) => b.id !== bookId);
  saveState();
  renderDashboard();
}

function openIssueModal(bookId) {
  pendingIssueBookId = bookId;
  const book = books.find((b) => b.id === bookId);
  document.getElementById("modal-book-title").textContent = book.title;

  const select = document.getElementById("select-student");
  select.innerHTML = students
    .map((s) => {
      const count = books.filter((b) => b.issuedTo === s.id).length;
      const fine = getStudentTotalFineDue(s.id);
      const tag = fine > 0 ? ` — ₹${fine} fine due` : count >= MAX_BOOKS_PER_STUDENT ? ` — Limit ${count}/3` : ` — ${count}/3 books`;
      return `<option value="${s.id}">${s.name} (${s.id})${tag}</option>`;
    })
    .join("");

  validateModalStudent();
  document.getElementById("issue-modal").classList.remove("hidden");
}

function validateModalStudent() {
  const studentId = document.getElementById("select-student").value;
  const eligibility = getStudentEligibility(studentId);
  const warningEl = document.getElementById("modal-warning");
  const confirmBtn = document.getElementById("confirm-issue-btn");

  if (!eligibility.allowed) {
    warningEl.textContent = eligibility.reason;
    confirmBtn.disabled = true;
  } else {
    warningEl.textContent = "";
    confirmBtn.disabled = false;
  }
}

function closeModal() {
  pendingIssueBookId = null;
  document.getElementById("issue-modal").classList.add("hidden");
}

function confirmLibrarianIssue() {
  if (!pendingIssueBookId) return;
  const studentId = document.getElementById("select-student").value;
  const eligibility = getStudentEligibility(studentId);
  if (!eligibility.allowed) return;

  const book = books.find((b) => b.id === pendingIssueBookId);
  if (book) {
    book.issuedTo = studentId;
    book.dueDate = getISODateOffset(LOAN_DAYS);
    book.renewed = false;
    saveState();
  }

  closeModal();
  renderDashboard();
}

function clearFine(studentId) {
  const student = students.find((s) => s.id === studentId);
  if (!student) return;

  const totalDue = getStudentTotalFineDue(studentId);
  student.finesPaid += totalDue;
  student.pastUnpaidFine = 0;

  const todayISO = getISODateOffset(0);
  books.forEach((b) => {
    if (b.issuedTo === studentId && getOverdueDays(b.dueDate) > 0) {
      b.dueDate = todayISO;
    }
  });

  recalculateAllOverdueFines();
  saveState();
  renderDashboard();
}
function openRulebookModal() {
  document.getElementById("rulebook-modal").classList.remove("hidden");
}

function closeRulebookModal() {
  document.getElementById("rulebook-modal").classList.add("hidden");
}