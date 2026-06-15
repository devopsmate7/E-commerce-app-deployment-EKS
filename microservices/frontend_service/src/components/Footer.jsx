import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="relative bg-gradient-to-b from-gray-900 via-gray-900 to-black text-white mt-auto overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="text-white text-xl font-bold mb-4 tracking-tight">Skill Hub Connect</h3>
            <p className="text-sm text-gray-300 leading-relaxed mb-4">
              Connect • Share • Grow - A platform where professionals share skills, solve problems, and help each other grow.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white text-lg font-bold mb-4 tracking-tight">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/about" className="text-gray-300 hover:text-white transition-colors duration-200">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/skills" className="text-gray-300 hover:text-emerald-400 transition-colors duration-200">
                  Browse Skills
                </Link>
              </li>
              <li>
                <Link to="/submit-skill" className="text-gray-300 hover:text-emerald-400 transition-colors duration-200">
                  Share Your Skill
                </Link>
              </li>
              <li>
                <Link to="/problems" className="text-gray-300 hover:text-orange-400 transition-colors duration-200">
                  Solve Problems
                </Link>
              </li>
              <li>
                <Link to="/submit-problem" className="text-gray-300 hover:text-orange-400 transition-colors duration-200">
                  Share Your Problem
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-gray-300 hover:text-white transition-colors duration-200">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-white text-lg font-bold mb-4 tracking-tight">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/terms" className="text-gray-300 hover:text-white transition-colors duration-200">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-gray-300 hover:text-white transition-colors duration-200">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white text-lg font-bold mb-4 tracking-tight">Get In Touch</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-gray-400" />
                <a 
                  href="mailto:skillhub@gmail.com" 
                  className="text-gray-300 hover:text-white transition-colors duration-200"
                >
                  skillhub@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gray-400" />
                <span className="text-gray-300">India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm">
            <p className="text-gray-300">
              © 2025 Skill Hub Connect. All rights reserved.
            </p>
            <p className="text-gray-300 mt-2 md:mt-0">
              Made with ❤️ for Technology Enthusiasts.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
