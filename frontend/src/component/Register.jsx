import React, { useState } from "react";
import "./Register.css";

export default function RegisterForm() {
  const [data, modif] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    role: "STUDENT",
    resume_url: "",
  });
  const Change = (attribut) => {
    modif({
      ...data,
      [attribut.target.name]: attribut.target.value,
    }
  );
  };
  const Submit = async (attribut) => {
    attribut.preventDefault();
    if (data.password !== data.confirmPassword) {
      alert("entrer le même mot de passe");
      return;
    }
    try {
      const response = await fetch("http://localhost:8800/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const content = await response.json();
      if (response.ok) {
      alert("Vous êtes inscrit !");
      window.location.href = "/login";
    } 
    else {
      alert(content.message);
    }
  } 
    catch {
    alert("Erreur de connexion");
  }
};

  return (
    <div className="pager">
      <div className="boxform">
        <form onSubmit={Submit}>
          <h3>INSCRIPTION</h3>
          <br></br>
          <div className="form-group">
            <p>Nom</p>
            <input name="last_name" placeholder="Entrer un nom" type="text" onChange={Change} value={data.last_name} required="required"/>
          </div>
          <div className="form-group">
            <p>Prénom</p>
            <input name="first_name" placeholder="Entrer un prénom" type="text" onChange={Change} value={data.first_name} required="required"/>
          </div>
          <div className="form-group">
            <p>Email</p>
            <input name="email" placeholder="Entrer un email" type="email" onChange={Change} value={data.email} required="required"/>
          </div>
          <div className="form-group">
            <p>Mot de passe</p>
            <input name="password" placeholder="Mot de passe" type="password" onChange={Change} value={data.password } required="required" minLength={6} pattern="(?=.*[A-Za-z])(?=.*\d).*"
            title="Le mot de passe doit contenir au moins 6 Caractères une lettre et un chiffre"/>
          </div>
          <div className="form-group">
            <p>Confirmer le mot de passe</p>
            <input name="confirmPassword" placeholder="Confirmer le mot de passe" type="password" onChange={Change} value={data.confirmPassword}/>
          </div>
          <div className="form-group">
            <p>Téléphone</p>
            <input name="phone" placeholder="Téléphone" type="tel" onChange={Change} value={data.phone} required="required" pattern="\d{10}" 
            title="Le numéro doit contenir 10 chiffres"/>
          </div>
          <div className="form-group">
            <p>Rôle</p>
            <select name="role" onChange={Change} value={data.role}>
              <option value="STUDENT">Étudiant</option>
              <option value="RECRUITER">Recruteur</option>
            </select>
          </div>
          <br/>
          <a href=""></a>
          <input className="btn" type="submit" value="S'inscrire"/>
          <br/><br/>
          <a href="/login">vous avez déjà un compte ?</a>
        </form>
      </div>
    </div>
  );
}