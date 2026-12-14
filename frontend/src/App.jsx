import { lazy, Suspense, useState } from "react";
import Search from "./pages/Search";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import About from "./pages/About";
import Legal from "./pages/Legal";
const Analytics = lazy(() => import("./pages/Analytics"));
import Footer from "./components/Footer";
import "./App.css";

export default function App() {
  const [view, setView] = useState("search");
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));
  const [username, setUsername] = useState(localStorage.getItem("username") || "");

  function go(name) {
    setView(name);
    window.scrollTo(0, 0);
  }

  function handleLogin() {
    setLoggedIn(true);
    setUsername(localStorage.getItem("username") || "");
    go("dashboard");
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setLoggedIn(false);
    setUsername("");
    go("search");
  }

  const cls = (name) => (view === name ? "link current" : "link");

  return (
    <div className="app">
      <div className="infobar">
        <div className="container infobar-inner">
          <div className="infobar-text">
            <span>Annuaire des pharmacies des 5 régions du Togo</span>
            <span>Stocks et prix indicatifs</span>
          </div>
          {loggedIn && username && (
            <div className="infobar-user">
              <span className="avatar">{username.charAt(0).toUpperCase()}</span>
              <span>{username}</span>
            </div>
          )}
        </div>
      </div>

      <header className="navbar">
        <div className="container navbar-inner">
          <button className="brand" onClick={() => go("search")}>
            <svg width="30" height="30" viewBox="0 0 28 28" aria-hidden="true">
              <rect width="28" height="28" rx="8" fill="#0B7A55" />
              <path d="M14 7v14M7 14h14" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            </svg>
            Pharma-Link
          </button>

          <nav className="nav-links">
            <button className={cls("search")} onClick={() => go("search")}>Recherche</button>
            <button className={cls("analytics")} onClick={() => go("analytics")}>Analyses</button>
            <button className={cls("about")} onClick={() => go("about")}>À propos</button>
          </nav>

          <div className="nav-cta">
            {loggedIn ? (
              <>
                <button className="link" onClick={handleLogout}>Déconnexion</button>
                <button className="cta" onClick={() => go("dashboard")}>Mon stock</button>
              </>
            ) : (
              <button className="cta" onClick={() => go("login")}>Espace pharmacie</button>
            )}
          </div>
        </div>
      </header>

      <main className="main">
        {view === "search" && <Search />}
        {view === "about" && <About onNavigate={go} loggedIn={loggedIn} />}
        {view === "legal" && (
          <div className="container section"><Legal /></div>
        )}
        {view === "analytics" && (
          <div className="container section">
            <Suspense fallback={<p className="hint">Chargement des analyses...</p>}>
              <Analytics />
            </Suspense>
          </div>
        )}
        {view === "login" && !loggedIn && (
          <div className="container section narrow"><Login onLogin={handleLogin} /></div>
        )}
        {view === "dashboard" && loggedIn && (
          <div className="container section"><Dashboard onLogout={handleLogout} /></div>
        )}
      </main>

      <Footer onNavigate={go} loggedIn={loggedIn} />
    </div>
  );
}