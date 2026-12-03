import { Link } from "react-router";
import { useReadingList } from "../context/ReadingListContext";

export default function Navbar() {
  const { books } = useReadingList();
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("access_token")
      : null;

  return (
    <nav className="app-navbar">
      <Link to="/" className="nav-brand">Library System</Link>

      <div className="nav-links">
        <Link to="/">Catalog</Link>
        <span>Reading list: {books.length}</span>
        <Link to="/space-booking">Book a space</Link>
        {token ? (
          <button
            onClick={() => {
              localStorage.removeItem("access_token");
              window.location.href = "/login";
            }}
          >
            Logout
          </button>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
