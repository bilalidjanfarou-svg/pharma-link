import HowItWorks from "../components/HowItWorks";
import StatsStrip from "../components/StatsStrip";

export default function About({ onNavigate, loggedIn }) {
  return (
    <>
      <section className="hero compact">
        <div className="container hero-inner">
          <p className="eyebrow">À propos</p>
          <h2 className="hero-title">Retrouver vite le bon médicament, près de chez vous.</h2>
        </div>
      </section>

      <StatsStrip />

      <div className="container section">
        <p className="about-lead">
          Pharma-Link aide les patients à trouver rapidement une pharmacie qui a le médicament
          dont ils ont besoin, et aide les pharmacies à se faire connaître, à gérer leur stock
          et à recevoir des réservations.
        </p>

        <div className="audience">
          <div className="card">
            <h3>Pour les patients</h3>
            <ul>
              <li>Recherche par médicament, région et ville</li>
              <li>Pharmacies de garde et prix les plus bas</li>
              <li>Appel, WhatsApp ou réservation en un clic</li>
            </ul>
          </div>
          <div className="card">
            <h3>Pour les pharmacies</h3>
            <ul>
              <li>Mise à jour du stock et des prix</li>
              <li>Réception et confirmation des réservations</li>
              <li>Indication de la garde de la semaine</li>
            </ul>
          </div>
        </div>

        <HowItWorks />

        <div className="cta-band">
          <div>
            <h3>Vous êtes pharmacien ?</h3>
            <p>Gérez votre stock et vos réservations depuis votre espace pharmacie.</p>
          </div>
          <button className="cta" onClick={() => onNavigate(loggedIn ? "dashboard" : "login")}>
            Accéder à l'espace pharmacie
          </button>
        </div>

        <p className="muted small demo-note">
          Les stocks, prix et réservations affichés sont pour l'instant des données de
          démonstration. Confirmez toujours auprès de la pharmacie.
        </p>
      </div>
    </>
  );
}