import { useState } from "react";
import api from "../api";

export default function ReserveForm({ stock }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.post("/reservations/", {
        stock: stock.id,
        customer_name: name,
        customer_phone: phone,
        quantity: Number(quantity),
      });
      setDone(true);
    } catch (err) {
      const d = err.response?.data;
      const msg = d?.non_field_errors?.[0] || d?.customer_phone?.[0] || d?.customer_name?.[0];
      setError(msg || "Réservation impossible. Vérifiez les champs.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return <p className="success">Réservation envoyée. La pharmacie vous appellera au {phone}.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <label>
        Votre nom
        <input required value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label>
        Votre téléphone
        <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </label>
      <label>
        Quantité
        <input
          required
          type="number"
          min="1"
          max={stock.quantity}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />
      </label>
      <button className="btn" type="submit" disabled={loading}>
        {loading ? "Envoi..." : "Confirmer la réservation"}
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}