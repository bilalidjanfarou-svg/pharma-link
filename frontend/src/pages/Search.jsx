import { useState } from "react";
import api from "../api";
import ReserveForm from "../components/ReserveForm";

const FILTERS = [
  { id: "all", label: "Tous" },
  { id: "duty", label: "De garde" },
  { id: "cheap", label: "Moins cher" },
];

export default function Search() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reservingId, setReservingId] = useState(null);

  async function runSearch(activeFilter) {
    if (!query.trim()) return;
    setLoading(true);
    setError("");

    const params = { search: query };
    if (activeFilter === "duty") params.pharmacy__is_on_duty = true;
    if (activeFilter === "cheap") params.ordering = "price_fcfa";

    try {
      const { data } = await api.get("/stocks/", { params });
      setResults(data);
      setSearched(true);
    } catch {
      setError("Impossible de contacter le serveur. Vérifiez que le backend est lancé.");
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    runSearch(filter);
  }

  function handleFilter(id) {
    setFilter(id);
    if (searched) runSearch(id);
  }

  return (
    <section>
      <h2 className="title">Votre médicament est en stock près de chez vous.</h2>

      <form onSubmit={handleSearch} className="search">
        <label htmlFor="q">Nom du médicament</label>
        <input
          id="q"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ex. paracétamol 500 mg"
        />
        <button type="submit" disabled={loading}>
          {loading ? "Recherche..." : "Rechercher"}
        </button>
      </form>

      <div className="chips">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={filter === f.id ? "chip active" : "chip"}
            aria-pressed={filter === f.id}
            onClick={() => handleFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}

      {searched && !error && (
        <p className="count">{results.length} pharmacie(s) ont ce produit</p>
      )}

      <ul className="results">
        {results.map((s) => (
          <li key={s.id} className="card">
            <div className="card-top">
              <div>
                <strong>{s.pharmacy.name}</strong>
                <div className="muted">
                  {s.pharmacy.neighborhood || s.pharmacy.city}
                  {s.pharmacy.is_on_duty && " · De garde"}
                </div>
              </div>
              <span className={s.quantity < 5 ? "badge low" : "badge ok"}>
                {s.quantity < 5 ? "Stock faible" : "En stock"}
              </span>
            </div>
            <div className="card-mid">
              <span className="price">
                {Number(s.price_fcfa).toLocaleString("fr-FR")} FCFA
              </span>
              <span className="muted small">
                Mis à jour le {new Date(s.updated_at).toLocaleString("fr-FR")}
              </span>
            </div>
            <div className="muted">
              {s.medicine.name} {s.medicine.dosage}
            </div>
            {s.pharmacy.phone && (
              <a className="call" href={`tel:${s.pharmacy.phone}`}>
                Appeler
              </a>
            )}
            <button
              className="btn"
              onClick={() => setReservingId(reservingId === s.id ? null : s.id)}
            >
              {reservingId === s.id ? "Fermer" : "Réserver"}
            </button>
            {reservingId === s.id && <ReserveForm stock={s} />}
          </li>
        ))}
      </ul>
    </section>
  );
}