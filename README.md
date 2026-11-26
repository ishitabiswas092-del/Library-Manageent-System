# Library-Manageent-System
Library Management System

Built in HTML, CSS and JavaScript, this interactive web-based system enables both Students and Librarians to manage a college library. Additional functionality includes: automatic calculation of late fees, control of number of items on loan and utilisation of browsers ‘localStorage’.

Features

Student
Book search and display – search for books from 11 different departments. Search options include books by title, author, department and/or availability.
Issue/Return – issue books which are currently available for a default 14 day loan. Likewise, return can be undertaken from the student interface.

Single book renewal – where there is no outstanding fee, extend a students loan for a further 7 days for a single book, if it is not already overdue.
Loan and Fee Display – instantly shows a students current loans, due dates and late fees. Furthermore, there is an interactive version of the Library Rulebook. Books on loan to other students are shown as Unavailable.
Librarian
Non-scrolling navigation tabs – navigate between Books Catalogue, Issued Books, Students & Fees and + Add Book.
Catalogue update – add books to, or delete books from, the catalogue (for any department).
Issue/Return – issue available books to suitable students and re-issue books which have been returned.
Student and Fee management – analyse data for all current loans. Furthermore, analyse student loan numbers, number of days books are late and student fees. Fees can then be ‘Mark paid’ so that students can recommence loan activity.
Day increment function – the ‘Simulate +1 Day’ button enables live viewing of how late fees are automatically generated.
Library Rules and Application
Maximum 3 books can be on loan to a student at one time.
Standard loan length = 14 days.
One loan extension (+7 days) can be granted for a single book if it is not overdue and there are no outstanding fees.
Late fees are charged at a rate of ₹5 per book per day. These are automatically generated using ISO date format (YYYY-MM-DD) to establish when books become overdue.
Students cannot issue or renew books if they have outstanding fees (≥ ₹1). This must be resolved by a Librarian.

Demo login details

Role	ID	Password	Comments
Student	S1001-S1010	read123	S1001 has a new account. S1003 and S1008 already have sample over-due loans in place to enable assessment of fee application.
Librarian	T2001-T2005	teach123	Has complete access to catalogue, issue, return and fee management functionality.

Project Structure

```text
city-college-library/
├── index.html   # Login screen, Student/Librarian dashboards, and modals
├── style.css    # Dark theme UI, responsive grids, sticky tables, and status badges
├── script.js    # Authentication, 220-book catalogue, fine engine, and localStorage sync
└── README.md    # Project documentation
