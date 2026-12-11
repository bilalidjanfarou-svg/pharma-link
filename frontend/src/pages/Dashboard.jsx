import { useEffect, useState } from "react";
import api from "../api";
import Reservations from "../components/Reservations";
import PharmacyProfile from "../components/PharmacyProfile";

function StockRow({ stock, onSave, onDelete }) {
  const [quantity, setQuantity] = useState(stock.quantity);
  const [price, setPrice] = useState(stock.price_fcfa);

  return (
    <li className="card">
      <strong>{stock.medicine_name}</strong>
      <div className="row">
        <label>
          Quantité
          <input type="number" min="0" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </label>
        <label>
          Prix (FCFA)
          <input type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} />
        </label>
      </div>
      <div className="row">
        <button
          className="btn"
          onClick={() => onSave(stock.id, { quantity: Number(quantity), price_fcfa: Number(price) })}
        >
          Enregistrer
        </button>
        <button className="btn ghost" onClick={() => onDelete(stock.id)}>
          Supprimer
        </button>
      </div>
    </li>
  );
}

export default function Dashboard({ onLogout }) {
  const [stocks, setStocks] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [form, setForm] = useState({ medicine: "", quantity: "", price_fcfa: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    try {
      const [s, m] = await Promise.all([api.get("/my-stock/"), api.get("/medicines/")]);
      setStocks(s.data);
      setMedicines(m.data);
    } catch (err) {
      if (err.response?.status === 401) onLogout();
      else setError("Impossible de charger les données.");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await api.post("/my-stock/", {
        medicine: Number(form.medicine),
        quantity: Number(form.quantity),
        price_fcfa: Number(form.price_fcfa),
      });
      setForm({ medicine: "", quantity: "", price_fcfa: "" });
      setMessage("Médicament ajouté.");
      load();
    } catch (err) {
      const d = err.response?.data;
      setError(Array.isArray(d) ? d[0] : d?.detail || "Ajout impossible. Vérifiez les champs.");
    }
  }

  async function handleSave(id, changes) {
    setError("");
    setMessage("");
    try {
      await api.patch(`/my-stock/${id}/`, changes);
      setMessage("Stock mis à jour.");
      load();
    } catch {
      setError("Mise à jour impossible.");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Supprimer ce médicament de votre stock ?")) return;
    setError("");
    setMessage("");
    try {
      await api.delete(`/my-stock/${id}/`);
      load();
    } catch {
      setError("Suppression impossible.");
    }
  }

  return (
    <section>
      <h2 className="title">Mon stock</h2>
       <Reservations onChange={load} />
       <PharmacyProfile />

      <form onSubmit={handleAdd} className="form">
        <label>
          Médicament
          <select
            required
            value={form.medicine}
            onChange={(e) => setForm({ ...form, medicine: e.target.value })}
          >
            <option value="">Choisir...</option>
            {medicines.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} {m.dosage}
              </option>
            ))}
          </select>
        </label>
        <div className="row">
          <label>
            Quantité
            <input
              type="number"
              min="0"
              required
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            />
          </label>
          <label>
            Prix (FCFA)
            <input
              type="number"
              min="0"
              required
              value={form.price_fcfa}
              onChange={(e) => setForm({ ...form, price_fcfa: e.target.value })}
            />
          </label>
        </div>
        <button className="btn" type="submit">Ajouter au stock</button>
      </form>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <h3 className="subtitle">Médicaments en stock ({stocks.length})</h3>
      <ul className="results">
        {stocks.map((s) => (
          <StockRow key={`${s.id}-${s.updated_at}`} stock={s} onSave={handleSave} onDelete={handleDelete} />
        ))}
      </ul>
    </section>
  );
}