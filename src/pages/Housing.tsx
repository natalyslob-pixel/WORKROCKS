import React, { useState } from 'react';

export default function Housing() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-white p-10 rounded-3xl shadow-2xl text-center">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">✓</div>
          <h2 className="text-3xl font-black mb-4 text-gray-900">Thank you for registering!</h2>
          <p className="text-gray-600 mb-8">Your request has been received by the Workrocks system. The details have been forwarded to relevant developers and you will receive offers for suitable projects.</p>
          <button onClick={() => setSubmitted(false)} className="bg-blue-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-800 transition">Submit Another Request</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-24 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-black text-blue-900 mb-6 uppercase tracking-tight">Housing Tenders Program</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">Register to receive new apartment offers from developers under special conditions.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white p-6 rounded-2xl shadow-md border-t-4 border-blue-600">
            <h3 className="font-bold text-lg mb-2">Up to 10% Discount</h3>
            <p className="text-gray-600 text-sm">Exclusive developer discounts for Workrocks members.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-md border-t-4 border-emerald-600">
            <h3 className="font-bold text-lg mb-2">Low Down Payment</h3>
            <p className="text-gray-600 text-sm">Only 10-15% required at contract signing.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-md border-t-4 border-amber-500">
            <h3 className="font-bold text-lg mb-2">No Index Linkage</h3>
            <p className="text-gray-600 text-sm">Balance payment is not linked to construction indexes.</p>
          </div>
        </div>

        <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-2xl border border-gray-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-600 to-emerald-400"></div>
          
          <h2 className="text-3xl font-black mb-10 text-gray-900 border-b border-gray-100 pb-6">Registration Form</h2>
          
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-blue-900">1. Personal Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input type="text" placeholder="Full Name" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required />
                <input type="tel" placeholder="Mobile Phone" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required />
                <input type="email" placeholder="Email Address" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required />
                <select className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600">
                  <option value="">Country of Residence</option>
                  <option value="Israel">Israel</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-bold text-blue-900">2. Property Preferences</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <select className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required>
                  <option value="">Country of Purchase</option>
                  <option value="Israel">Israel</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Other">Other</option>
                </select>
                <input type="text" placeholder="Desired City" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required />
                <select className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required>
                  <option value="">Apartment Type</option>
                  <option value="2">2 Rooms</option>
                  <option value="3">3 Rooms</option>
                  <option value="4">4 Rooms</option>
                  <option value="5">5 Rooms</option>
                  <option value="Garden">Garden Apartment</option>
                  <option value="Penthouse">Penthouse</option>
                  <option value="Any">Doesn't Matter</option>
                </select>
                <select className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required>
                  <option value="">Estimated Budget</option>
                  <option value="<2M">Up to 2,000,000 ILS</option>
                  <option value="2M-3M">2,000,000 - 3,000,000 ILS</option>
                  <option value=">3M">Over 3,000,000 ILS</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-bold text-blue-900">3. Financial & Timeline</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <select className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required>
                  <option value="">Available Equity</option>
                  <option value="<200k">Up to 200,000 ILS</option>
                  <option value="200k-400k">200,000 - 400,000 ILS</option>
                  <option value="400k-700k">400,000 - 700,000 ILS</option>
                  <option value=">700k">Over 700,000 ILS</option>
                </select>
                <select className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600" required>
                  <option value="">Desired Purchase Timeline</option>
                  <option value="Immediate">Immediate</option>
                  <option value="3m">Within 3 Months</option>
                  <option value="6m">Within 6 Months</option>
                  <option value="12m">Within 1 Year</option>
                </select>
              </div>
              <textarea rows={4} placeholder="Additional Notes (e.g., desired area, proximity to sea, investment property...)" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 resize-none"></textarea>
            </div>

            <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
              <label className="flex items-start gap-4 cursor-pointer">
                <input type="checkbox" className="mt-1 w-5 h-5 text-blue-600 rounded focus:ring-blue-500" required />
                <span className="text-sm text-gray-700 leading-relaxed">
                  I confirm that this is a registration to receive offers under the developer housing tenders program. The apartments are from developers only (not purchasing groups). Expected occupancy is up to 12 months. All transactions are subject to signing a contract with the developer and include legal guarantees.
                </span>
              </label>
            </div>

            <button type="submit" className="w-full bg-emerald-600 text-white py-5 rounded-xl font-black text-xl hover:bg-emerald-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1">
              Register for Housing Offers
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
