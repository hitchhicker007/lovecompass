import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { useAuthStore } from '@/store/auth';
import LandingPage from '@/pages/Landing';
import AuthPage from '@/pages/Auth';
import AppLayout from '@/components/layout/AppLayout';
import OnboardingPage from '@/pages/Onboarding';
import HomePage from '@/pages/Home';
import JourneyPlayPage from '@/pages/JourneyPlay';
import JourneyRevealPage from '@/pages/JourneyReveal';
import JoinJourneyPage from '@/pages/JoinJourney';
import CategoriesPage from '@/pages/Categories';
import DeckPlayPage from '@/pages/DeckPlay';
import RevealPage from '@/pages/Reveal';
import DateNightPage from '@/pages/DateNight';
import ProtectedRoute from '@/components/ProtectedRoute';

function App() {
  const { initializeAuth } = useAuthStore();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        
        {/* Journey invite link - auth-gated */}
        <Route
          path="/join/:token"
          element={
            <ProtectedRoute>
              <JoinJourneyPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          {/* Default to Home (Journeys list) */}
          <Route index element={<Navigate to="/app/home" replace />} />
          <Route path="home" element={<HomePage />} />
          <Route path="onboarding" element={<OnboardingPage />} />
          
          {/* Journey routes */}
          <Route path="journeys/:journeyId/play" element={<JourneyPlayPage />} />
          <Route path="journeys/:journeyId/reveal" element={<JourneyRevealPage />} />
          
          {/* Legacy deck routes (kept for backwards compatibility) */}
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="decks/:deckId/play" element={<DeckPlayPage />} />
          <Route path="decks/:deckId/reveal" element={<RevealPage />} />
          
          <Route path="date-night" element={<DateNightPage />} />
        </Route>
      </Routes>

      <Toaster />
    </>
  );
}

export default App;
