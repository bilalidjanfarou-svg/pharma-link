import { useEffect, useState } from "react";
import api from "../api";

const LABELS = { pending: "En attente", confirmed: "Confirmée", cancelled: "Annulée" };
const BADGES = { pending: "badge low", confirmed: "badge ok", cancelled: "badge off" };

export default function Reservations({ onChange }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  async function load() {
    try {
      const { data } = await api.get("/my-reservations/");
      setItems(data);
    } catch {
      setError("Impossible de charger les réservations.");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function setStatus(id, status) {
    setError("");
    try {
      await api.patch(`/my-reservations/${id}/`, { status });
      await load();
      if (onChange) onChange();
    } catch (err) {
      const d = err.response?.data;
      setError(Array.isArray(d) ? d[0] : d?.detail || "Action impossible.");
    }
  }

  return (
    <div>
      <h3 className="subtitle">Réservations ({items.length})</h3>
      {error && <p className="error">{error}</p>}
      <ul className="results">
        {items.map((r) => (
          <li key={r.id} className="card">
            <div className="card-top">
              <strong>{r.medicine_name} × {r.quantity}</strong>
              <span className={BADGES[r.status]}>{LABELS[r.status]}</span>
            </div>
            <div className="muted">
              {r.customer_name} ·{" "}
              <a href={`tel:${r.customer_phone}`}>{r.customer_phone}</a>
            </div>
            <div className="muted small">
              Reçue le {new Date(r.created_at).toLocaleString("fr-FR")}
            </div>
            {r.status === "pending" && (
              <div className="row">
                <button className="btn" onClick={() => setStatus(r.id, "confirmed")}>Confirmer</button>
                <button className="btn ghost" onClick={() => setStatus(r.id, "cancelled")}>Annuler</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}