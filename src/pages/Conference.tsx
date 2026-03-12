import React, { useState } from 'react';

const PROFESSIONS = [
  "Health & Medicine", "Real Estate & Investment", "Law & Legal", "Finance", 
  "Technology & AI", "Business & Management", "Human Resources", "Tourism & Hospitality",
  "Food & Catering", "Dentistry", "Alternative Medicine", "Education & Academia",
  "Art & Culture", "Design & Creative", "Industry & Logistics", "Transportation",
  "Agriculture & Environment", "Security & Emergency", "Personal Services", "Sports & Fitness"
];

export default function Conference() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-white p-10 rounded-3xl shadow-2xl text-center">
          <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">✓</div>
          <h2 className="text-3xl font-black mb-4 text-gray-900">Registration Confirmed</h2>
          <p className="text-gray-600 mb-8">Thank you for registering for the Workrocks Global Conference 2026. You will receive additional details regarding the conference schedule and payment information by email.</p>
          <button onClick={() => setSubmitted(false)} className="bg-blue-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-800 transition">Back to Conference</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-24 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-black text-blue-900 mb-6 uppercase tracking-tight">Global Conference 2026</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">Join international experts for conferences, professional meetings, and global knowledge exchange across 3 exclusive routes.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 text-center hover:-translate-y-2 transition-transform">
            <h3 className="text-2xl font-black text-blue-900 mb-4">Armenia</h3>
            <ul className="text-gray-600 space-y-2 text-sm mb-6">
              <li>4-5 Star Hotels</li>
              <li>Half Board</li>
              <li>Professional Meetings</li>
              <li>Culinary Experiences</li>
            </ul>
            <div className="font-bold text-xl text-gray-900">$1,500</div>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-xl border-t-8 border-blue-600 text-center hover:-translate-y-2 transition-transform transform scale-105">
            <h3 className="text-2xl font-black text-blue-900 mb-4">Georgia</h3>
            <ul className="text-gray-600 space-y-2 text-sm mb-6">
              <li>4-5 Star Hotels</li>
              <li>Half Board</li>
              <li>Professional Meetings</li>
              <li>Culinary Experiences</li>
            </ul>
            <div className="font-bold text-xl text-gray-900">$1,500</div>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 text-center hover:-translate-y-2 transition-transform">
            <h3 className="text-2xl font-black text-blue-900 mb-4">Azerbaijan</h3>
            <ul className="text-gray-600 space-y-2 text-sm mb-6">
              <li>4-5 Star Hotels</li>
              <li>Half Board</li>
              <li>Professional Meetings</li>
              <li>Culinary Experiences</li>
            </ul>
            <div className="font-bold text-xl text-gray-900">$1,500</div>
          </div>
        </div>

        <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-2xl border border-gray-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-900 to-blue-600"></div>
          
          <h2 className="text-3xl font-black mb-10 text-gray-900 border-b border-gray-100 pb-6">Registration Form</h2>
          
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input type="text" placeholder="Full Name" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required />
              <input type="tel" placeholder="Phone Number" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required />
              <input type="email" placeholder="Email Address" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required />
              <select className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required>
                <option value="">Country of Residence</option>
                <option value="Israel">Israel</option>
                <option value="USA">USA</option>
                <option value="UK">UK</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <select className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required>
                <option value="">Preferred Language</option>
                <option value="EN">English</option>
                <option value="HE">Hebrew</option>
                <option value="RU">Russian</option>
                <option value="FR">French</option>
                <option value="ES">Spanish</option>
              </select>
              <select className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required>
                <option value="">Professional Track (20 Sectors)</option>
                {PROFESSIONS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              <select className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required>
                <option value="">Select Route</option>
                <option value="Armenia">Armenia</option>
                <option value="Georgia">Georgia</option>
                <option value="Azerbaijan">Azerbaijan</option>
              </select>
              <select className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required>
                <option value="">Room Type</option>
                <option value="Single">Single Room</option>
                <option value="Double">Double Room</option>
              </select>
            </div>

            <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
              <h4 className="font-bold text-blue-900 mb-2">Payment Terms</h4>
              <ul className="text-sm text-gray-700 space-y-1 mb-4 list-disc list-inside">
                <li>Deposit: $500 (Non-refundable in case of cancellation)</li>
                <li>Balance: $1,000</li>
                <li>Cancellation up to 37 days before conference: Allowed</li>
                <li>Cancellation up to 35 days before conference: $1,000 refund</li>
                <li>After 35 days: No refund</li>
              </ul>
              <label className="flex items-start gap-4 cursor-pointer">
                <input type="checkbox" className="mt-1 w-5 h-5 text-blue-600 rounded focus:ring-blue-500" required />
                <span className="text-sm font-bold text-gray-900">I accept the terms and conditions and payment policy.</span>
              </label>
            </div>

            <button type="submit" className="w-full bg-blue-900 text-white py-5 rounded-xl font-black text-xl hover:bg-blue-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1">
              Submit Registration
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
