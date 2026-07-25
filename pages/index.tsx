import Head from 'next/head'
import { useState, useCallback, useMemo } from 'react'
import Hero from '@/components/Hero'
import SolutionsGrid, { type Solution } from '@/components/SolutionsGrid'
import Footer from '@/components/Footer'
import Sidebar from '@/components/Sidebar'
import Header from '@/components/Header'
import FloatingParticles from '@/components/FloatingParticles'
import ThemeSwitcher from '@/components/ThemeSwitcher'
import DigitalIDPage from '@/components/digital-ids/DigitalIDPage'
import VerifyIDPage from '@/components/digital-ids/VerifyIDPage'
import SafeBookingEscrow from '@/components/digital-ids/SafeBookingEscrow'
import SolanaEmergencyAlertDashboard from '@/components/digital-ids/SolanaEmergencyAlertDashboard'
import PlacesNearMe from '@/components/digital-ids/PlacesNearMe'
import WalletContextProvider from '@/components/digital-ids/WalletProvider'
import Chatbot from '@/components/Chatbot'
import MultilingualAI from '@/components/MultilingualAI'
import EmergencyMeshSOS from '@/components/EmergencyMeshSOS'

export default function HomePage() {
  const [currentPage, setCurrentPage] = useState<'home' | 'digital-ids' | 'verify-id' | 'safe-booking' | 'emergency-alerts' | 'places-near-me' | 'emergency-mesh'>('home')
  
  // Memoize handlers to prevent unnecessary re-renders
  const notify = useCallback((message: string) => () => {
    // eslint-disable-next-line no-alert
    alert(message)
  }, [])

  const handleDigitalIDClick = useCallback(() => {
    setCurrentPage('digital-ids')
  }, [])

  const handleVerifyIDClick = useCallback(() => {
    setCurrentPage('verify-id')
  }, [])

  const handleSafeBookingClick = useCallback(() => {
    setCurrentPage('safe-booking')
  }, [])

  const handleEmergencyAlertsClick = useCallback(() => {
    setCurrentPage('emergency-alerts')
  }, [])

  const handlePlacesNearMeClick = useCallback(() => {
    setCurrentPage('places-near-me')
  }, [])

  const handleEmergencyMeshClick = useCallback(() => {
    setCurrentPage('emergency-mesh')
  }, [])

  const handleNavigateHome = useCallback(() => {
    setCurrentPage('home')
  }, [])

  const solutions = useMemo<Solution[]>(() => [
    {
      id: 'digital-ids',
      title: 'Time-limited Digital IDs',
      description: 'Ephemeral IDs to verify tourists without permanent tracking.',
      ctaLabel: 'Create ID',
      ariaLabel: 'Create a time-limited digital ID',
      icon: '🪪',
      onPrimary: handleDigitalIDClick,
      onSecondary: notify('Learn more: Time-limited Digital IDs'),
      imageUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 'verify-id',
      title: 'Verify Digital ID',
      description: 'Check the validity and status of any Digital ID.',
      ctaLabel: 'Verify ID',
      ariaLabel: 'Verify a digital ID',
      icon: '🔍',
      onPrimary: handleVerifyIDClick,
      onSecondary: notify('Learn more: Verify Digital ID'),
      imageUrl: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 'safe-booking',
      title: 'Safe Booking Escrow',
      description: 'Secure tour bookings with blockchain escrow and safety verification.',
      ctaLabel: 'Safe Booking',
      ariaLabel: 'Open safe booking escrow',
      icon: '🛡️',
      onPrimary: handleSafeBookingClick,
      onSecondary: notify('Learn more: Safe Booking Escrow'),
      imageUrl: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 'emergency-alerts',
      title: 'Emergency Alert System',
      description: 'Real-time tourist safety monitoring with panic button and geo-fence alerts.',
      ctaLabel: 'Emergency Alerts',
      ariaLabel: 'Open emergency alert dashboard',
      icon: '🚨',
      onPrimary: handleEmergencyAlertsClick,
      onSecondary: notify('Learn more: Emergency Alert System'),
      imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 'places-near-me',
      title: 'Places Near Me',
      description: 'Discover tourist attractions, historic sites, and points of interest around you with live location tracking.',
      ctaLabel: 'Find Places',
      ariaLabel: 'Open places near me',
      icon: '📍',
      onPrimary: handlePlacesNearMeClick,
      onSecondary: notify('Learn more: Places Near Me'),
      imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 'emergency-mesh',
      title: 'Emergency Mesh SOS',
      description: 'Peer-to-peer emergency communication system using WebRTC and Bluetooth for offline SOS relay.',
      ctaLabel: 'Open Mesh',
      ariaLabel: 'Open emergency mesh SOS',
      icon: '🛰️',
      onPrimary: handleEmergencyMeshClick,
      onSecondary: notify('Learn more: Emergency Mesh SOS'),
      imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 'privacy-controls',
      title: 'Privacy Controls & Consent',
      description: 'Granular consent, data minimization, transparent sharing.',
      ctaLabel: 'Privacy Settings',
      ariaLabel: 'Open privacy settings',
      icon: '🔐',
      onPrimary: notify('Opening Privacy Settings... (demo)'),
      onSecondary: notify('Learn more: Privacy Controls & Consent'),
      imageUrl: 'https://images.unsplash.com/photo-1544198365-3c52d6e6312b?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 'geo-fencing',
      title: 'AI Geo-Fencing & Alerts',
      description: 'Safety zones with smart alerts based on context.',
      ctaLabel: 'Enable Geo-fence',
      ariaLabel: 'Enable AI geo-fencing',
      icon: '📍',
      onPrimary: notify('AI Geo-fence enabled... (demo)'),
      onSecondary: notify('Learn more: AI Geo-Fencing & Alerts'),
      imageUrl: 'https://images.unsplash.com/photo-1502920917128-1aa500764b8a?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 'instant-sos',
      title: 'Instant SOS & Auto E-FIR',
      description: 'One-tap emergency with automated reporting.',
      ctaLabel: 'Try SOS',
      ariaLabel: 'Trigger SOS demo',
      icon: '🚨',
      onPrimary: notify('SOS triggered and E-FIR drafted... (demo)'),
      onSecondary: notify('Learn more: Instant SOS & Auto E-FIR'),
      imageUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 'multilingual-ai',
      title: 'Multilingual AI Assistant',
      description: 'Real-time translate and safety guidance.',
      ctaLabel: 'Open Translator',
      ariaLabel: 'Open multilingual AI translator',
      icon: '🗣️',
      onPrimary: notify('Opening Multilingual AI Assistant... (demo)'),
      onSecondary: notify('Learn more: Multilingual AI Assistant'),
      imageUrl: 'https://images.unsplash.com/photo-1529078155058-5d716f45d604?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 'crowdsourced-reporting',
      title: 'Crowdsourced Reporting (Tokens)',
      description: 'Community safety reports with token rewards.',
      ctaLabel: 'Report Issue',
      ariaLabel: 'Report an issue',
      icon: '🪙',
      onPrimary: notify('Opening report form... (demo)'),
      onSecondary: notify('Learn more: Crowdsourced Reporting (Tokens)'),
      imageUrl: 'https://images.unsplash.com/photo-1492724441997-5dc865305da7?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 'wearables',
      title: 'Ultra-low-power Wearables',
      description: 'Long-lasting beacons for off-grid safety.',
      ctaLabel: 'Request Wearable',
      ariaLabel: 'Request a wearable device',
      icon: '⌚',
      onPrimary: notify('Requesting demo wearable... (demo)'),
      onSecondary: notify('Learn more: Ultra-low-power Wearables'),
      imageUrl: 'https://images.unsplash.com/photo-1533849481248-69b7c3f9a493?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 'safety-circles',
      title: 'Safety Circles (Family / Tour Groups)',
      description: 'Share live status with chosen circles.',
      ctaLabel: 'Create Circle',
      ariaLabel: 'Create a safety circle',
      icon: '🫶',
      onPrimary: notify('Creating safety circle... (demo)'),
      onSecondary: notify('Learn more: Safety Circles'),
      imageUrl: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 'safety-score',
      title: 'Safety Score & Gamification',
      description: 'Earn points for safe choices.',
      ctaLabel: 'View Score',
      ariaLabel: 'View your safety score',
      icon: '🏅',
      onPrimary: notify('Fetching safety score... (demo)'),
      onSecondary: notify('Learn more: Safety Score & Gamification'),
      imageUrl: 'https://images.unsplash.com/photo-1533139502658-0198f920d8ae?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 'heatmaps',
      title: 'Real-time Heatmaps & Dashboards',
      description: 'Visualize hotspots and trends securely.',
      ctaLabel: 'View Dashboard',
      ariaLabel: 'Open real-time dashboard',
      icon: '🗺️',
      onPrimary: notify('Opening dashboard... (demo)'),
      onSecondary: notify('Learn more: Real-time Heatmaps & Dashboards'),
      imageUrl: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?q=80&w=800&auto=format&fit=crop',
    },
  ], [handleDigitalIDClick, handleVerifyIDClick, handleSafeBookingClick, handleEmergencyAlertsClick])

  return (
    <>
      <Head>
        <title>Smart Tourist Safety — Trusted Safety Platform</title>
        <meta name="description" content="Privacy-first safety tools for tourists, tourism boards, and law enforcement." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta property="og:title" content="Smart Tourist Safety" />
        <meta property="og:description" content="Trustworthy, privacy-first safety tools for travelers and cities." />
        <meta property="og:type" content="website" />
      </Head>

      <div className="min-h-screen relative overflow-hidden">
        {/* Theme switcher */}
        <ThemeSwitcher />
        
        {/* Enhanced background with theme-appropriate patterns */}
        <div key="bg-pattern" className="fixed inset-0 bg-pattern-light"></div>
        
        {/* Floating particles background */}
        <FloatingParticles key="particles" />
        
        {/* Animated gradient orbs - Theme-appropriate */}
        <div key="gradient-orbs" aria-hidden className="pointer-events-none fixed inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-green-500/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-blue-400/5 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '4s' }}></div>
          <div className="absolute top-1/4 right-1/3 w-48 h-48 bg-green-400/8 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '6s' }}></div>
        </div>
        
        <WalletContextProvider key="wallet-provider">
          <div key="main-content" className="relative z-10 text-text">
            <Sidebar 
              key="sidebar"
              solutions={solutions.map(({ id, title, icon }: Solution) => ({ 
                id, 
                label: shortLabel(title), 
                icon,
                onClick: id === 'digital-ids' ? handleDigitalIDClick : 
                         id === 'verify-id' ? handleVerifyIDClick :
                         id === 'safe-booking' ? handleSafeBookingClick :
                         id === 'emergency-alerts' ? handleEmergencyAlertsClick :
                         id === 'places-near-me' ? handlePlacesNearMeClick :
                         id === 'emergency-mesh' ? handleEmergencyMeshClick : undefined
              }))} 
              currentPage={currentPage}
              onNavigateHome={handleNavigateHome}
            />
            <Header key="header" />
            <main id="top" className="lg:pl-80">
              {currentPage === 'home' ? (
                <div key="home">
                  <Hero onPrimaryCta={notify('Exploring solutions... (demo)')} onSecondaryCta={notify('Jumping to solutions... (demo)')} />
                  <SolutionsGrid solutions={solutions} />
                  <Footer />
                </div>
              ) : currentPage === 'digital-ids' ? (
                <DigitalIDPage key="digital-ids" />
              ) : currentPage === 'verify-id' ? (
                <VerifyIDPage key="verify-id" />
              ) : currentPage === 'safe-booking' ? (
                <SafeBookingEscrow key="safe-booking" />
              ) : currentPage === 'emergency-alerts' ? (
                <SolanaEmergencyAlertDashboard key="emergency-alerts" />
              ) : currentPage === 'places-near-me' ? (
                <PlacesNearMe key="places-near-me" />
              ) : currentPage === 'emergency-mesh' ? (
                <EmergencyMeshSOS key="emergency-mesh" onClose={handleNavigateHome} />
              ) : null}
            </main>

            {/* AI Chatbot Assistant - Right Corner */}
            <Chatbot />
            
            {/* Multilingual AI Assistant - Left Corner */}
            <MultilingualAI />
          </div>
        </WalletContextProvider>
      </div>
    </>
  )
}

function shortLabel(title: string): string {
  const map: Record<string, string> = {
    'Time-limited Digital IDs': 'Digital IDs',
    'Verify Digital ID': 'Verify ID',
    'Safe Booking Escrow': 'Safe Booking',
    'Emergency Alert System': 'Emergency Alerts',
    'Places Near Me': 'Places Near Me',
    'Emergency Mesh SOS': 'Mesh SOS',
    'Privacy Controls & Consent': 'Privacy',
    'AI Geo-Fencing & Alerts': 'Geo-fence',
    'Instant SOS & Auto E-FIR': 'SOS',
    'Multilingual AI Assistant': 'Assistant',
    'Crowdsourced Reporting (Tokens)': 'Reporting',
    'Ultra-low-power Wearables': 'Wearables',
    'Safety Circles (Family / Tour Groups)': 'Circles',
    'Safety Score & Gamification': 'Score',
    'Real-time Heatmaps & Dashboards': 'Dashboards',
  }
  return map[title] ?? title
}



