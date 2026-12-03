import { useEffect, useState } from "react";
import BookCard from "./BookCard";

const API = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function BookGrid({ search, genreId, sortBy }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadBooks() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (genreId) params.set("genreId", genreId);
        params.set("limit", "100");

        const response = await fetch(
          `${API}/books?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) throw new Error("Unable to load books.");

        const result = await response.json();
        setBooks(Array.isArray(result) ? result : result.data || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadBooks();
    return () => controller.abort();
  }, [search, genreId]);

  const sortedBooks = [...books].sort((a, b) =>
    (a[sortBy] || "").localeCompare(b[sortBy] || "")
  );

  if (loading) return <p>Loading books...</p>;
  if (error) return <p className="error-message">{error}</p>;
  if (!books.length) return <p>No books found. Try another search.</p>;

  return (
    <div className="book-grid">
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
