'use client';

import { useState } from 'react';
import { FlaskConical, Zap, Microscope, Calculator, Loader2 } from 'lucide-react';

const simulatedLabs = [
  {
    id: 'PHY_004',
    title: 'Quantum Tunneling Simulation',
    subject: 'physics',
    icon: Zap,
    color: 'text-electric-blue',
  },
  {
    id: 'CHEM_003',
    title: 'Organic Synthesis Pathway',
    subject: 'chemistry',
    icon: FlaskConical, // <--- Change this from Flask to FlaskConical
    color: 'text-plasma-green',
  },
  {
    id: 'BIO_003',
    title: 'Genetic Mutation Analysis',
    subject: 'biology',
    icon: Microscope,
    color: 'text-purple-400',
  },
  {
    id: 'MATH_002',
    title: 'Differential Equations Lab',
    subject: 'math',
    icon: Calculator,
    color: 'text-yellow-400',
  },
];

export default function LabSimulator({ userId, onLabComplete }) {
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  const simulateLabCompletion = async (lab) => {
    setLoading(true);
    setLastResult(null);

    try {
      // Generate realistic telemetry data
      const telemetryData = {
        userId,
        labId: lab.id,
        labTitle: lab.title,
        labSubject: lab.subject,
        completionTime: Math.floor(300 + Math.random() * 600), // 5-15 minutes
        interactionSpeed: 8 + Math.random() * 12, // 8-20 actions/min
        errorPatterns: {
          totalErrors: Math.floor(Math.random() * 8),
          repeatedErrors: Math.floor(Math.random() * 3),
          errorTypes: ['measurement_error', 'calculation_mistake'].slice(0, Math.floor(Math.random() * 2) + 1),
        },
        hesitationMetrics: {
          avgPauseTime: 5 + Math.random() * 20,
          hesitationCount: Math.floor(Math.random() * 10),
          criticalDecisionTime: 10 + Math.random() * 30,
        },
        timeToRecovery: Math.floor(10 + Math.random() * 50),
        successRate: 60 + Math.random() * 35, // 60-95%
        attemptsCount: Math.floor(Math.random() * 3) + 1,
        skillsEngaged: ['grit', 'logic', 'curiosity'].slice(0, Math.floor(Math.random() * 3) + 1),
      };

      const response = await fetch('/api/telemetry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(telemetryData),
      });

      const data = await response.json();

      if (data.success) {
        setLastResult({
          labTitle: lab.title,
          successRate: telemetryData.successRate,
          skillUpdates: data.skillUpdates,
        });
        
        if (onLabComplete) {
          onLabComplete();
        }
      } else {
        console.error('Failed to log telemetry:', data.error);
      }
    } catch (error) {
      console.error('Error simulating lab:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card-glass p-6">
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
        <FlaskConical className="w-5 h-5 text-plasma-green" />
        Virtual Lab Simulator
      </h3>
      <p className="text-sm text-dim-star mb-6">
        Click a lab to simulate completion and generate telemetry data
      </p>

      <div className="grid grid-cols-1 gap-3 mb-6">
        {simulatedLabs.map((lab) => {
          const Icon = lab.icon;
          return (
            <button
              key={lab.id}
              onClick={() => simulateLabCompletion(lab)}
              disabled={loading}
              className="flex items-center gap-3 p-4 bg-gray-700/30 hover:bg-gray-700/50 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed text-left"
            >
              <Icon className={`w-5 h-5 ${lab.color}`} />
              <div className="flex-1">
                <p className="font-medium text-sm">{lab.title}</p>
                <p className="text-xs text-dim-star capitalize">{lab.subject}</p>
              </div>
              {loading && (
                <Loader2 className="w-4 h-4 animate-spin text-nova-purple" />
              )}
            </button>
          );
        })}
      </div>

      {lastResult && (
        <div className="p-4 bg-gradient-to-r from-nova-purple/10 to-plasma-green/10 rounded-lg border border-nova-purple/30 animate-fade-in-up">
          <h4 className="font-semibold mb-2 text-sm">Lab Completed! 🎉</h4>
          <p className="text-xs text-dim-star mb-3">{lastResult.labTitle}</p>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-dim-star">Success Rate:</span>
              <span className="font-semibold">{lastResult.successRate.toFixed(1)}%</span>
            </div>
            <div className="text-xs">
              <p className="text-dim-star mb-1">Skill Updates:</p>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(lastResult.skillUpdates).map(([skill, score]) => (
                  <div key={skill} className="flex justify-between">
                    <span className="capitalize text-dim-star">{skill}:</span>
                    <span className="font-medium">{score}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
