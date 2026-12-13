import { useEffect, useState } from "react";
import api from "../api";
import { REGIONS } from "../regions";
import { whatsappLink } from "../utils";
import ReserveForm from "../components/ReserveForm";
import HowItWorks from "../components/HowItWorks";
import StatsStrip from "../components/StatsStrip";

export default function Search() {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("");
  const [city, setCity] = useState("");
  const [duty, setDuty] = useState(false);
  const [cheap, setCheap] = useState(false);
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reservingId, setReservingId] = useState(null);

  const cities = REGIONS.find((r) => r.id === region)?.cities ?? [];

  function buildParams(pageNumber) {
    const params = { page: pageNumber };
    if (query.trim()) params.search = query.trim();
    if (region) params.pharmacy__region = region;
    if (city) params.pharmacy__city = city;
    if (duty) params.pharmacy__is_on_duty = true;
    if (cheap) params.ordering = "price_fcfa,id";
    return params;
  }

  async function fetchPage(pageNumber, replace) {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/stocks/", { params: buildParams(pageNumber) });
      setResults((prev) => (replace ? data.results : [...prev, ...data.results]));
      setTotal(data.count);
      setPage(pageNumber);
      setSearched(true);
    } catch {
      setError("Impossible de contacter le serveur. Vérifiez que le backend est lancé.");
    } finally {
      setLoading(false);
    }
  }

  function runSearch() {
    if (!query.trim() && !region && !duty) {
      setResults([]);
      setTotal(0);
      setSearched(false);
      return;
    }
    setReservingId(null);
    fetchPage(1, true);
  }

  // Relance la recherche quand un filtre change
  useEffect(() => {
    runSearch();
  }, [region, city, duty, cheap]);

  function handleSubmit(e) {
    e.preventDefault();
    runSearch();
  }

  function chooseRegion(id) {
    setRegion(id);
    setCity("");
  }

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <p className="eyebrow">Annuaire des pharmacies du Togo</p>
          <h2 className="hero-title">Trouvez votre médicament en quelques secondes.</h2>
          <p className="hero-sub">
            Cherchez un médicament, choisissez votre région, et voyez quelles pharmacies
            l'ont en stock, à quel prix.
          </p>
          <form onSubmit={handleSubmit} className="search-row">
            <input
              type="text"
              aria-label="Nom du médicament"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ex. paracétamol, amoxicilline..."
            />
            <button type="submit" disabled={loading}>
              {loading ? "..." : "Chercher"}
            </button>
          </form>
        </div>
      </section>

      <StatsStrip />

      <div className="container section">
        <div className="filters">
          <div className="filter-group">
            <div className="filter-label">Région</div>
            <div className="chips">
              <button
                type="button"
                className={region === "" ? "chip active" : "chip"}
                onClick={() => chooseRegion("")}
              >
                Tout le Togo
              </button>
              {REGIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={region === r.id ? "chip active" : "chip"}
                  onClick={() => chooseRegion(r.id)}
                >
                  {r.name}
                </button>
              ))}
            </div>
          </div>

          {region && (
            <div className="filter-group">
              <div className="filter-label">Ville</div>
              <select className="select" value={city} onChange={(e) => setCity(e.target.value)}>
                <option value="">Toutes les villes</option>
                {cities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          )}

          <div className="filter-group">
            <div className="filter-label">Options</div>
            <div className="chips">
              <button
                type="button"
                className={duty ? "chip active" : "chip"}
                aria-pressed={duty}
                onClick={() => setDuty(!duty)}
              >
                De garde
              </button>
              <button
                type="button"
                className={cheap ? "chip active" : "chip"}
                aria-pressed={cheap}
                onClick={() => setCheap(!cheap)}
              >
                Moins cher
              </button>
            </div>
          </div>
        </div>

        <p className="muted small demo-note">
          Stocks et prix : données de démonstration, à confirmer auprès de la pharmacie.
        </p>

        {error && <p className="error">{error}</p>}

        {!searched && !error && <HowItWorks />}

        {searched && !error && <p className="count">{total} résultat(s)</p>}

        <ul className="results">
          {results.map((s) => {
            const wa = whatsappLink(
              s.pharmacy.phone,
              `Bonjour, avez-vous ${s.medicine.name} ${s.medicine.dosage} en stock ?`
            );
            return (
              <li key={s.id} className="card">
                <div className="card-top">
                  <div>
                    <strong>{s.pharmacy.name}</strong>
                    <div className="muted">
                      {s.pharmacy.city}
                      {s.pharmacy.neighborhood && ` · ${s.pharmacy.neighborhood}`}
                      {s.pharmacy.is_on_duty && " · De garde"}
                    </div>
                  </div>
                  <span className={s.quantity < 5 ? "badge low" : "badge ok"}>
                    {s.quantity < 5 ? "Stock faible" : "En stock"}
                  </span>
                </div>
                <div className="muted">
                  {s.medicine.name} {s.medicine.dosage}
                </div>
                <div className="card-mid">
                  <span className="price">
                    {Number(s.price_fcfa).toLocaleString("fr-FR")} FCFA
                  </span>
                  <span className="muted small">
                    Mis à jour le {new Date(s.updated_at).toLocaleDateString("fr-FR")}
                  </span>
                </div>
                <div className="card-actions">
                  {s.pharmacy.phone && (
                    <a className="call" href={`tel:${s.pharmacy.phone.replace(/\s/g, "")}`}>
                      Appeler
                    </a>
                  )}
                  {wa && (
                    <a className="call wa" href={wa} target="_blank" rel="noopener noreferrer">
                      WhatsApp
                    </a>
                  )}
                  <button
                    className="btn"
                    onClick={() => setReservingId(reservingId === s.id ? null : s.id)}
                  >
                    {reservingId === s.id ? "Fermer" : "Réserver"}
                  </button>
                </div>
                {reservingId === s.id && <ReserveForm stock={s} />}
              </li>
            );
          })}
        </ul>

        {results.length < total && (
          <button className="more" disabled={loading} onClick={() => fetchPage(page + 1, false)}>
            {loading ? "Chargement..." : "Voir plus de résultats"}
          </button>
        )}
      </div>
    </>
  );
}