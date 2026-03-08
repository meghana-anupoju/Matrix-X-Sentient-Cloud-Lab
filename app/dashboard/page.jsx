'use client';

import { useState, useEffect } from 'react';
import ChatInterface from '@/components/chat/ChatInterface';
import SkillProfilePanel from '@/components/ui/SkillProfilePanel';
import LabSimulator from '@/components/ui/LabSimulator';
import { Menu, X, Sparkles, TrendingUp, Activity, User as UserIcon } from 'lucide-react';

// For demo purposes, using a hardcoded student ID
// In production, this would come from authentication
const DEMO_STUDENT_ID = '000000000000000000000001'; // This will be replaced after seeding

export default function DashboardPage() {
  const [userId, setUserId] = useState(null);
  const [userName, setUserName] = useState('Student');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    // Fetch user info on mount
    fetchUserInfo();
  }, []);

  const fetchUserInfo = async () => {
    try {
      // First, try to get users from the API
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        if (data.users && data.users.length > 0) {
          const student = data.users.find(u => u.role === 'student');
          if (student) {
            setUserId(student._id);
            setUserName(student.name);
            return;
          }
        }
      }
      
      // Fallback: use demo ID
      setUserId(DEMO_STUDENT_ID);
    } catch (error) {
      console.error('Error fetching user info:', error);
      setUserId(DEMO_STUDENT_ID);
    }
  };

  const handleLabComplete = () => {
    // Refresh skill profile when a lab is completed
    setRefreshKey(prev => prev + 1);
  };

  if (!userId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-nova-purple border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-dim-star">Loading Matrix-X...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation */}
      <nav className="card-glass border-b border-gray-700">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 hover:bg-gray-700 rounded-lg transition-colors"
              >
                {sidebarOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
              <div className="flex items-center gap-2">
                <div className="nova-gradient p-2 rounded-lg">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold">Matrix-X</h1>
                  <p className="text-xs text-dim-star">Sentient Cloud Lab</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 px-3 py-2 bg-gray-800 rounded-lg">
                <UserIcon className="w-4 h-4 text-dim-star" />
                <span className="text-sm">{userName}</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar - Skill Profile */}
        <aside
          className={`${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-40 w-80 bg-gray-900 lg:bg-transparent transition-transform duration-300 overflow-y-auto border-r border-gray-700`}
        >
          <div className="p-6 space-y-6">
            <SkillProfilePanel key={refreshKey} userId={userId} />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Chat Interface */}
          <div className="flex-1 p-6 overflow-hidden">
            <ChatInterface userId={userId} />
          </div>

          {/* Right Panel - Lab Simulator */}
          <aside className="w-full lg:w-96 p-6 border-t lg:border-t-0 lg:border-l border-gray-700 overflow-y-auto">
            <LabSimulator userId={userId} onLabComplete={handleLabComplete} />
            
            {/* Quick Stats */}
            <div className="card-glass p-4 mt-6">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4 text-plasma-green" />
                Quick Stats
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-dim-star">User ID:</span>
                  <span className="font-mono text-xs">{userId.slice(-8)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-dim-star">Status:</span>
                  <span className="text-plasma-green">Active</span>
                </div>
              </div>
            </div>

            {/* Info Panel */}
            <div className="card-glass p-4 mt-4 bg-gradient-to-br from-nova-purple/10 to-electric-blue/10 border-nova-purple/30">
              <h3 className="text-sm font-semibold mb-2">About Matrix-X</h3>
              <p className="text-xs text-dim-star leading-relaxed">
                Matrix-X uses AI to analyze your lab performance and provide personalized insights. 
                Ask Nova questions about your progress, and simulate labs to see your skills evolve in real-time.
              </p>
            </div>
          </aside>
        </main>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
