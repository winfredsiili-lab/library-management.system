import { Outlet } from "react-router";
import Navbar from "./components/Navbar";
import { ReadingListProvider } from "./context/ReadingListContext";
import "./catalog.css";

export default function App() {
  return (
    <ReadingListProvider>
      <Navbar />
      <Outlet />
    </ReadingListProvider>
  );
}
