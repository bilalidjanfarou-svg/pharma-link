import { useEffect, useState } from "react";
import api from "../api";

export default function StatsStrip() {
  const [kpis, setKpis] = useState(null);

  useEffect(() => {
    api
      .get("/analytics/")
      .then(({ data }) => setKpis(data.kpis))
      .catch(() => {});
  }, []);

  const items = kpis
    ? [
        { value: kpis.pharmacies, label: "pharmacies référencées" },
        { value: kpis.cities, label: "villes couvertes" },
        { value: 5, label: "régions du Togo" },
        { value: kpis.medicines, label: "médicaments suivis" },
      ]
    : [];

  return (
    <div className="stats">
      <div className="container stats-inner">
        {items.map((it) => (
          <div key={it.label}>
            <div className="stat-value">{Number(it.value).toLocaleString("fr-FR")}</div>
            <div className="stat-label">{it.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}