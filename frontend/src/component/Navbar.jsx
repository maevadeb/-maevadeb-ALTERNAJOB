import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useUser } from "./UserContext";
import logo from "./assets/AlternaJob.svg";
import "./Navbar.css";

function Navbar() {
  const { user, logout } = useUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <img src={logo} alt="Logo AlternaJob" />
      </div>

      <ul className="navbar-links">
        <li>
          <NavLink to="/" className={({ isActive }) => (isActive ? "active" : "")}>
            Accueil
          </NavLink>
        </li>
        <li>
          <NavLink to="/application" className={({ isActive }) => (isActive ? "active" : "")}>
            Offres
          </NavLink>
        </li>
        <li>
          <NavLink to="/Profile" className={({ isActive }) => (isActive ? "active" : "")}>
            Profile
          </NavLink>
        </li>
      </ul>

      <div className="navbar-buttons">
        {!user && (
          <NavLink to="/login">
            <button className="btn btn-candidat">Se connecter</button>
          </NavLink>
        )}

        {user && user.role === "candidat" && (
          <NavLink to={`/candidat/${user.id}`}>
            <button className="btn btn-candidat">Espace Candidat</button>
          </NavLink>
        )}

        {user && user.role === "recruteur" && (
          <NavLink to={`/recruteur/${user.id}`}>
            <button className="btn btn-recruteur">Espace Recruteur</button>
          </NavLink>
        )}

        {user && (
          <button onClick={handleLogout} className="btn btn-logout">
            Se déconnecter
          </button>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
