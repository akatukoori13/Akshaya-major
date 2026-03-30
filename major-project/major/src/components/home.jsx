import React from "react";
import { Link } from "react-router-dom";
import Bg from "../assets/Telangana_Police_Logo.png"

function HomePage() {
  return (
    <div className="flex  bg flex-col items-center h-screen justify-center ">
      <div className=" bg-white flex flex-col p-5 rounded-2xl shadow-2xl ">

      <p className="text-gray-600 text-center   mb-8">CHOOSE AN FIR TRANSLATION MODE</p>
      <div className="flex gap-6">
        <Link to="/image" className="bg-blue-400 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition">
          📷 Image Translation
        </Link>
        <Link to="/audio" className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition">
          🎙 Audio Translation
        </Link>
      </div>
      </div>
      <div>
        <img className="w-xl absolute left-[1%] top-[20%] -z-20   opacity-20" src="https://cdn-icons-png.flaticon.com/512/3074/3074484.png" alt="" />
        <img className="w-xl absolute left-[60%] top-[20%] -z-20   opacity-20" src="https://png.pngtree.com/element_our/20190531/ourmid/pngtree-yellow-office-report-image_1297576.jpg" alt="" />
      </div>
    </div>
  );
}

export default HomePage;
    