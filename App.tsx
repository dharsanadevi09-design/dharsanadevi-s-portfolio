// App.tsx

import React, { useEffect, useState } from 'react';
// import { fetchPortfolioContent } from './services/geminiService'; // REMOVED: No more Gemini
import { PortfolioData } from './types';
// FIX: Adding explicit .tsx extension for reliable build resolution
import Navigation from './components/Navigation.tsx';
import Hero from './components/Hero.tsx'; 
import About from './components/About.tsx';
import Services from './components/Services.tsx';
import Consultation from './components/Consultation.tsx';
import Skills from './components/Skills.tsx';
import Experience from './components/Experience.tsx';
import Contact from './components/Contact.tsx';
import Footer from './components/Footer.tsx';
import Login from './components/Login.tsx';
import AdminPanel from './components/AdminPanel.tsx';

type ViewState = 'portfolio' | 'login' | 'admin' | 'talk';

// --- SERVICE FUNCTIONS ---

// --- MODIFIED: The URL is now declared once globally for use in all data functions ---
// This is the cleanest way to handle Vite env vars in global scope.
const BASE_URL = 'http://localhost:3001/api/portfolio'; 

// Function to fetch data from the mock backend
const fetchPortfolioData = async (url: string): Promise<PortfolioData> => {
  const response = await fetch(url); 
  if (!response.ok) {
    throw new Error('Failed to fetch data from backend.');
  }
  return response.json();
};

// Function to save data to the mock backend
const savePortfolioData = async (url: string, data: PortfolioData): Promise<void> => {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error('Failed to save data to backend.');
  }
};

// --- App Component ---

const App: React.FC = () => {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<ViewState>('portfolio');

  useEffect(() => {
    const loadData = async () => {
      try {
        // --- MODIFIED: Pass BASE_URL to the function ---
        const content = await fetchPortfolioData(BASE_URL);
        setData(content);
        // -----------------------------------------------------------------
      } catch (err) {
        console.error(err);
        // --- MODIFIED: Use BASE_URL in the error message ---
        setError(`Failed to load portfolio content. Please check if the mock backend server is running on ${BASE_URL}.`);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Animation Observer
  useEffect(() => {
    if (!loading && view === 'portfolio') {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
          }
        });
      }, { threshold: 0.1 });

      const elements = document.querySelectorAll('.reveal');
      elements.forEach((el) => observer.observe(el));

      return () => observer.disconnect();
    }
  }, [loading, view]);

  const handleUpdateData = async (newData: PortfolioData) => {
    try {
        // --- MODIFIED: Pass BASE_URL to the function ---
        await savePortfolioData(BASE_URL, newData);
        setData(newData); // Update local state only after successful save
        alert("Data saved successfully to mock database!");
        // -----------------------------------------------
    } catch (e) {
        console.error(e);
        alert("ERROR: Failed to save data. Check backend server console.");
    }
  };

  const scrollToSection = (id: string) => {
      const el = document.getElementById(id);
      if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
      }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-neutral-800 border-t-white rounded-full animate-spin mb-4"></div>
        <p className="uppercase tracking-widest animate-pulse font-bold">Initializing CMS from Mock Backend...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-3xl font-bold mb-4 text-white border-b border-white pb-2">System Error</h1>
        <p className="text-neutral-500 font-mono mb-6">{error}</p>
        <p className="text-neutral-500 font-mono mb-6">Make sure your Node.js backend server is running on port 3001.</p>
        <button onClick={() => window.location.reload()} className="bg-white text-black px-6 py-2 uppercase font-bold hover:bg-neutral-200 transition-colors rounded-full">
            Retry Connection
        </button>
      </div>
    );
  }

  // Admin View
  if (view === 'admin') {
    return (
      <AdminPanel 
        data={data} 
        onSave={handleUpdateData} 
        onLogout={() => setView('portfolio')} 
      />
    );
  }

  // Talk View (Separate Page)
  if (view === 'talk') {
    return (
      <div className="min-h-screen bg-neutral-950">
        <Consultation 
            data={data} 
            onBack={() => setView('portfolio')}
        />
      </div>
    );
  }

  // Portfolio View (Default)
  return (
    <div className="bg-black text-slate-300 font-sans min-h-screen selection:bg-white/30 selection:text-white relative overflow-x-hidden">
      
      {view === 'login' && (
        <Login 
          onLogin={(success) => {
            if (success) setView('admin');
          }} 
          onCancel={() => setView('portfolio')} 
        />
      )}

      <Navigation logoUrl={data.headerLogo} onNavigate={(v, s) => {
          setView(v);
          if (s) {
              setTimeout(() => scrollToSection(s), 100);
          }
      }} />
      <main>
        <Hero 
            data={data} 
            onServicesClick={() => scrollToSection('services')} 
            onConsultationClick={() => setView('talk')}
        />
        <About data={data} />
        <Services data={data} />
        <Skills data={data} />
        <Experience data={data} />
        <Contact data={data} />
      </main>
      <Footer 
        data={data} 
        onOpenAdmin={() => setView('login')} 
        onNavigate={(section) => scrollToSection(section)}
      />
    </div>
  );
};

export default App;