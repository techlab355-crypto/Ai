
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Workspace } from './components/Workspace';
import { AdminPanel } from './components/AdminPanel';
import { Home } from './components/Home';
import { Auth } from './components/Auth';
import { PricingModal } from './components/PricingModal';
import { MediaJob, ProcessStatus, MediaType, User, AuthState } from './types';

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({ user: null, isAuthenticated: false });
  const [currentView, setCurrentView] = useState<'home' | 'workspace' | 'admin'>('home');
  const [activeJob, setActiveJob] = useState<MediaJob | null>(null);
  const [jobs, setJobs] = useState<MediaJob[]>([]);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Initialize Guest User if no auth exists
  useEffect(() => {
    const savedAuth = localStorage.getItem('pro_editor_auth');
    if (savedAuth) {
      const parsedAuth = JSON.parse(savedAuth);
      setAuth(parsedAuth);
      loadUserJobs(parsedAuth.user.id);
    } else {
      // Set a temporary guest user so the UI has data to work with
      const guestUser: User = {
        id: 'guest_mode',
        email: '',
        name: 'Guest User',
        credits: 5,
        tier: 'FREE',
        role: 'USER'
      };
      setAuth({ user: guestUser, isAuthenticated: false });
      loadUserJobs('guest_mode');
    }
  }, []);

  const loadUserJobs = (userId: string) => {
    const savedJobs = localStorage.getItem(`pro_jobs_${userId}`);
    if (savedJobs) {
      setJobs(JSON.parse(savedJobs));
    } else {
      setJobs([]);
    }
  };

  const saveJobsToLocal = (updatedJobs: MediaJob[]) => {
    if (auth.user) {
      localStorage.setItem(`pro_jobs_${auth.user.id}`, JSON.stringify(updatedJobs));
    }
  };

  const handleLogin = (user: User) => {
    const newAuth = { user, isAuthenticated: true };
    setAuth(newAuth);
    localStorage.setItem('pro_editor_auth', JSON.stringify(newAuth));
    loadUserJobs(user.id);
    setIsAuthOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('pro_editor_auth');
    const guestUser: User = {
      id: 'guest_mode',
      email: '',
      name: 'Guest User',
      credits: 5,
      tier: 'FREE',
      role: 'USER'
    };
    setAuth({ user: guestUser, isAuthenticated: false });
    setJobs([]);
    setCurrentView('home');
  };

  const handleFileUpload = (file: File) => {
    if (!auth.user) return;

    const type = file.type.startsWith('video') ? MediaType.VIDEO : MediaType.IMAGE;
    const newJob: MediaJob = {
      id: Math.random().toString(36).substr(2, 9),
      userId: auth.user.id,
      type,
      status: ProcessStatus.IDLE,
      progress: 0,
      originalUrl: URL.createObjectURL(file),
      config: {
        superResolution: '4K',
        faceRestore: true,
        denoise: 30,
        deblur: 20,
        colorCorrection: true,
        brightness: 0,
        contrast: 0,
        sharpness: 50,
        brilliance: 20,
        frameInterpolation: type === MediaType.VIDEO ? '60fps' : undefined,
        stabilization: type === MediaType.VIDEO ? true : undefined
      },
      createdAt: Date.now(),
      name: file.name,
      fileSize: (file.size / (1024 * 1024)).toFixed(2) + ' MB'
    };
    
    const newJobs = [newJob, ...jobs];
    setJobs(newJobs);
    saveJobsToLocal(newJobs);
    setActiveJob(newJob);
    setCurrentView('workspace');
  };

  const updateJob = (updatedJob: MediaJob) => {
    const newJobs = jobs.map(j => j.id === updatedJob.id ? updatedJob : j);
    setJobs(newJobs);
    saveJobsToLocal(newJobs);
    if (activeJob?.id === updatedJob.id) {
      setActiveJob(updatedJob);
    }
  };

  const handleDeductCredits = (amount: number) => {
    if (!auth.user) return;
    const updatedUser = { ...auth.user, credits: Math.max(0, auth.user.credits - amount) };
    const newAuth = { ...auth, user: updatedUser };
    setAuth(newAuth);
    
    if (auth.isAuthenticated) {
      localStorage.setItem('pro_editor_auth', JSON.stringify(newAuth));
      const users = JSON.parse(localStorage.getItem('pro_editor_users') || '[]');
      const updatedUsers = users.map((u: User) => u.id === updatedUser.id ? updatedUser : u);
      localStorage.setItem('pro_editor_users', JSON.stringify(updatedUsers));
    }
  };

  return (
    <Layout 
      currentView={currentView} 
      setView={setCurrentView} 
      user={auth.user} 
      isAuthenticated={auth.isAuthenticated}
      onLogout={handleLogout}
      onOpenPricing={() => setIsPricingOpen(true)}
      onOpenAuth={() => setIsAuthOpen(true)}
    >
      {currentView === 'home' && (
        <Home 
          user={auth.user}
          isAuthenticated={auth.isAuthenticated}
          onUpload={handleFileUpload} 
          recentJobs={jobs} 
          onSelectJob={(job) => {
            setActiveJob(job);
            setCurrentView('workspace');
          }}
          onOpenPricing={() => setIsPricingOpen(true)}
          onOpenAuth={() => setIsAuthOpen(true)}
        />
      )}
      {currentView === 'workspace' && activeJob && (
        <Workspace 
          job={activeJob} 
          onUpdateJob={updateJob}
          user={auth.user}
          onDeductCredits={handleDeductCredits}
        />
      )}
      {currentView === 'admin' && <AdminPanel currentUser={auth.user} />}
      
      <PricingModal isOpen={isPricingOpen} onClose={() => setIsPricingOpen(false)} />
      
      {isAuthOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="relative w-full max-w-md">
            <button 
              onClick={() => setIsAuthOpen(false)}
              className="absolute -top-12 right-0 p-2 text-zinc-500 hover:text-white"
            >
              Close
            </button>
            <Auth onLogin={handleLogin} />
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
