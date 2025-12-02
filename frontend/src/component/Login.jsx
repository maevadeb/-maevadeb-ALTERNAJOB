import React, { useState } from "react";
import "./Login.css";

export default function LoginForm() {
  const [data, modif] = useState({
    email: "",
    password: ""
  });
  const Change = (attribut) => {
    modif({
      ...data,
      [attribut.target.name]: attribut.target.value
    });
  };
  const Submit = async (attribut) => {
    attribut.preventDefault();

    try {
      const response = await fetch("http://localhost:8800/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      const content = await response.json();
      if (response.ok) {
        localStorage.setItem("token", content.token);
        localStorage.setItem("user", JSON.stringify(content.user));
        if (content.user.role === "ADMIN") {
          window.location.href = "/admin";
        }
        else if (content.user.role === "RECRUITER") {
          if (content.user.company_id !== null && content.user.company_id !== undefined) {
            window.location.href = "/new";
          } else {
            window.location.href = "/Registercom";
          }
        }
  else {
    window.location.href = "/ads";
        }
      } else {
        alert(content.message);
      }
    } 
        catch {
          alert("Erreur de connexion");
        }
  };

  return (
    <div className="pagel">
      <div className="boxform">
        <form onSubmit={Submit}>
          <h3>CONNEXION</h3>
          <br></br>
          <div className="form-group">
          <p>Email</p>
          <input name="email" placeholder="Entrer votre email" type="email" onChange={Change} value={data.email} required/>
          </div>
          <div className="form-group">
          <p>Mot de passe</p>
          <input name="password" placeholder="Mot de passe" type="password" onChange={Change} value={data.password} required/>
          </div>
            <br/>
            <input className="btn" type="submit" value="Se connecter"/>
            <br/><br/>
            <a href="/register">vous n'avez pas de compte ?</a>
        </form>
      </div>
    </div>
  );
}