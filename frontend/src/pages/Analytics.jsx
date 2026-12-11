import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import api from "../api";

const GREEN = "#0B7A55";
const DARK = "#0B3D2E";
const AMBER = "#E0A100";
const GREY = "#B8C4BF";
const STATUS_COLORS = { "En attente": AMBER, "Confirmée": GREEN, "Annulée": GREY };
const fmt = (n) => Number(n).toLocaleString("fr-FR");
const tick = { fontSize: 12, fill: "#4B5B55" };

function Kpi({ label, value, dark }) {
  return (
    <div className={dark ? "kpi dark" : "kpi"}>
      <div className="kpi-value">{value}</div>
      <div className="kpi-label">{label}</div>
    </div>
  );
}

function ChartCard({ title, wide, children }) {
  return (
    <div className={wide ? "chart-card span" : "chart-card"}>
      <h3 className="chart-title">{title}</h3>
      <div className="chart-body">{children}</div>
    </div>
  );
}

export default function Analytics() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/analytics/")
      .then((r) => setData(r.data))
      .catch(() => setError("Impossible de charger les statistiques."));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="hint">Chargement...</p>;

  const { kpis } = data;

  return (
    <section>
      <h2 className="title">Analyses du réseau</h2>

      <div className="kpis">
        <Kpi label="Pharmacies" value={fmt(kpis.pharmacies)} />
        <Kpi label="Villes couvertes" value={fmt(kpis.cities)} />
        <Kpi label="Médicaments référencés" value={fmt(kpis.medicines)} />
        <Kpi label="Produits disponibles" value={fmt(kpis.available)} />
        <Kpi label="Réservations" value={fmt(kpis.reservations)} />
        <Kpi label="Valeur des réservations confirmées (FCFA)" value={fmt(kpis.confirmed_value)} dark />
      </div>

      <div className="charts">
        <ChartCard title="Disponibilité des stocks par région">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.by_region}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="region" tick={tick} />
              <YAxis tick={tick} />
              <Tooltip />
              <Legend />
              <Bar dataKey="ok" name="En stock" stackId="s" fill={GREEN} />
              <Bar dataKey="low" name="Stock faible" stackId="s" fill={AMBER} />
              <Bar dataKey="out" name="Rupture" stackId="s" fill={GREY} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Pharmacies par région">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.by_region}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="region" tick={tick} />
              <YAxis allowDecimals={false} tick={tick} />
              <Tooltip />
              <Bar dataKey="pharmacies" name="Pharmacies" fill={DARK} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Médicaments les plus disponibles (nb de pharmacies)">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.top_medicines} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={tick} />
              <YAxis type="category" dataKey="medicine" width={130} tick={tick} />
              <Tooltip />
              <Bar dataKey="pharmacies" name="Pharmacies" fill={GREEN} radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Prix moyen par médicament (FCFA)">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.top_medicines} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tick={tick} />
              <YAxis type="category" dataKey="medicine" width={130} tick={tick} />
              <Tooltip formatter={(v) => `${fmt(v)} FCFA`} />
              <Bar dataKey="avg_price" name="Prix moyen" fill={DARK} radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Réservations sur 30 jours" wide>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.reservations_by_day}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" tick={tick} interval={3} />
              <YAxis allowDecimals={false} tick={tick} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="count"
                name="Réservations"
                stroke={GREEN}
                strokeWidth={2}
                fill={GREEN}
                fillOpacity={0.15}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Statut des réservations">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data.reservations_by_status}
                dataKey="count"
                nameKey="status"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={2}
              >
                {data.reservations_by_status.map((s) => (
                  <Cell key={s.status} fill={STATUS_COLORS[s.status] || GREY} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Médicaments les plus réservés (quantité)">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.top_reserved} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={tick} />
              <YAxis type="category" dataKey="medicine" width={130} tick={tick} />
              <Tooltip />
              <Bar dataKey="quantity" name="Quantité réservée" fill={AMBER} radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <p className="muted small note">
        Liste des pharmacies réelle. Stocks, prix et réservations : données de démonstration.
      </p>
    </section>
  );
}