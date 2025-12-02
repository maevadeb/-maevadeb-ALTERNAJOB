import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import "./JobDetail.css";

function JobDetail() {
  const { id } = useParams();
  const [job, setJob] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:8800/api/ads/${id}`)
      .then(res => res.json())
      .then(setJob)
      .catch(err => console.error("Erreur :", err));
  }, [id]);

  if (!job) return <p>Chargement de l’annonce...</p>;

  return (
    <div className="job-detail-container">
      <Link to="/" className="back-btn">← Retour aux offres</Link>

      <h2>{job.title}</h2>
      <p><strong>Entreprise :</strong> {job.company_name} ({job.company_city})</p>
      <p><strong>Ville :</strong> {job.city}</p>
      {job.salary && <p><strong>Salaire :</strong> {job.salary} €</p>}
      {job.duration && <p><strong>Durée :</strong> {job.duration}</p>}

      <h3>Description :</h3>
      <p>{job.description}</p>

      <h4>Contact entreprise</h4>
      <p><strong>Email :</strong> {job.company_email}</p>
      <p><strong>Téléphone :</strong> {job.company_phone}</p>
    </div>
  );
}

export default JobDetail;
