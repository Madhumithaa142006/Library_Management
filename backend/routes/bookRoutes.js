const express = require("express");
const router = express.Router();
const Book = require("../models/Book"); // make sure path is correct

/* =========================
   CREATE BOOK
   ========================= */
router.post("/", async (req, res) => {
  try {
    const { title, author, category, publishedYear, availableCopies } = req.body;

    if (!title || !author || !category || !publishedYear || availableCopies == null) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (availableCopies < 0) {
      return res.status(400).json({ message: "Copies cannot be negative" });
    }

    const book = new Book({ title, author, category, publishedYear, availableCopies });
    await book.save();

    res.status(201).json({ message: "Book added successfully", book });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   READ ALL BOOKS
   ========================= */
router.get("/", async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   UPDATE BOOK COPIES
   ========================= */
router.put("/:id", async (req, res) => {
  try {
    const { change } = req.body;
    const changeNum = Number(change);

    if (isNaN(changeNum) || changeNum === 0) {
      return res.status(400).json({ message: "Invalid change value" });
    }

    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });

    if (book.availableCopies + changeNum < 0) {
      return res.status(400).json({ message: "Not enough copies available" });
    }

    book.availableCopies += changeNum;
    await book.save();

    res.json({ message: "Copies updated successfully", book });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   DELETE BOOK ONE COPY AT A TIME
   ========================= */
router.delete("/:id", async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });

    if (book.availableCopies > 1) {
      book.availableCopies -= 1;
      await book.save();
      return res.json({ message: "One copy removed", book });
    } else {
      await Book.findByIdAndDelete(req.params.id);
      return res.json({ message: "Last copy deleted, book removed from library" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router; // ✅ IMPORTANT: must export the router
