import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MarqueeTicker from './components/MarqueeTicker';
// WhatsAppWidget removed

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Skills from './pages/Skills';
import SubmitSkill from './pages/SubmitSkill';
import MySkills from './pages/MySkills';
import Problems from './pages/Problems';
import SubmitProblem from './pages/SubmitProblem';
import Profile from './pages/Profile';
import Leaderboard from './pages/Leaderboard';
import FAQ from './pages/FAQ';
import Contact from './pages/Contact';
import TermsOfUse from './pages/TermsOfUse';
import PrivacyPolicy from './pages/PrivacyPolicy';
import About from './pages/About';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <ErrorBoundary>
            <div className="flex flex-col min-h-screen">
              <Navbar />
              <MarqueeTicker />
              <main className="flex-grow">
                <ErrorBoundary>
                  <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/faq" element={<FAQ />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/terms" element={<TermsOfUse />} />
                    <Route path="/privacy" element={<PrivacyPolicy />} />
                    <Route path="/about" element={<About />} />
                    
                    {/* Protected Routes - Skills */}
                    <Route
                      path="/skills"
                      element={
                        <ProtectedRoute>
                          <Skills />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/submit-skill"
                      element={
                        <ProtectedRoute>
                          <SubmitSkill />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/my-skills"
                      element={
                        <ProtectedRoute>
                          <MySkills />
                        </ProtectedRoute>
                      }
                    />
                    
                    {/* Protected Routes - Problems */}
                    <Route
                      path="/problems"
                      element={
                        <ProtectedRoute>
                          <Problems />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/submit-problem"
                      element={
                        <ProtectedRoute>
                          <SubmitProblem />
                        </ProtectedRoute>
                      }
                    />
                    
                    {/* Protected Routes - Profile */}
                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute>
                          <Profile />
                        </ProtectedRoute>
                      }
                    />
                    
                    {/* Leaderboard */}
                    <Route
                      path="/leaderboard"
                      element={
                        <ProtectedRoute>
                          <Leaderboard />
                        </ProtectedRoute>
                      }
                    />
                    
                    {/* Backward compatible - redirect /courses to /skills */}
                    <Route
                      path="/courses"
                      element={
                        <ProtectedRoute>
                          <Skills />
                        </ProtectedRoute>
                      }
                    />
                  </Routes>
                </ErrorBoundary>
              </main>
              <Footer />
              <Toaster position="top-right" />
            </div>
          </ErrorBoundary>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
