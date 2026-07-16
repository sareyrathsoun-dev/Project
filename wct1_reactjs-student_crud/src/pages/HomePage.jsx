// src/pages/HomePage.jsx
import profilePic from "../assets/profile.jpg";
import StemBuilding from "../assets/stem.jpeg";
import { StudentsPanel } from "./students/StudentsPanel";


export default function HomePage({ user }) {
  // ================= DASHBOARD =================
  if (user) {
    return (
      <main className="bg-gray-50 flex-1">
        <div className="max-w-6xl mx-auto space-y-8 py-8">
          {/* Header */}
          <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-gray-300">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                Dashboard
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Welcome back,{" "}
                <span className="font-medium">{user.email}</span>
              </p>
            </div>


            <div className="w-12 h-12 rounded-full bg-gray-600 text-white flex items-center justify-center font-semibold text-lg shadow-sm">
              {user.email.charAt(0).toUpperCase()}
            </div>
          </div>


          {/* Students CRUD */}
          <div className="bg-white rounded-2xl border border-gray-300 p-6">
            <StudentsPanel />
          </div>
        </div>
      </main>
    );
  }


  // ================= PUBLIC PAGE =================
  return (
    <main className="flex-1 flex flex-col items-center justify-center space-y-6">
      <section className="flex text-start px-4 space-x-4">
        <img
          src={profilePic}
          alt="Profile"
          className="w-40 h-40 rounded-full shadow-lg border-4 border-white"
        />
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold">
            Welcome to My React Site
          </h1>
          <p className="text-lg md:text-xl">
            Hello! I'm learning{" "}
            <span className="font-semibold text-blue-600">React</span>.
          </p>
        </div>
      </section>


      <img src={StemBuilding} alt="StemBuilding" className="max-w-3xl" />
    </main>
  );
}
