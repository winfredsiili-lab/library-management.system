import { Link } from "react-router";
import { useReadingList } from "../context/ReadingListContext";

export default function BookCard({ book }) {
  const { books, addBook, removeBook } = useReadingList();
  const saved = books.some((item) => item.id === book.id);

  return (
    <article className="book-card">
      <div className="book-cover">📖</div>
      <div className="book-info">
        <h3>{book.title}</h3>
        <p>By {book.author}</p>
        <p>{book.genre?.name || "Uncategorized"}</p>
        <Link to={`/books/${book.id}`}>View details →</Link>
        <button
          type="button"
          onClick={() => saved ? removeBook(book.id) : addBook(book)}
        >
          {saved ? "Remove from reading list" : "Add to reading list"}
        </button>
      </div>
    </article>
  );
}
