import React from 'react';

export default function About() {
  return (
    <div className="min-h-screen bg-gray-50 py-24 px-6">
      <div className="max-w-4xl mx-auto bg-white p-12 rounded-[2rem] shadow-2xl border border-gray-100">
        <h1 className="text-4xl md:text-5xl font-black text-blue-900 mb-8 uppercase tracking-tight">About Workrocks</h1>
        
        <div className="prose prose-lg max-w-none text-gray-700 space-y-6">
          <p className="text-xl font-light leading-relaxed text-gray-900">
            Workrocks is an international professional organization focused on advancing professional excellence, innovation, and global collaboration.
          </p>

          <p>The platform develops and manages:</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li>International professional conferences</li>
            <li>Expert forums and knowledge communities</li>
            <li>Professional training and courses</li>
            <li>Strategic consulting and business advisory</li>
            <li>Cross-border professional collaboration</li>
          </ul>

          <p>
            Workrocks supports entrepreneurs, companies, and professionals throughout the entire business lifecycle — from early development and growth to expansion, restructuring, and operational optimization.
          </p>

          <h2 className="text-2xl font-black text-blue-900 mt-12 mb-4">Vision</h2>
          <p>
            To become a global professional authority platform where experts, professionals, and organizations collaborate to shape professional standards, exchange strategic knowledge, and strengthen industries worldwide.
          </p>

          <h2 className="text-2xl font-black text-blue-900 mt-12 mb-4">Mission</h2>
          <p>
            To create a trusted environment where professionals can share knowledge, access expertise, and develop solutions that contribute to stronger businesses and more effective professional ecosystems.
          </p>

          <h2 className="text-2xl font-black text-blue-900 mt-12 mb-4">Core Principles</h2>
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-gray-900">Professional Qualification</h3>
              <p>Access to Workrocks is granted to active professionals and experts according to their professional field and verification level.</p>
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Knowledge Before Exposure</h3>
              <p>The platform prioritizes depth, expertise, and practical professional experience over marketing or promotional visibility.</p>
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Structured Professional Dialogue</h3>
              <p>Discussions take place within curated professional environments designed to encourage meaningful exchange and responsible knowledge sharing.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
