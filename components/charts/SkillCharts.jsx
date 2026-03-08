'use client';

import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, Legend } from 'recharts';

export function SkillRadarChart({ skills }) {
  const data = [
    { skill: 'Grit', value: skills?.grit?.score || 0 },
    { skill: 'Logic', value: skills?.logic?.score || 0 },
    { skill: 'Curiosity', value: skills?.curiosity?.score || 0 },
    { skill: 'Persistence', value: skills?.persistence?.score || 0 },
    { skill: 'Creativity', value: skills?.creativity?.score || 0 },
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart data={data}>
        <PolarGrid stroke="#374151" />
        <PolarAngleAxis dataKey="skill" tick={{ fill: '#9CA3AF', fontSize: 12 }} />
        <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#9CA3AF' }} />
        <Radar
          name="Skills"
          dataKey="value"
          stroke="#8B5CF6"
          fill="#8B5CF6"
          fillOpacity={0.6}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}

export function SkillBar({ skillName, score, color }) {
  const percentage = Math.min(100, Math.max(0, score || 0));
  
  return (
    <div className="mb-4">
      <div className="flex justify-between mb-1">
        <span className="text-sm font-medium text-star-white">{skillName}</span>
        <span className="text-sm font-medium text-dim-star">{percentage}%</span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-2.5">
        <div
          className="h-2.5 rounded-full transition-all duration-500"
          style={{
            width: `${percentage}%`,
            backgroundColor: color || '#8B5CF6',
          }}
        />
      </div>
    </div>
  );
}

export function SkillHistoryChart({ skillHistory, skillName }) {
  if (!skillHistory || skillHistory.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-dim-star">
        No history data available
      </div>
    );
  }

  const data = skillHistory.map((entry, index) => ({
    name: `Lab ${index + 1}`,
    score: entry.score,
    date: new Date(entry.timestamp).toLocaleDateString(),
  }));

  return (
    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
        <XAxis dataKey="name" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
        <YAxis domain={[0, 100]} tick={{ fill: '#9CA3AF' }} />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1F2937',
            border: '1px solid #374151',
            borderRadius: '8px',
            color: '#F9FAFB',
          }}
        />
        <Line
          type="monotone"
          dataKey="score"
          stroke="#8B5CF6"
          strokeWidth={2}
          dot={{ fill: '#8B5CF6', r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function AllSkillsBarChart({ skills }) {
  const data = [
    { name: 'Grit', score: skills?.grit?.score || 0, fill: '#8B5CF6' },
    { name: 'Logic', score: skills?.logic?.score || 0, fill: '#3B82F6' },
    { name: 'Curiosity', score: skills?.curiosity?.score || 0, fill: '#10B981' },
    { name: 'Persistence', score: skills?.persistence?.score || 0, fill: '#F59E0B' },
    { name: 'Creativity', score: skills?.creativity?.score || 0, fill: '#EC4899' },
  ];

  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
        <XAxis dataKey="name" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
        <YAxis domain={[0, 100]} tick={{ fill: '#9CA3AF' }} />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1F2937',
            border: '1px solid #374151',
            borderRadius: '8px',
            color: '#F9FAFB',
          }}
        />
        <Bar dataKey="score" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
