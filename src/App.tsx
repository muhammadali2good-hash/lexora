/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import FeedbackPage from './components/FeedbackPage';
import { PageView } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<PageView>('landing');

  // Parse path on initial load and handle back/forward navigation
  useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname;
      if (path === '/feedback') {
        setCurrentView('feedback');
      } else {
        setCurrentView('landing');
      }
    };

    // Run once on load
    handleLocationChange();

    // Listen for browser navigation (back/forward)
    window.addEventListener('popstate', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, []);

  // Native programmatic route navigation
  const navigateTo = (view: PageView) => {
    const targetPath = view === 'feedback' ? '/feedback' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    setCurrentView(view);
    // Smooth scroll to top when changing views
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div id="lexora-app-root">
      {currentView === 'landing' ? (
        <LandingPage onNavigateToFeedback={() => navigateTo('feedback')} />
      ) : (
        <FeedbackPage onBack={() => navigateTo('landing')} />
      )}
    </div>
  );
}

