import React, { useState, useEffect } from "react";
import "./Register.css";

export default function Registercom() {
  const [data, modif] = useState({
    name: "",
    email: "",
    phone: "",
    city: ""
  });
  const [userId, Changeid] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || user.role !== "RECRUITER") {
      alert("Vous devez être connecté en tant que recruteur");
      window.location.href = "/login";
      return;
    }
    Changeid(user.id);
  }, []);

  const Change = (attribut) => {
    modif({
      ...data,
      [attribut.target.name]: attribut.target.value
    });
  };

  const Submit = async (attribut) => {
    attribut.preventDefault();
    if (!userId) {
      alert("Erreur");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:8800/api/companies", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          ...data,
          recruiter_id: userId
        })
      });

      const content = await response.json();
      if (response.ok) {
        alert("L'entreprise est créée");
        const user = JSON.parse(localStorage.getItem("user"));
        user.company_id = content.company_id;
        localStorage.setItem("user", JSON.stringify(user));
        window.location.href = "/new";
      } else {
        alert(content.error || "Erreur");
      }
    } catch (error) {
      console.error(error);
      alert("Erreur de connexion");
    }
  };

  return (
    <div className="pager">
      <div className="boxform">
        <form onSubmit={Submit}>
          <h3>VOTRE ENTREPRISE</h3>
          <br/>
          <div className="form-group">
            <p>Nom de l'entreprise</p>
            <input name="name" placeholder="Entrer un nom" type="text" onChange={Change} value={data.name} required/>
          </div>
          <div className="form-group">
            <p>Email de l'entreprise</p>
            <input name="email" placeholder="Entrer un email" type="email" onChange={Change} value={data.email}
            />
          </div>
          <div className="form-group">
            <p>Téléphone</p>
            <input name="phone" placeholder="Téléphone" type="tel" onChange={Change} value={data.phone} pattern="\d{10}" title="Le numéro doit contenir 10 chiffres"
            />
          </div>
          <div className="form-group">
            <p>Ville</p>
            <input name="city" placeholder="Ville" type="text" onChange={Change}  value={data.city}/>
          </div>
          <br/>
          <input className="btn" type="submit" value="Créer l'entreprise"/>
        </form>
      </div>
    </div>
  );
}