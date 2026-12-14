import { useEffect, useState } from "react";
import api from "../api";

export default function PharmacyProfile() {
  const [pharmacy, setPharmacy] = useState(null);
  const [phone, setPhone] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [opening, setOpening] = useState("");
  const [closing, setClosing] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function fill(data) {
    setPharmacy(data);
    setPhone(data.phone);
    setNeighborhood(data.neighborhood);
    setOpening((data.opening_time || "").slice(0, 5));
    setClosing((data.closing_time || "").slice(0, 5));
  }

  useEffect(() => {
    api
      .get("/my-pharmacy/")
      .then(({ data }) => fill(data))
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
      setError("Enregistrement impossible. Vérifiez les champs.");
    }
  }

  function saveAll() {
    save({
      phone,
      neighborhood,
      opening_time: opening || null,
      closing_time: closing || null,
    });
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

      <div className="row">
        <label>
          Ouverture
          <input type="time" value={opening} onChange={(e) => setOpening(e.target.value)} />
        </label>
        <label>
          Fermeture
          <input type="time" value={closing} onChange={(e) => setClosing(e.target.value)} />
        </label>
      </div>

      <label className="switch">
        <input
          type="checkbox"
          checked={pharmacy.open_sunday}
          onChange={(e) => save({ open_sunday: e.target.checked })}
        />
        <span>Ouverte le dimanche</span>
      </label>

      <button className="btn" onClick={saveAll}>Enregistrer</button>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
    </div>
  );
}