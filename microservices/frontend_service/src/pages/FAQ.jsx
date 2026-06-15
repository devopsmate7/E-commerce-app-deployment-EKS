import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import PremiumBackground from '../components/PremiumBackground';

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      category: "About SkillHub",
      questions: [
        {
          q: "What is SkillHub?",
          a: "SkillHub is a platform where professionals can share their skills, solve problems, and help each other grow. Whether you're an expert in Python, Docker, Cloud Computing, or any technology, you can share your knowledge, help solve problems, and connect with people who want to learn from you."
        },
        {
          q: "How does SkillHub work?",
          a: "SkillHub has two main features: (1) Share Your Skills - where you can list your expertise and help others learn, and (2) Share & Solve Problems - where you can post issues you're facing or help solve problems shared by others. You earn points for both sharing skills and solving problems!"
        },
        {
          q: "Who can use SkillHub?",
          a: "Anyone with a skill to share, a problem to solve, or a desire to learn! Whether you're a software developer, system administrator, cloud engineer, or any technology professional, you can use SkillHub to connect with others."
        }
      ]
    },
    {
      category: "Sharing Skills",
      questions: [
        {
          q: "How do I share my skill on SkillHub?",
          a: "Simply create an account, click on 'Share Your Skill', fill out a form with your skill details, experience level, and contact information. Once submitted, your skill will be visible to everyone looking to learn. You earn +40 points for each skill you share!"
        },
        {
          q: "What skills can I share?",
          a: "You can share any technology-related skill! Programming languages (Python, Java, JavaScript), DevOps tools (Docker, Kubernetes, Jenkins), Cloud platforms (AWS, Azure, GCP), databases, and much more."
        },
        {
          q: "Can I share multiple skills?",
          a: "Yes! You can share as many skills as you're proficient in. Each skill will have its own listing, making it easy for learners to find exactly what they need."
        }
      ]
    },
    {
      category: "Sharing & Solving Problems",
      questions: [
        {
          q: "How do I share a problem I'm facing?",
          a: "Click on 'Share Your Problem' from the navigation menu. Fill in the tool/technology name (e.g., Jenkins, GitHub Actions), describe your problem in detail, and provide your contact information. Others can then reach out to help you solve it."
        },
        {
          q: "How do I solve someone else's problem?",
          a: "Browse the 'Solve Problems' page to see all problems shared by others. Find one you can help with, contact the person directly using their provided phone or email, and help them resolve their issue. You earn +60 points for each problem you help solve!"
        },
        {
          q: "What types of problems can I share?",
          a: "You can share any technology-related issues you're facing - CI/CD pipeline problems, cloud configuration issues, code debugging challenges, deployment errors, etc. The more details you provide, the easier it is for others to help."
        }
      ]
    },
    {
      category: "Points & Rewards",
      questions: [
        {
          q: "How do I earn points on SkillHub?",
          a: "You earn points by contributing to the platform: +40 points for each skill you share, and +60 points for each problem you help solve. The more you contribute, the more points you earn!"
        },
        {
          q: "What can I do with my points?",
          a: "Points can be converted to INR rewards at a rate of 10 points = ₹1. Once you reach a minimum of 200 points, you can redeem them for rewards. Top contributors are also featured on the leaderboard!"
        },
        {
          q: "How do I check my points and rank?",
          a: "Visit the 'Leaderboard' page to see your current points and ranking compared to other contributors. You can also check your points in your profile section."
        }
      ]
    },
    {
      category: "Account & Support",
      questions: [
        {
          q: "How do I create an account?",
          a: "Click 'Sign Up', enter your name, email, and create a password. Once registered, you can log in and start sharing skills, solving problems, and earning points!"
        },
        {
          q: "Can I edit or remove my listings?",
          a: "Yes! Log into your account, go to 'My Profile', and you can view, edit, or delete any of your skill listings or problem submissions at any time."
        },
        {
          q: "How do I contact SkillHub support?",
          a: "You can reach us via email at skillhub@gmail.com. We typically respond within 24-48 hours on weekdays."
        }
      ]
    }
  ];

  const toggleFAQ = (categoryIndex, questionIndex) => {
    const index = `${categoryIndex}-${questionIndex}`;
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black py-16 relative overflow-hidden">
      {/* Premium Background */}
      <PremiumBackground variant="default" />

      <div className="relative z-10">
        {/* Header */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="bg-gray-800 p-4 rounded-full border border-gray-700">
                <HelpCircle className="h-12 w-12 text-emerald-400" />
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-green-400 bg-clip-text text-transparent mb-4">
              Frequently Asked Questions
            </h1>
            <p className="text-xl text-gray-400">
              Learn more about how SkillHub works - Learn, Share, Grow
            </p>
          </div>
        </div>

        {/* FAQ Sections */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {faqs.map((category, categoryIndex) => (
            <div key={categoryIndex} className="mb-12">
              <h2 className="text-2xl font-bold text-white mb-6 pb-3 border-b-2 border-emerald-500">
                {category.category}
              </h2>
              <div className="space-y-4">
                {category.questions.map((faq, questionIndex) => {
                  const index = `${categoryIndex}-${questionIndex}`;
                  const isOpen = openIndex === index;

                  return (
                    <div
                      key={questionIndex}
                      className="bg-gray-900/80 backdrop-blur-xl rounded-xl shadow-lg shadow-black/30 border border-gray-800 overflow-hidden hover:border-gray-700 transition-all duration-300"
                    >
                      <button
                        onClick={() => toggleFAQ(categoryIndex, questionIndex)}
                        className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-gray-800/50 transition-colors duration-200"
                      >
                        <span className="font-semibold text-gray-100 pr-4">
                          {faq.q}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="h-5 w-5 text-emerald-400 flex-shrink-0" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-gray-500 flex-shrink-0" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="px-6 pb-5 pt-2">
                          <p className="text-gray-400 leading-relaxed">{faq.a}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Contact CTA */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
          <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 rounded-3xl p-12 text-center text-white shadow-2xl shadow-emerald-900/30">
            <h2 className="text-3xl font-bold mb-4">
              Still Have Questions?
            </h2>
            <p className="text-xl mb-8 text-emerald-100">
              We're here to help! Reach out to our team
            </p>
            <a
              href="mailto:skillhub@gmail.com"
              className="inline-block bg-white text-emerald-600 px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              Email Us
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
