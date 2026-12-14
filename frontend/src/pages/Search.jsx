import { useEffect, useState } from "react";
import api from "../api";
import { REGIONS } from "../regions";
import { whatsappLink } from "../utils";
import ReserveForm from "../components/ReserveForm";
import ReportForm from "../components/ReportForm";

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
  const [panel, setPanel] = useState(null); // { id, type: "reserve" | "report" }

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
    setPanel(null);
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

  function togglePanel(id, type) {
    setPanel(panel && panel.id === id && panel.type === type ? null : { id, type });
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

        {!searched && !error && (
          <p className="hint">Tapez un médicament ou choisissez une région pour commencer.</p>
        )}

        {searched && !error && <p className="count">{total} résultat(s)</p>}

        <ul className="results">
          {results.map((s) => {
            const p = s.pharmacy;
            const wa = whatsappLink(
              p.phone,
              `Bonjour, avez-vous ${s.medicine.name} ${s.medicine.dosage} en stock ?`
            );
            const hours =
              p.opening_time && p.closing_time
                ? `${p.opening_time.slice(0, 5)} – ${p.closing_time.slice(0, 5)}`
                : "";
            const isOpen = panel && panel.id === s.id;

            return (
              <li key={s.id} className="card">
                <div className="card-top">
                  <div>
                    <strong>{p.name}</strong>
                    <div className="muted">
                      {p.city}
                      {p.neighborhood && ` · ${p.neighborhood}`}
                      {p.is_on_duty && " · De garde"}
                    </div>
                    {(p.is_open_now !== null || hours) && (
                      <div className="muted small">
                        {p.is_open_now === true && <span className="open-now">Ouvert maintenant</span>}
                        {p.is_open_now === false && <span className="closed-now">Fermé actuellement</span>}
                        {hours && <span>{p.is_open_now !== null ? " · " : ""}{hours}</span>}
                      </div>
                    )}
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
                  {p.phone && (
                    <a className="call" href={`tel:${p.phone.replace(/\s/g, "")}`}>Appeler</a>
                  )}
                  {wa && (
                    <a className="call wa" href={wa} target="_blank" rel="noopener noreferrer">
                      WhatsApp
                    </a>
                  )}
                  <button className="btn" onClick={() => togglePanel(s.id, "reserve")}>
                    {isOpen && panel.type === "reserve" ? "Fermer" : "Réserver"}
                  </button>
                </div>
                <button className="report-link" onClick={() => togglePanel(s.id, "report")}>
                  Signaler une erreur
                </button>
                {isOpen && panel.type === "reserve" && <ReserveForm stock={s} />}
                {isOpen && panel.type === "report" && <ReportForm pharmacy={p} />}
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