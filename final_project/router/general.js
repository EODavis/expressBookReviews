const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const axios = require('axios');


public_users.post("/register", (req,res) => {
  //Write your code here
  const { username, password } = req.body;

  // Missing username and/or password
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  // Username already exists
  const userExists = users.some((user) => user.username === username);
  if (userExists) {
    return res.status(409).json({ message: "Username already exists" });
  }

  // Register the new user
  users.push({ username, password });
  return res.status(201).json({ message: "User successfully registered. Now you can login" });
});

// Get the book list available in the shop
public_users.get('/', function (req, res) {
    axios.get('http://localhost:5000/books')
      .then((response) => {
        return res.status(200).send(JSON.stringify(response.data, null, 4));
      })
      .catch((error) => {
        return res.status(500).json({ message: "Error fetching book list", error: error.message });
    });
});

// Plain data endpoint that Axios will call
public_users.get('/books/isbn/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    if (books[isbn]) {
      return res.status(200).json(books[isbn]);
    }
    return res.status(404).json({ message: "Book not found for ISBN: " + isbn });
});
  
// Get book details based on ISBN
public_users.get('/isbn/:isbn', async function (req, res) {
    const isbn = req.params.isbn;
    try {
      const response = await axios.get(`http://localhost:5000/books/isbn/${isbn}`);
      return res.status(200).send(JSON.stringify(response.data, null, 4));
    } catch (error) {
      if (error.response && error.response.status === 404) {
        return res.status(404).json({ message: "Book not found for ISBN: " + isbn });
      }
      return res.status(500).json({ message: "Error fetching book details", error: error.message });
    }
});
  
// Get book details based on author
public_users.get('/author/:author', function (req, res) {
    const author = req.params.author;
  
    axios.get(`http://localhost:5000/books/author/${encodeURIComponent(author)}`)
      .then((response) => {
        return res.status(200).send(JSON.stringify(response.data, null, 4));
      })
      .catch((error) => {
        if (error.response && error.response.status === 404) {
          return res.status(404).json({ message: "No books found for author: " + author });
        }
        return res.status(500).json({ message: "Error fetching books by author", error: error.message });
      });
  });

// Get all books based on title
public_users.get('/title/:title',function (req, res) {
  //Write your code here
  const title = req.params.title;

  // 1. Get all keys of the books object
  const keys = Object.keys(books);

  // 2. Iterate and match the author
  const matches = [];
  keys.forEach((key) => {
    if (books[key].title.toLowerCase() === title.toLowerCase()) {
      matches.push({ isbn: key, ...books[key] });
    }
  });

  if (matches.length > 0) {
    return res.status(200).json({ booksbytitle: matches });
  }
  return res.status(404).json({ message: "No books found with title: " + title });
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  //Write your code here
  const isbn = req.params.isbn;

  // 1. Get all keys of the books object
  const keys = Object.keys(books);

  if (books[isbn]) {
    return res.status(200).json(books[isbn].reviews);
  }
  return res.status(404).json({ message: "Book not found for ISBN: " + isbn });
});

module.exports.general = public_users;
