import React, { useState, useEffect } from "react";
import "./Register.css";

export default function Profile() {
  const [userId, Changeid] = useState(null);
  const [data, modif] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    phone: "",
    role: ""
  });

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      alert("Tu n'es pas connecté");
      window.location.href = "/login";
      return;
    }
    
    Changeid(user.id);
    modif({
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      email: user.email || "",
      password: "",
      phone: user.phone || "",
      role: user.role || ""
    });
  }, []);

  const Change = (attribut) => {
    modif({
      ...data,
      [attribut.target.name]: attribut.target.value
    });
  };

  const Submit = async (attribut) => {
    attribut.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const Changeatt = {
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        phone: data.phone
      };
      if (data.password.trim() !== "") {
        Changeatt.password = data.password;
      }
      const response = await fetch(`http://localhost:8800/api/users/${userId}`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(Changeatt)
      });
      const content = await response.json();
      if (response.ok) {
        const newuser = {
          id: userId,
          first_name: data.first_name,
          last_name: data.last_name,
          email: data.email,
          phone: data.phone,
          role: data.role
        };
        localStorage.setItem("user", JSON.stringify(newuser));
        alert("Mis à jour !");
        modif({...data, password: ""});
      } else {
        alert(content.error || content.message);
      }
    } catch {
      alert("Erreur de connexion");
    }
  };
  const Delete = async () => {
    if (!window.confirm("Êtes-vous sûr de cette décision ?")) {
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:8800/api/users/${userId}`, {
        method: "DELETE",
        headers: { 
          "Authorization": `Bearer ${token}`
        }
      });
      if (response.ok) {
        alert("Compte supprimé");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/";
      } else {
        const content = await response.json();
        alert(content.error);
      }
    } catch {
      alert("Erreur de connexion");
    }
  };

  return (
    <div className="pager">
      <div className="boxform">
        <form onSubmit={Submit}>
          <h3>MON PROFIL</h3>
          <br/>
          <div className="form-group">
            <p>Nom</p>
            <input name="last_name" type="text" onChange={Change} value={data.last_name} required/>
          </div>
          <div className="form-group">
            <p>Prénom</p>
            <input name="first_name" type="text" onChange={Change} value={data.first_name} required/>
          </div>
          <div className="form-group">
            <p>Email</p>
            <input name="email" type="email" onChange={Change} value={data.email} required/>
          </div>
          <div className="form-group">
            <p>Mot de passe</p>
            <input name="password" type="password" onChange={Change} value={data.password} placeholder="Entre pour modifier ton mdp" minLength={6} pattern="(?=.*[A-Za-z])(?=.*\d).*" title="Le mot de passe doit contenir au moins 6 caractères, une lettre et un chiffre"
            />
          </div>
          <div className="form-group">
            <p>Téléphone</p>
            <input name="phone" type="tel" onChange={Change} value={data.phone} required pattern="\d{10}" title="Le numéro doit contenir 10 chiffres"
            />
          </div>
          <div className="form-group">
            <p>Rôle</p>
            <input type="text" value={data.role === "STUDENT" ? "Étudiant" : data.role === "RECRUITER" ? "Recruteur" : "Admin"} disabled />
          </div>
          <br/>
          <input className="btn2" type="submit" value="Mettre à jour"/>
          <input className="btn2" type="button" value="Supprimer le compte" onClick={Delete} />
        </form>
      </div>
    </div>
  );
}