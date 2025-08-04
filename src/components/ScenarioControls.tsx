'use client'

import { useState, useEffect } from 'react'
import { Play, Square, Settings } from 'lucide-react'
import { buildApiUrl } from '@/config/api'

const scenarios = [
  { value: 'stable-mode', label: 'Stable Mode', description: 'Normal Operation' },
  { value: 'burst-mode', label: 'Burst Mode', description: 'High-Frequency Spike' }
]

export default function ScenarioControls() {
  const [selectedScenario, setSelectedScenario] = useState('stable-mode')
  const [isSimulationRunning, setIsSimulationRunning] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isStopped, setIsStopped] = useState(true)

  // Check simulation status on component mount and periodically
  useEffect(() => {
    const checkSimulationStatus = async () => {
      try {
        const response = await fetch(buildApiUrl('/status/publisher'))
        if (response.ok) {
          const status = await response.json()
          // Update simulation status based on server response
          if (status.publisher && status.publisher.is_running !== undefined) {
            setIsSimulationRunning(status.publisher.is_running)
          }
          console.log('Publisher status:', status)
        }
      } catch (error) {
        console.error('Error checking publisher status:', error)
      }
    }

    checkSimulationStatus()

    // Check status every 5 seconds
    const interval = setInterval(checkSimulationStatus, 5000)

    return () => clearInterval(interval)
  }, [])

  const switchScenario = async (scenario: string) => {
    // Prevent scenario switching when stopped
    if (isStopped || !isSimulationRunning) {
      console.log('⚠️ Scenario switching disabled when application is stopped')
      return
    }

    setIsLoading(true)
    try {
      console.log(`Attempting to switch to scenario: ${scenario}`)
      const response = await fetch(buildApiUrl(`/config/profile/${scenario}`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      })

      if (response.ok) {
        const result = await response.json()
        setSelectedScenario(scenario)
        console.log(`Successfully switched to scenario: ${scenario}`, result)
      } else {
        const errorText = await response.text()
        console.error(`Failed to switch scenario: ${response.status} - ${errorText}`)
      }
    } catch (error) {
      console.error('Error switching scenario:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const startSimulation = async () => {
    setIsLoading(true)
    try {
      console.log('Attempting to start simulation...')
      const response = await fetch(buildApiUrl('/start'), {
        method: 'POST'
      })
      
      if (response.ok) {
        setIsSimulationRunning(true)
        setIsStopped(false)
        console.log('Simulation started successfully')
      } else {
        console.error('Failed to start simulation')
      }
    } catch (error) {
      console.error('Error starting simulation:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const stopSimulation = async () => {
    setIsLoading(true)
    try {
      console.log('Attempting to stop simulation and all processes...')
      const response = await fetch(buildApiUrl('/stop'), {
        method: 'POST'
      })
      
      if (response.ok) {
        setIsSimulationRunning(false)
        setIsStopped(true)
        console.log('All processes stopped successfully')
      } else {
        console.error('Failed to stop all processes')
      }
    } catch (error) {
      console.error('Error stopping all processes:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-700">
      <div className="p-4 border-b border-gray-700">
        <h3 className="text-lg font-semibold flex items-center space-x-2">
          <Settings className="w-5 h-5" />
          <span>Scenario Controls</span>
        </h3>
      </div>

      <div className="p-4 space-y-4">
        {/* Scenario Selector */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Current Scenario
          </label>
          <select
            value={selectedScenario}
            onChange={(e) => switchScenario(e.target.value)}
            disabled={isLoading || isStopped || !isSimulationRunning}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            title={isStopped || !isSimulationRunning ? "Scenario switching disabled when stopped" : ""}
          >
            {scenarios.map((scenario) => (
              <option key={scenario.value} value={scenario.value}>
                {scenario.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-400 mt-1">
            {scenarios.find(s => s.value === selectedScenario)?.description}
          </p>
        </div>

        {/* Control Buttons */}
        <div className="flex space-x-3">
          <button
            onClick={startSimulation}
            disabled={isLoading || isSimulationRunning}
            className="flex-1 flex items-center justify-center space-x-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Play className="w-4 h-4" />
            <span>Start Simulation</span>
          </button>

          <button
            onClick={stopSimulation}
            disabled={isLoading || !isSimulationRunning}
            className="flex-1 flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Square className="w-4 h-4" />
            <span>Stop Simulation</span>
          </button>
        </div>

        {/* Status */}
        <div className="flex items-center space-x-2 text-sm">
          <div className={`w-2 h-2 rounded-full ${isSimulationRunning ? 'bg-green-400' : 'bg-gray-500'}`} />
          <span className={isSimulationRunning ? 'text-green-400' : 'text-gray-400'}>
            {isSimulationRunning ? 'Simulation Running' : 'Simulation Stopped'}
          </span>
        </div>

        {/* Quick Scenario Buttons */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Quick Switch
          </label>
          <div className="grid grid-cols-2 gap-2">
            {scenarios.map((scenario) => (
              <button
                key={scenario.value}
                onClick={() => switchScenario(scenario.value)}
                disabled={isLoading || isStopped || !isSimulationRunning}
                className={`p-2 rounded-lg text-xs font-medium transition-colors ${selectedScenario === scenario.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                  } disabled:opacity-50`}
                title={isStopped || !isSimulationRunning ? "Scenario switching disabled when stopped" : ""}
              >
                {scenario.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
} 