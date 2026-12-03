import { Link } from "react-router";

export default function BookCard({ book }) {
  return (
    <article className="book-card">
      <div className="book-cover">📖</div>
      <div className="book-info">
        <h3>{book.title}</h3>
        <p>By {book.author}</p>
        <p>{book.genre?.name || "Uncategorized"}</p>
        <Link to={`/books/${book.id}`}>View details →</Link>
      </div>
    </article>
  );
}
