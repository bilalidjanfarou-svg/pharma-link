import { useState } from "react";
import api from "../api";

const REASONS = [
  ["phone", "Numéro de téléphone incorrect"],
  ["closed", "Pharmacie fermée ou introuvable"],
  ["location", "Localisation incorrecte"],
  ["stock", "Stock ou prix incorrect"],
  ["other", "Autre problème"],
];

export default function ReportForm({ pharmacy }) {
  const [reason, setReason] = useState("phone");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.post("/reports/", { pharmacy: pharmacy.id, reason, message });
      setDone(true);
    } catch (err) {
      setError(
        err.response?.status === 429
          ? "Trop de signalements envoyés. Réessayez plus tard."
          : "Envoi impossible. Réessayez."
      );
    } finally {
      setLoading(false);
    }
  }

  if (done) return <p className="success">Merci, votre signalement a bien été envoyé.</p>;

  return (
    <form onSubmit={handleSubmit} className="form">
      <label>
        Que faut-il corriger ?
        <select value={reason} onChange={(e) => setReason(e.target.value)}>
          {REASONS.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
      <label>
        Précisions (facultatif)
        <input value={message} maxLength={300} onChange={(e) => setMessage(e.target.value)} />
      </label>
      <button className="btn" type="submit" disabled={loading}>
        {loading ? "Envoi..." : "Envoyer le signalement"}
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}