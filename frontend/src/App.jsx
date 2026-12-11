import { useState } from "react";
import Search from "./pages/Search";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import "./App.css";

export default function App() {
  const [view, setView] = useState("search");
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));

  function handleLogin() {
    setLoggedIn(true);
    setView("dashboard");
  }

  function handleLogout() {
    localStorage.removeItem("token");
    setLoggedIn(false);
    setView("search");
  }

  const cls = (name) => (view === name ? "link current" : "link");

  return (
    <main className={view === "analytics" ? "page wide" : "page"}>
      <header className="topbar">
        <h1 className="logo">Pharma-Link</h1>
        <nav className="topbar-actions">
          <button className={cls("search")} onClick={() => setView("search")}>Recherche</button>
          <button className={cls("analytics")} onClick={() => setView("analytics")}>Analyses</button>
          {loggedIn ? (
            <>
              <button className={cls("dashboard")} onClick={() => setView("dashboard")}>Mon stock</button>
              <button className="link" onClick={handleLogout}>Déconnexion</button>
            </>
          ) : (
            <button className={cls("login")} onClick={() => setView("login")}>Espace pharmacie</button>
          )}
        </nav>
      </header>

      {view === "search" && <Search />}
      {view === "analytics" && <Analytics />}
      {view === "login" && !loggedIn && <Login onLogin={handleLogin} />}
      {view === "dashboard" && loggedIn && <Dashboard onLogout={handleLogout} />}
    </main>
  );
}