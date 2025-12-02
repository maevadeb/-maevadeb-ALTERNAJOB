import { useEffect, useState } from "react";
import "./myapp.css";

const API = "http://localhost:8800";
const CANDIDATE_ID = 2;

export default function MyApp() {
  const [tab, setTab] = useState("annonces");
  const [ads, setAds] = useState([]);
  const [apps, setApps] = useState([]);
  const [messages, setMessages] = useState({});

  useEffect(() => {
    loadAds();
    loadApplications();
  }, []);

  async function loadAds() {
    try {
      const res = await fetch(`${API}/api/ads`);
      setAds(await res.json());
    } catch {
      setAds([]);
    }
  }

  async function loadApplications() {
    try {
      const res = await fetch(`${API}/api/applications/${CANDIDATE_ID}`);
      setApps(await res.json());
    } catch {
      setApps([]);
    }
  }

  async function apply(adId) {
    const res = await fetch(`${API}/api/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: CANDIDATE_ID, ad_id: adId, message: messages[adId] || null }),
    });
    if (res.ok) {
      alert("Candidature envoyée !");
      setMessages(prev => ({ ...prev, [adId]: "" }));
      loadApplications();
      setTab("candidatures");
    } else {
      alert("Erreur lors de l'envoi de la candidature.");
    }
  }

  async function withdraw(id) {
    if (!confirm("Voulez-vous retirer votre candidature ?")) return;
    const res = await fetch(`${API}/api/applications/${id}`, { method: "DELETE" });
    if (res.ok) {
      alert("Candidature retirée.");
      loadApplications();
    }
  }

  return (
    <div className="container">
      <header className="topbar">
        <h1>AlternaJob — Espace Candidat</h1>
        <div className="tabs">
          <button className={tab === "annonces" ? "tab active" : "tab"} onClick={() => setTab("annonces")}>Annonces</button>
          <button className={tab === "candidatures" ? "tab active" : "tab"} onClick={() => setTab("candidatures")}>Mes candidatures</button>
        </div>
      </header>

      <main>
        {tab === "annonces" ? (
          <section>
            {ads.length === 0 ? <p>Aucune annonce disponible.</p> : (
              <div className="ads-list">
                {ads.map(ad => (
                  <div className="ad-card" key={ad.id}>
                    <h3>{ad.title}</h3>
                    <p>Ville : {ad.city || "Non précisé"}</p>
                    <p>Durée : {ad.duration || "Non précisé"}</p>
                    <p>Salaire : {ad.salary || "Non précisé"}</p>

                    <textarea
                      placeholder="Message au recruteur (facultatif)"
                      rows="3"
                      value={messages[ad.id] || ""}
                      onChange={e => setMessages(prev => ({ ...prev, [ad.id]: e.target.value }))}
                    />

                    <button onClick={() => apply(ad.id)}>Postuler</button>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : (
          <section>
            {apps.length === 0 ? <p>Aucune candidature envoyée.</p> : (
              <div className="apps-list">
                {apps.map(a => (
                  <div className="app-card" key={a.id}>
                    <h3>{a.title || "Annonce inconnue"}</h3>
                    <p>Ville : {a.city || "Non précisé"}</p>
                    <p>Salaire : {a.salary || "Non précisé"}</p>
                    {a.message && <p>Message : {a.message}</p>}
                    <p>Statut : {a.status}</p>
                    <button onClick={() => withdraw(a.id)}>Se retirer</button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
