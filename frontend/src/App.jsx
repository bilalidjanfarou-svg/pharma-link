import { useState } from "react";
import Search from "./pages/Search";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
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

  return (
    <main className="page">
      <header className="topbar">
        <h1 className="logo">Pharma-Link</h1>
        {loggedIn ? (
          <div className="topbar-actions">
            <button className="link" onClick={() => setView(view === "dashboard" ? "search" : "dashboard")}>
              {view === "dashboard" ? "Recherche" : "Mon stock"}
            </button>
            <button className="link" onClick={handleLogout}>Déconnexion</button>
          </div>
        ) : (
          <button className="link" onClick={() => setView(view === "login" ? "search" : "login")}>
            {view === "login" ? "Recherche" : "Espace pharmacie"}
          </button>
        )}
      </header>

      {view === "search" && <Search />}
      {view === "login" && !loggedIn && <Login onLogin={handleLogin} />}
      {view === "dashboard" && loggedIn && <Dashboard onLogout={handleLogout} />}
    </main>
  );
}