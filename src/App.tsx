/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Members from './pages/Members';
import Forum from './pages/Forum';
import Housing from './pages/Housing';
import Conference from './pages/Conference';
import JoinExpert from './pages/JoinExpert';
import About from './pages/About';

export default function App() {
  return (
    <LanguageProvider>
      <Router>
        <div className="flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/members" element={<Members />} />
              <Route path="/members/forum/:categorySlug" element={<Forum />} />
              <Route path="/housing" element={<Housing />} />
              <Route path="/conference-2026" element={<Conference />} />
              <Route path="/join/expert" element={<JoinExpert />} />
              <Route path="/about" element={<About />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </LanguageProvider>
  );
}
