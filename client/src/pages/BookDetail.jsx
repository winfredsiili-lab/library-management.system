import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import "../catalog.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API}/books/${id}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Book not found.");
        return response.json();
      })
      .then(setBook)
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id]);

  if (loading) return <main className="catalog-container">Loading book...</main>;
  if (error) return <main className="catalog-container"><p className="error-message">{error}</p><Link to="/">Back to catalog</Link></main>;

  return (
    <main className="catalog-container">
      <Link to="/">← Back to catalog</Link>
      <article className="detail-card">
        <div className="detail-cover">📖</div>
        <div>
          <h1>{book.title}</h1>
          <p><strong>Author:</strong> {book.author}</p>
          <p><strong>Genre:</strong> {book.genre?.name || "Uncategorized"}</p>
          <p><strong>ISBN:</strong> {book.isbn || "Not provided"}</p>
          <p><strong>Published:</strong> {book.publishedYear || "Not provided"}</p>
          <p><strong>Total copies:</strong> {book.totalCopies}</p>
        </div>
      </article>
    </main>
  );
}
