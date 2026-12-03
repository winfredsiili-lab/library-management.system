export default function GenreFilter({ genres, value, onChange }) {
  return (
    <select
      className="catalog-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">All genres</option>
      {genres.map((genre) => (
        <option key={genre.id} value={genre.id}>
          {genre.name}
        </option>
      ))}
    </select>
  );
}
