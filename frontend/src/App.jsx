import { useState } from "react";
import Search from "./pages/Search";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import Banner from "./components/Banner";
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
    <main className={view === "analytics" ? "page wide" : "page"}>
      <Banner username={loggedIn ? username : ""} />

      <header className="topbar">
        <h1 className="logo">Pharma-Link</h1>
        <nav className="topbar-actions">
          <button className={cls("search")} onClick={() => go("search")}>Recherche</button>
          <button className={cls("analytics")} onClick={() => go("analytics")}>Analyses</button>
          {loggedIn ? (
            <>
              <button className={cls("dashboard")} onClick={() => go("dashboard")}>Mon stock</button>
              <button className="link" onClick={handleLogout}>Déconnexion</button>
            </>
          ) : (
            <button className={cls("login")} onClick={() => go("login")}>Espace pharmacie</button>
          )}
        </nav>
      </header>

      <div className="content">
        {view === "search" && <Search />}
        {view === "analytics" && <Analytics />}
        {view === "login" && !loggedIn && <Login onLogin={handleLogin} />}
        {view === "dashboard" && loggedIn && <Dashboard onLogout={handleLogout} />}
      </div>

      <Footer onNavigate={go} loggedIn={loggedIn} />
    </main>
  );
}