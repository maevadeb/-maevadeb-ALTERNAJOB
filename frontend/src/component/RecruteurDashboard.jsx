import React, { useState, useEffect } from 'react';
import './RecruteurDashboard.css';

export default function RecruteurDashboard() {
  const [annonces, setAnnonces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: '', description: '', city: '', salary: '', duration: ''
  });

  const companyId = 1; 

  useEffect(() => {
    fetchAnnonces();
  }, []);

  const fetchAnnonces = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:8800/api/ads/company/${companyId}`);
      if (!res.ok) throw new Error('Erreur lors du chargement');
      const data = await res.json();
      setAnnonces(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const openForm = (annonce = null) => {
    if (annonce) {
      setFormData({ ...annonce });
      setEditingId(annonce.id);
    } else {
      setFormData({ title: '', description: '', city: '', salary: '', duration: '' });
      setEditingId(null);
    }
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ title: '', description: '', city: '', salary: '', duration: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) return;

    try {
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId 
        ? `http://localhost:8800/api/ads/${editingId}` 
        : 'http://localhost:8800/api/ads';

      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, company_id: companyId }),
      });

      fetchAnnonces();
      closeForm();
    } catch {
      alert('Erreur serveur');
    }
  };

  const deleteAnnonce = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cette annonce ?')) return;
    try {
      await fetch(`http://localhost:8800/api/ads/${id}`, { method: 'DELETE' });
      setAnnonces(annonces.filter(a => a.id !== id));
    } catch {
      alert('Erreur serveur');
    }
  };

  return (
    <div className="recruiter-container">
      <h1>Dashboard Recruteur</h1>

      <button className="btn-primary" onClick={() => openForm()}>Ajouter une annonce</button>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-header">
              <h2>{editingId ? 'Modifier l\'annonce' : 'Créer une annonce'}</h2>
              <button className="close-btn" onClick={closeForm}>✕</button>
            </div>
            <form className="form-box" onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Titre *</label>
                <input name="title" value={formData.title} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Description *</label>
                <textarea name="description" value={formData.description} onChange={handleChange} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Ville</label>
                  <input name="city" value={formData.city} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Salaire</label>
                  <input name="salary" value={formData.salary} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Durée</label>
                  <input name="duration" value={formData.duration} onChange={handleChange} />
                </div>
              </div>
              <div className="form-actions">
                <button className="btn-primary" type="submit">{editingId ? 'Modifier' : 'Créer'}</button>
                <button className="btn-secondary" type="button" onClick={closeForm}>Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading && <p>Chargement...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && (
        <>
          {annonces.length === 0 ? (
            <p>Aucune annonce pour le moment</p>
          ) : (
            <div className="annonces-container">
              {annonces.map(a => (
                <div key={a.id} className="annonce-card">
                  <div className="annonce-header">
                    <h3>{a.title}</h3>
                    <span className="annonce-id">ID: {a.id}</span>
                  </div>
                  <p className="annonce-description">{a.description}</p>
                  <div className="annonce-details">
                    {a.city && <span>{a.city}</span>}
                    {a.salary && <span>{a.salary}</span>}
                    {a.duration && <span>{a.duration}</span>}
                  </div>
                  <div className="annonce-actions">
                    <button className="btn-edit" onClick={() => openForm(a)}>Modifier</button>
                    <button className="btn-delete" onClick={() => deleteAnnonce(a.id)}>Supprimer</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
