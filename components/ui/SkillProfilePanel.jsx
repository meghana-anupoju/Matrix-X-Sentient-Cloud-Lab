'use client';

import { useState, useEffect } from 'react';
import { SkillRadarChart, SkillBar, AllSkillsBarChart, SkillHistoryChart } from '../charts/SkillCharts';
import { TrendingUp, Brain, Sparkles, Target, Lightbulb, Award } from 'lucide-react';

const skillIcons = {
  grit: Target,
  logic: Brain,
  curiosity: Sparkles,
  persistence: TrendingUp,
  creativity: Lightbulb,
};

const skillColors = {
  grit: '#8B5CF6',
  logic: '#3B82F6',
  curiosity: '#10B981',
  persistence: '#F59E0B',
  creativity: '#EC4899',
};

export default function SkillProfilePanel({ userId }) {
  const [skillProfile, setSkillProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSkill, setSelectedSkill] = useState('grit');

  useEffect(() => {
    fetchSkillProfile();
  }, [userId]);

  const fetchSkillProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/skills?userId=${userId}`);
      const data = await response.json();
      
      if (data.success) {
        setSkillProfile(data.profile);
      }
    } catch (error) {
      console.error('Error fetching skill profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card-glass p-6 animate-pulse">
        <div className="h-8 bg-gray-700 rounded w-3/4 mb-4"></div>
        <div className="h-64 bg-gray-700 rounded"></div>
      </div>
    );
  }

  if (!skillProfile) {
    return (
      <div className="card-glass p-6 text-center text-dim-star">
        No skill profile data available
      </div>
    );
  }

  const skills = skillProfile.skills;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-glass p-6">
        <div className="flex items-center gap-3 mb-6">
          <Award className="w-6 h-6 text-nova-purple" />
          <h2 className="text-2xl font-bold">Silent Skill Profile</h2>
        </div>

        {/* Radar Chart */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-dim-star mb-4">Overall Skills</h3>
          <SkillRadarChart skills={skills} />
        </div>

        {/* Skill Bars */}
        <div className="space-y-3">
          {Object.entries(skills).map(([skillName, skillData]) => {
            const Icon = skillIcons[skillName];
            return (
              <div
                key={skillName}
                className="cursor-pointer hover:bg-gray-700/30 p-3 rounded-lg transition-colors"
                onClick={() => setSelectedSkill(skillName)}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-4 h-4" style={{ color: skillColors[skillName] }} />
                  <span className="text-sm font-medium capitalize">{skillName}</span>
                  <span className="ml-auto text-sm text-dim-star">{skillData.score}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all duration-500"
                    style={{
                      width: `${skillData.score}%`,
                      backgroundColor: skillColors[skillName],
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Skill History */}
      <div className="card-glass p-6">
        <h3 className="text-lg font-semibold mb-4 capitalize">
          {selectedSkill} Progress Over Time
        </h3>
        <SkillHistoryChart
          skillHistory={skills[selectedSkill]?.history || []}
          skillName={selectedSkill}
        />
        
        <div className="mt-4 p-3 bg-gray-800/50 rounded-lg">
          <p className="text-sm text-dim-star">
            Latest Score: <span className="text-star-white font-semibold">{skills[selectedSkill]?.score}%</span>
          </p>
          <p className="text-xs text-dim-star mt-1">
            Based on {skills[selectedSkill]?.history?.length || 0} lab sessions
          </p>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="card-glass p-6">
        <h3 className="text-lg font-semibold mb-4">Skill Comparison</h3>
        <AllSkillsBarChart skills={skills} />
      </div>
    </div>
  );
}
