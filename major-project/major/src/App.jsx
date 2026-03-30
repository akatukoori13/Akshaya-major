import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Image from "./components/image"
import Audio from "./components/audio"
import HomePage from "./components/home";
import Logo from "./assets/Telangana_Police_Logo.png"
import Login from "./components/Login";


function App() {
  return (
    <Router>
    <div className="flex w-full  z-10 bg-white border-b-2  shadow-xl items-center justify-between py-2 px-10 gap-10">
      <div className="flex gap-5 items-center">
    <img className="w-18" src={Logo} alt="" />
    <h1 className=" text-amber-800 font-bold italic text-4xl">Telangana police </h1>
      </div> 
      <div>
        <h1 className="text-blue-900 text-3xl font-bold ">AI-Powered FIR Automation System</h1>
      </div>
    <div className=" flex gap-10  items-center ">
    <img  className="w-18 " src="https://www.tspolice.gov.in/images/ts_logo_celab_3.png" alt="" />
    <img  className="w-32 " src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRapZV1UvfqYWySDLjz7Ca5e3KHjqEIjkc1Tg&s" alt="" />
    </div>
    </div>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/image" element={<Image/>} />
        <Route path="/audio" element={<Audio />} />
      </Routes>
    </Router>
  );
}

export default App;
