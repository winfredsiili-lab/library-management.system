import { useState } from "react";
import ProtectedRoute from "../components/ProtectedRoute";

export default function SpaceBookingPage() {
  const [space, setSpace] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    if (endTime <= startTime) {
      setMessage("End time must be later than start time.");
      return;
    }

    setMessage(
      "Your booking details are ready. Booking submission requires a space-booking API endpoint, which is not currently present in the backend."
    );
  }

  return (
    <ProtectedRoute>
      <main className="auth-container">
        <h1>Book a Library Space</h1>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="space">Select a space</label>
          <select id="space" value={space} onChange={(e) => setSpace(e.target.value)} required>
            <option value="">Choose a space</option>
            <option value="Study Room">Study Room</option>
            <option value="Discussion Room">Discussion Room</option>
            <option value="Reading Room">Reading Room</option>
          </select>

          <label htmlFor="date">Date</label>
          <input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toISOString().split("T")[0]} required />

          <label htmlFor="startTime">Start time</label>
          <input id="startTime" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />

          <label htmlFor="endTime">End time</label>
          <input id="endTime" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />

          <button type="submit">Review booking</button>
          {message && <p>{message}</p>}
        </form>
      </main>
    </ProtectedRoute>
  );
}
