import React from 'react';
import { Shield, Lock } from 'lucide-react';
import PremiumBackground from '../components/PremiumBackground';

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black py-16 relative overflow-hidden">
      {/* Premium Background */}
      <PremiumBackground variant="default" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="bg-gray-800 p-4 rounded-full border border-gray-700">
              <Shield className="h-12 w-12 text-emerald-400" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-green-400 bg-clip-text text-transparent mb-4">
            Privacy Policy
          </h1>
          <p className="text-gray-500">Last updated: {new Date().toLocaleDateString()}</p>
        </div>

        {/* Content */}
        <div className="bg-gray-900/80 backdrop-blur-xl rounded-3xl shadow-xl shadow-black/30 p-8 md:p-12 space-y-8 border border-gray-800">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Information We Collect</h2>
            <p className="text-gray-400 leading-relaxed mb-4">
              When you use SkillHub, we collect information that you provide directly to us:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-400 ml-4">
              <li>Name, email address, and phone number for your account</li>
              <li>Skills you choose to share, including descriptions and experience level</li>
              <li>Problems you submit and details about the issues you're facing</li>
              <li>Contact information you provide for skill and problem listings</li>
              <li>Communications with our support team</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. How We Use Your Information</h2>
            <p className="text-gray-400 leading-relaxed mb-4">
              We use the information we collect to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-400 ml-4">
              <li>Provide and maintain the SkillHub platform</li>
              <li>Display your skill listings and problem submissions to other users</li>
              <li>Enable connections between skill sharers, learners, and problem solvers</li>
              <li>Track points earned for sharing skills and solving problems</li>
              <li>Respond to your inquiries and provide support</li>
              <li>Improve and enhance our platform</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. Information Sharing</h2>
            <p className="text-gray-400 leading-relaxed mb-4">
              When you share a skill or submit a problem on SkillHub, your contact information (name, phone, email) 
              is visible to other users so they can connect with you to help or learn. We do not sell your personal information 
              to third parties.
            </p>
            <p className="text-gray-400 leading-relaxed">
              We may share information when required by law or to protect our legal rights.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. Data Security</h2>
            <p className="text-gray-400 leading-relaxed">
              We implement appropriate security measures to protect your personal information, including:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-400 ml-4 mt-4">
              <li>Secure password storage</li>
              <li>Encrypted data transmission</li>
              <li>Regular security updates</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Your Rights</h2>
            <p className="text-gray-400 leading-relaxed mb-4">
              You have the right to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-400 ml-4">
              <li>Access your personal information</li>
              <li>Edit or update your skill listings and problem submissions</li>
              <li>Delete your account and all associated data</li>
              <li>Opt-out of any marketing communications</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">6. Contact Us</h2>
            <p className="text-gray-400 leading-relaxed mb-4">
              If you have questions about this Privacy Policy, please contact us:
            </p>
            <div className="p-4 bg-gray-800/50 rounded-xl border border-gray-700">
              <p className="text-gray-300">Email: skillhub@gmail.com</p>
              <p className="text-gray-300">Location: India</p>
            </div>
          </section>
        </div>

        {/* Trust Badge */}
        <div className="mt-12 bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 rounded-3xl p-8 text-center text-white shadow-2xl shadow-emerald-900/30">
          <Lock className="h-12 w-12 mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-2">Your Privacy Matters</h3>
          <p className="text-emerald-100">
            We are committed to protecting your information and being transparent about our practices
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
