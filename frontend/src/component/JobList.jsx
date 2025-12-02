import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./JobList.css";

function JobList() {
  const [jobs, setJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("http://localhost:8800/api/ads")
      .then((res) => res.ok ? res.json() : Promise.reject(`Erreur ${res.status}`))
      .then(setJobs)
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  const filteredJobs = jobs.filter((job) => {
    const term = searchTerm.toLowerCase();
    return (
      job.title?.toLowerCase().includes(term) ||
      job.city?.toLowerCase().includes(term) ||
      job.company_name?.toLowerCase().includes(term)
    );
  });

  if (loading) return <p className="loading">Chargement en cours...</p>;
  if (error) return <p className="error">Erreur : {error}</p>;

  return (
    <div className="jobs-container">
      <div className="search-container">
        <input
          type="text"
          placeholder="Rechercher un poste, une ville ou une entreprise..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
       </div> 

      {filteredJobs.length === 0 ? (
        <p className="no-jobs">Aucune annonce trouvée</p>
      ) : (
        <div className="annonces-container">
          {filteredJobs.map((job) => (
            <div key={job.id} className="annonce-card">
              <h3>{job.title || "Titre non disponible"}</h3>
              <p>
                <strong>Entreprise :</strong> {job.company_name || "N/A"} ({job.company_city || "N/A"})
              </p>
              <p><strong>Ville :</strong> {job.city || "N/A"}</p>
              {job.salary && <p><strong>Salaire :</strong> {job.salary} €</p>}
              {job.duration && <p><strong>Durée :</strong> {job.duration}</p>}
              <p className="description-preview">
                {job.description
                  ? job.description.length > 120
                    ? job.description.slice(0, 120) + "..."
                    : job.description
                  : "Description non disponible"}
              </p>
              <Link to={`/ads/${job.id}`} className="see-more-btn">
                Voir plus
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default JobList;
