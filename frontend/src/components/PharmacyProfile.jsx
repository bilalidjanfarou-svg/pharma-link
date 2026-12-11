import { useEffect, useState } from "react";
import api from "../api";

export default function PharmacyProfile() {
  const [pharmacy, setPharmacy] = useState(null);
  const [phone, setPhone] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/my-pharmacy/")
      .then(({ data }) => {
        setPharmacy(data);
        setPhone(data.phone);
        setNeighborhood(data.neighborhood);
      })
      .catch((err) =>
        setError(err.response?.data?.detail || "Impossible de charger votre pharmacie.")
      );
  }, []);

  async function save(changes) {
    setError("");
    setMessage("");
    try {
      const { data } = await api.patch("/my-pharmacy/", changes);
      setPharmacy(data);
      setMessage("Informations enregistrées.");
    } catch {
      setError("Enregistrement impossible.");
    }
  }

  if (!pharmacy) return error ? <p className="error">{error}</p> : null;

  return (
    <div className="card profile">
      <div className="card-top">
        <div>
          <strong>{pharmacy.name}</strong>
          <div className="muted">{pharmacy.city}</div>
        </div>
        <span className={pharmacy.is_on_duty ? "badge ok" : "badge off"}>
          {pharmacy.is_on_duty ? "De garde" : "Pas de garde"}
        </span>
      </div>

      <label className="switch">
        <input
          type="checkbox"
          checked={pharmacy.is_on_duty}
          onChange={(e) => save({ is_on_duty: e.target.checked })}
        />
        <span>Pharmacie de garde cette semaine</span>
      </label>

      {pharmacy.is_on_duty && pharmacy.duty_until && (
        <p className="muted small">
          Garde active jusqu'au {new Date(pharmacy.duty_until).toLocaleDateString("fr-FR")}.
        </p>
      )}

      <div className="row">
        <label>
          Téléphone
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+228 ..." />
        </label>
        <label>
          Localisation
          <input value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} />
        </label>
      </div>
      <button className="btn" onClick={() => save({ phone, neighborhood })}>
        Enregistrer
      </button>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
    </div>
  );
}