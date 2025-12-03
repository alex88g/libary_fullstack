// library-backend/create-tables.js

require("dotenv").config();
const db = require("./db");

// Alla SQL-frågor i rätt ordning
const queries = [

  // Radera gamla tabeller
  `DROP TABLE IF EXISTS reviews`,
  `DROP TABLE IF EXISTS loans`,
  `DROP TABLE IF EXISTS books`,
  `DROP TABLE IF EXISTS users`,

  // Skapa USERS
  `CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    resetToken VARCHAR(255),
    resetTokenExpires DATETIME
  )`,

  // Skapa BOOKS
  `CREATE TABLE books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    publishedDate DATE,
    description TEXT,
    isbn VARCHAR(20) UNIQUE,
    publisher VARCHAR(255),
    genre VARCHAR(100),
    language VARCHAR(50),
    pages INT,
    coverUrl TEXT,
    loanPrice DECIMAL(6,2) DEFAULT 0.00,
    availability ENUM('tillgänglig', 'utlånad', 'reserverad') DEFAULT 'tillgänglig',
    format ENUM('inbunden', 'pocket', 'e-bok', 'ljudbok') DEFAULT 'inbunden',
    location VARCHAR(100),
    createdBy INT,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE SET NULL
  )`,

  // Skapa LOANS
  `CREATE TABLE loans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    bookId INT NOT NULL,
    loanDate DATE NOT NULL,
    dueDate DATE,
    renewedAt DATE,
    returnedAt DATE,
    price DECIMAL(6,2),
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (bookId) REFERENCES books(id) ON DELETE CASCADE
  )`,

  // Skapa REVIEWS
  `CREATE TABLE reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    bookId INT NOT NULL,
    userId INT NOT NULL,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (bookId) REFERENCES books(id) ON DELETE CASCADE,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
  )`,

  // Admin
  `INSERT INTO users (username, password, email, role)
   VALUES ('admin',
   '$2a$10$A2jkIUyoIduXcd3mEf1uceTQ.lB2F4yk4H5ZnaZtrLBQPg1a1m.kK',
   'admin@example.com', 'admin')`,

  // Testuser
  `INSERT INTO users (username, password, email, role)
   VALUES ('testuser',
   '$2a$10$A2jkIUyoIduXcd3mEf1uceTQ.lB2F4yk4H5ZnaZtrLBQPg1a1m.kK',
   'user@example.com', 'user')`,

  // SKAPA BÖCKER
  `INSERT INTO books (title, author, publishedDate, description, isbn, publisher, genre, language,
    pages, coverUrl, loanPrice, availability, format, location, createdBy)
    VALUES
    ('Sagan om ringen','J.R.R. Tolkien','1954-07-29','Första delen i den episka trilogin.',
    '9789113078977','Norstedts','Fantasy','Svenska',423,
    'https://dez1v4fbcawql.cloudfront.net/product_thumb/946/13992369/6784e078a932a.jpg',
    20.00,'tillgänglig','inbunden','F1',1),

    ('1984','George Orwell','1949-06-08','Dystopisk framtidsvision.',
    '9780451524935','Secker & Warburg','Dystopi','Engelska',328,
    'https://m.media-amazon.com/images/I/61HkdyBpKOL._SL1200_.jpg',
    15.00,'tillgänglig','pocket','F2',1),

    ('Den lille prinsen','Antoine de Saint Exupéry','1943-04-06','En filosofisk barnbok.',
    '9789174295062','Bonnier','Barn','Svenska',96,
    'https://m.media-amazon.com/images/I/710nS9M05SL._SL1500_.jpg',
    10.00,'tillgänglig','pocket','F3',1),

    ('Harry Potter och De vises sten','J.K. Rowling','1997-06-26',
    'Första boken om Harry Potter.',
    '9789129697706','Rabén & Sjögren','Fantasy','Svenska',309,
    'https://s1.adlibris.com/images/69655964/harry-potter-och-de-vises-sten.jpg',
    25.00,'tillgänglig','inbunden','F4',1),

    ('Fahrenheit 451','Ray Bradbury','1953-10-19',
    'Böcker är förbjudna i framtiden.',
    '9781451673319','Ballantine Books','Sci-fi','Engelska',194,
    'https://m.media-amazon.com/images/I/61sKsbPb5GL._SL1500_.jpg',
    12.00,'tillgänglig','e-bok','F5',1)
  `,

  // Testlån
  `INSERT INTO loans (userId, bookId, loanDate, dueDate, price)
   VALUES (2, 1, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 14 DAY), 59.00)`,

  // Recensioner
  `INSERT INTO reviews (bookId, userId, rating, comment)
   VALUES
   (1, 2, 5, 'En fantastisk värld och djup berättelse!'),
   (2, 2, 4, 'Tankeväckande och fortfarande aktuell.')
  `
];


// KÖR SQL-KODEN I ORDNING
const run = async () => {
  for (let q of queries) {
    try {
      console.log("Kör SQL:", q.substring(0, 40) + "...");
      await new Promise((resolve, reject) => {
        db.query(q, (err) => {
          if (err) return reject(err);
          resolve();
        });
      });
    } catch (err) {
      console.error("❌ SQL-fel:", err.message);
      process.exit();
    }
  }

  console.log("✅ Alla tabeller + testdata skapade!");
  db.end();
};

run();
