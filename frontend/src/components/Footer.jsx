const REGIONS = ["Maritime", "Plateaux", "Centrale", "Kara", "Savanes"];

export default function Footer({ onNavigate, loggedIn }) {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="footer-logo">Pharma-Link</div>
          <p className="footer-text">
            Trouvez en direct les pharmacies qui ont votre médicament en stock, dans les
            5 régions du Togo.
          </p>
        </div>

        <nav aria-label="Navigation du pied de page">
          <h4>Navigation</h4>
          <ul className="footer-list">
            <li><button onClick={() => onNavigate("search")}>Recherche</button></li>
            <li><button onClick={() => onNavigate("analytics")}>Analyses</button></li>
            <li><button onClick={() => onNavigate("about")}>À propos</button></li>
            <li>
              <button onClick={() => onNavigate(loggedIn ? "dashboard" : "login")}>
                Espace pharmacie
              </button>
              <li><button onClick={() => onNavigate("legal")}>Mentions légales</button></li>
            </li>
          </ul>
        </nav>

        <div>
          <h4>Régions couvertes</h4>
          <ul className="footer-list">
            {REGIONS.map((r) => (
              <li key={r}><span>{r}</span></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>© {year} Pharma-Link</span>
          <span>Stocks et prix indicatifs : confirmez toujours auprès de la pharmacie.</span>
        </div>
      </div>
    </footer>
  );
}