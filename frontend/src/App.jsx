import React from 'react';
import { Routes, Route } from "react-router-dom";
import "./App.css";
import Navbar from "./component/Navbar";
import JobList from "./component/JobList";
import JobDetail from "./component/JobDetail";
import MyApp from "./component/myapp.jsx";
import Register from './component/Register';
import Login from './component/Login.jsx';
import RecruterDashboard from './component/RecruteurDashboard.jsx';
import { UserProvider } from './component/UserContext';
import Profile from './component/Profile.jsx';
import Registercom from './component/Registercom';



function App() {
  return (
    <UserProvider>
      <Navbar />
      <Routes>
         <Route path="/" element={<JobList />} />
         <Route path="/ads/:id" element={<JobDetail />} />
         <Route path="/recruteur/:id" element={<RecruterDashboard />} />
         <Route path="/application" element={<MyApp />} />
         <Route path="/register" element={<Register />} />
         <Route path="/login" element={<Login />} />
         <Route path="/profile" element={<Profile />} />
         <Route path="/registercom" element={<Registercom />} />
      </Routes>
    </UserProvider>
  );
}

export default App;
