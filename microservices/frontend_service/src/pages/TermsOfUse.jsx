import React from 'react';
import { Scale, FileText } from 'lucide-react';
import PremiumBackground from '../components/PremiumBackground';

const TermsOfUse = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black py-16 relative overflow-hidden">
      {/* Premium Background */}
      <PremiumBackground variant="default" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="bg-gray-800 p-4 rounded-full border border-gray-700">
              <Scale className="h-12 w-12 text-emerald-400" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-green-400 bg-clip-text text-transparent mb-4">
            Terms of Use
          </h1>
          <p className="text-gray-500">Last updated: {new Date().toLocaleDateString()}</p>
        </div>

        {/* Content */}
        <div className="bg-gray-900/80 backdrop-blur-xl rounded-3xl shadow-xl shadow-black/30 p-8 md:p-12 space-y-8 border border-gray-800">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Acceptance of Terms</h2>
            <p className="text-gray-400 leading-relaxed">
              By accessing and using SkillHub, you accept and agree to be bound by these terms and conditions. 
              SkillHub is a platform for sharing skills, solving problems, and connecting professionals - Learn, Share, Grow.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. About SkillHub</h2>
            <p className="text-gray-400 leading-relaxed">
              SkillHub is a platform that connects professionals who want to share their skills with 
              those who want to learn. Additionally, users can share problems they're facing and get help from 
              others who can solve them. We facilitate connections but are not responsible for the outcomes 
              of individual interactions between users.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. User Account</h2>
            <p className="text-gray-400 leading-relaxed">
              You are responsible for maintaining the confidentiality of your account and password. You agree 
              to provide accurate information when creating your account, sharing skills, and submitting problems. 
              SkillHub reserves the right to remove accounts that violate these terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. Skill Sharing & Problem Solving Guidelines</h2>
            <p className="text-gray-400 leading-relaxed mb-4">
              When using SkillHub, you agree to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-400 ml-4">
              <li>Provide accurate information about your skills and experience</li>
              <li>Submit genuine problems that need help</li>
              <li>Respect other users and maintain professional communication</li>
              <li>Not use the platform for spam, fraud, or illegal activities</li>
              <li>Not share misleading or false information</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Points & Rewards</h2>
            <p className="text-gray-400 leading-relaxed">
              Users earn points for sharing skills (+40 points) and solving problems (+60 points). 
              Points can be converted to INR at a rate of 10 points = ₹1, with a minimum redemption threshold 
              of 200 points. SkillHub reserves the right to modify the points system at any time.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">6. Platform Usage</h2>
            <p className="text-gray-400 leading-relaxed">
              SkillHub provides a platform for skill sharing, problem solving, and professional discovery. 
              Any arrangements made between individual users are outside the scope of SkillHub's responsibility.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">7. Disclaimer</h2>
            <p className="text-gray-400 leading-relaxed">
              SkillHub is provided on an 'as is' basis. We do not guarantee the accuracy, quality, or 
              reliability of skills shared or problems solved by users. Users are responsible for verifying 
              information and making their own decisions about connecting with others.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">8. Limitation of Liability</h2>
            <p className="text-gray-400 leading-relaxed">
              SkillHub is not liable for any outcomes resulting from connections or interactions between 
              users. We provide a platform for discovery, skill sharing, and problem solving only.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">9. Modifications</h2>
            <p className="text-gray-400 leading-relaxed">
              SkillHub may update these terms at any time. Continued use of the platform after changes 
              constitutes acceptance of the new terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">10. Contact Information</h2>
            <p className="text-gray-400 leading-relaxed">
              If you have questions about these Terms of Use, please contact us:
            </p>
            <div className="mt-4 p-4 bg-gray-800/50 rounded-xl border border-gray-700">
              <p className="text-gray-300">Email: skillhub@gmail.com</p>
            </div>
          </section>
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <p className="text-gray-500 mb-6">
            By using SkillHub, you acknowledge that you have read and agree to these terms
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a
              href="/skills"
              className="inline-block bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 text-white px-8 py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              Browse Skills
            </a>
            <a
              href="/problems"
              className="inline-block bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 text-white px-8 py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              Solve Problems
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsOfUse;
