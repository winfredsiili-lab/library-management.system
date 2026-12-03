import { createContext, useContext, useEffect, useReducer } from "react";

const ReadingListContext = createContext(null);
const STORAGE_KEY = "readingList";

export function readingListReducer(state, action) {
  switch (action.type) {
    case "ADD_BOOK":
      return state.some((book) => book.id === action.payload.id)
        ? state
        : [...state, action.payload];

    case "REMOVE_BOOK":
      return state.filter((book) => book.id !== action.payload);

    case "CLEAR_LIST":
      return [];

    default:
      return state;
  }
}

function getInitialList() {
  if (typeof window === "undefined") return [];

  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

export function ReadingListProvider({ children }) {
  const [books, dispatch] = useReducer(
    readingListReducer,
    [],
    getInitialList
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  }, [books]);

  const addBook = (book) =>
    dispatch({ type: "ADD_BOOK", payload: book });

  const removeBook = (id) =>
    dispatch({ type: "REMOVE_BOOK", payload: id });

  const clearList = () =>
    dispatch({ type: "CLEAR_LIST" });

  return (
    <ReadingListContext.Provider
      value={{ books, addBook, removeBook, clearList }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);

  if (!context) {
    throw new Error("useReadingList must be used within ReadingListProvider");
  }

  return context;
}
