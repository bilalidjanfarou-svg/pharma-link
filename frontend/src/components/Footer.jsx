export default function Footer({ onNavigate, loggedIn }) {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-top">
        <div>
          <div className="footer-logo">Pharma-Link</div>
          <p className="footer-text">
            Trouvez en direct les pharmacies qui ont votre médicament en stock, dans les
            5 régions du Togo.
          </p>
        </div>
        <nav className="footer-links" aria-label="Liens du pied de page">
          <button onClick={() => onNavigate("search")}>Recherche</button>
          <button onClick={() => onNavigate("analytics")}>Analyses</button>
          <button onClick={() => onNavigate(loggedIn ? "dashboard" : "login")}>
            Espace pharmacie
          </button>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© {year} Pharma-Link</span>
        <span>Stocks et prix indicatifs : confirmez toujours auprès de la pharmacie.</span>
      </div>
    </footer>
  );
}