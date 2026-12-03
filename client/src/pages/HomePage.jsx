import { useCallback, useEffect, useState } from "react";
import SearchBar from "../components/SearchBar";
import GenreFilter from "../components/GenreFilter";
import BookGrid from "../components/BookGrid";
import "../catalog.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [genreId, setGenreId] = useState("");
  const [genres, setGenres] = useState([]);
  const [sortBy, setSortBy] = useState("title");

  const handleSearch = useCallback((value) => setSearch(value), []);

  useEffect(() => {
    fetch(`${API}/genres`)
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load genres");
        return response.json();
      })
      .then((data) => setGenres(Array.isArray(data) ? data : data.data || []))
      .catch((err) => console.error(err));
  }, []);

  return (
    <main className="catalog-container">
      <header className="catalog-header">
        <h1>Library Catalog</h1>
        <p>Discover and explore books in our collection.</p>
      </header>

      <section className="catalog-controls">
        <SearchBar onSearch={handleSearch} />
        <GenreFilter genres={genres} value={genreId} onChange={setGenreId} />
        <select
          className="catalog-input"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort books"
        >
          <option value="title">Sort by title</option>
          <option value="author">Sort by author</option>
        </select>
      </section>

      <BookGrid search={search} genreId={genreId} sortBy={sortBy} />
    </main>
  );
}
