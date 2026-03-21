import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Building2, Home, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import ProjectForm from '../components/RealEstate/ProjectForm';
import PropertyForm from '../components/RealEstate/PropertyForm';

const PublishListing: React.FC = () => {
  const [step, setStep] = useState<'selection' | 'form'>('selection');
  const [type, setType] = useState<'project' | 'property' | null>(null);
  const navigate = useNavigate();

  const handleSelect = (selectedType: 'project' | 'property') => {
    setType(selectedType);
    setStep('form');
  };

  if (step === 'selection') {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 pb-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-blue-900 mb-4">Choose Your Listing Type</h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Whether you are a contractor building a new project or an individual selling your home, we have the right tools for you.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Project Option */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSelect('project')}
              className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 cursor-pointer hover:shadow-xl hover:border-blue-900/20 transition-all group"
            >
              <div className="w-16 h-16 bg-blue-50 text-blue-900 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-900 group-hover:text-white transition-colors">
                <Building2 size={32} />
              </div>
              <h2 className="text-2xl font-bold text-blue-900 mb-4">Publish Project from Contractor</h2>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-3 text-gray-600">
                  <CheckCircle2 size={18} className="text-emerald-500" />
                  Multiple apartment types
                </li>
                <li className="flex items-center gap-3 text-gray-600">
                  <CheckCircle2 size={18} className="text-emerald-500" />
                  Floor plans & technical specs
                </li>
                <li className="flex items-center gap-3 text-gray-600">
                  <CheckCircle2 size={18} className="text-emerald-500" />
                  Project gallery & video
                </li>
                <li className="flex items-center gap-3 text-gray-600">
                  <CheckCircle2 size={18} className="text-emerald-500" />
                  Lead management dashboard
                </li>
              </ul>
              <div className="flex items-center gap-2 text-blue-900 font-bold group-hover:gap-4 transition-all">
                Get Started
                <ArrowRight size={20} />
              </div>
            </motion.div>

            {/* Property Option */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSelect('property')}
              className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 cursor-pointer hover:shadow-xl hover:border-blue-900/20 transition-all group"
            >
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <Home size={32} />
              </div>
              <h2 className="text-2xl font-bold text-blue-900 mb-4">Publish Your Apartment for Sale</h2>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-3 text-gray-600">
                  <CheckCircle2 size={18} className="text-emerald-500" />
                  Quick & easy form
                </li>
                <li className="flex items-center gap-3 text-gray-600">
                  <CheckCircle2 size={18} className="text-emerald-500" />
                  Up to 3 high-quality images
                </li>
                <li className="flex items-center gap-3 text-gray-600">
                  <CheckCircle2 size={18} className="text-emerald-500" />
                  Direct contact with buyers
                </li>
                <li className="flex items-center gap-3 text-gray-600">
                  <CheckCircle2 size={18} className="text-emerald-500" />
                  Admin approval within 24h
                </li>
              </ul>
              <div className="flex items-center gap-2 text-blue-900 font-bold group-hover:gap-4 transition-all">
                Get Started
                <ArrowRight size={20} />
              </div>
            </motion.div>
          </div>

          <div className="mt-12 bg-blue-50 p-6 rounded-2xl flex items-start gap-4 border border-blue-100">
            <Info className="text-blue-900 shrink-0" size={24} />
            <div>
              <h4 className="font-bold text-blue-900 mb-1">Important Note</h4>
              <p className="text-sm text-blue-800/80">
                Private apartment listings require manual approval by our admin team before appearing on the site. 
                Contractor projects are published as drafts and can be submitted for review.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <div className="max-w-5xl mx-auto px-4">
        <button 
          onClick={() => setStep('selection')}
          className="flex items-center gap-2 text-gray-500 hover:text-blue-900 mb-8 font-medium transition-colors"
        >
          <ArrowRight size={20} className="rotate-180" />
          Back to Selection
        </button>

        {type === 'project' ? <ProjectForm /> : <PropertyForm />}
      </div>
    </div>
  );
};

export default PublishListing;
