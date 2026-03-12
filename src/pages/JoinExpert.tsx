import React, { useState } from 'react';

const PROFESSIONS = [
  "Health & Medicine", "Real Estate & Investment", "Law & Legal", "Finance", 
  "Technology & AI", "Business & Management", "Human Resources", "Tourism & Hospitality",
  "Food & Catering", "Dentistry", "Alternative Medicine", "Education & Academia",
  "Art & Culture", "Design & Creative", "Industry & Logistics", "Transportation",
  "Agriculture & Environment", "Security & Emergency", "Personal Services", "Sports & Fitness"
];

export default function JoinExpert() {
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
          <h2 className="text-3xl font-black mb-4 text-gray-900">Application Received</h2>
          <p className="text-gray-600 mb-8">Your expert application has been successfully submitted. Our team will review your professional profile and contact you once the verification process is completed.</p>
          <button onClick={() => setSubmitted(false)} className="bg-blue-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-800 transition">Back to Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-24 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-black text-blue-900 mb-6 uppercase tracking-tight">Join the Workrocks Professional Network</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">Workrocks invites experienced professionals, consultants, and industry specialists to join the platform and contribute their expertise.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white p-8 rounded-3xl shadow-xl border-t-8 border-blue-600">
            <h3 className="text-2xl font-black text-blue-900 mb-4">Expert Benefits</h3>
            <ul className="text-gray-600 space-y-3">
              <li>✓ Receive professional requests</li>
              <li>✓ Participate in professional forums</li>
              <li>✓ Lead training programs</li>
              <li>✓ Contribute to professional conferences</li>
              <li>✓ Engage with international professional networks</li>
            </ul>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-xl border-t-8 border-amber-500">
            <h3 className="text-2xl font-black text-amber-600 mb-4">Senior Advisors</h3>
            <p className="text-gray-600 mb-4">For retired experts with extensive experience looking to guide and mentor the next generation of professionals.</p>
            <p className="text-gray-600">Join our elite pool of advisors to share your knowledge globally.</p>
          </div>
        </div>

        <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-2xl border border-gray-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-900 to-blue-600"></div>
          
          <h2 className="text-3xl font-black mb-10 text-gray-900 border-b border-gray-100 pb-6">Submit Expert Application</h2>
          
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input type="text" placeholder="Full Name" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required />
              <input type="email" placeholder="Email Address" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required />
              <input type="tel" placeholder="Phone Number" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required />
              <input type="text" placeholder="Country" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required />
              <input type="text" placeholder="City" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required />
              <select className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required>
                <option value="">Professional Sector</option>
                {PROFESSIONS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              <input type="text" placeholder="Sub-Sector / Specialization" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required />
              <input type="number" placeholder="Years of Professional Experience" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required min="1" />
            </div>

            <div className="space-y-6">
              <input type="text" placeholder="Languages Spoken (e.g., English, Hebrew, Russian)" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required />
              <textarea rows={5} placeholder="Professional Description & Bio" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 resize-none" required></textarea>
              
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 border-dashed text-center">
                <label className="cursor-pointer text-blue-600 font-bold hover:underline">
                  <span>Upload CV / Resume (Optional)</span>
                  <input type="file" className="hidden" accept=".pdf,.doc,.docx" />
                </label>
                <p className="text-xs text-gray-500 mt-2">PDF, DOC, DOCX up to 5MB</p>
              </div>
            </div>

            <button type="submit" className="w-full bg-blue-900 text-white py-5 rounded-xl font-black text-xl hover:bg-blue-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1">
              Submit Expert Application
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
