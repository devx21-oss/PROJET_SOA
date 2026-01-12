// src/components/Layout.jsx
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Chatbot from "./Chatbot";

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <div className="flex flex-1">
        {/* Main content */}
        <main className="flex-1">
          <div className="container mx-auto px-4 py-6 md:py-8">
            <Outlet />
          </div>
        </main>
      </div>

      <Footer />
      <Chatbot />
    </div>
  );
}
