import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import Navbar from '../components/Navbar';

const Dashboard = () => {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState([]);
  const [calories, setCalories] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [workoutsRes, caloriesRes] = await Promise.all([
        axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/workouts?limit=5`),
        axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/calories?limit=5`)
      ]);
      setWorkouts(workoutsRes.data.workouts);
      setCalories(caloriesRes.data.logs);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 text-white">Dashboard</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
            <h2 className="text-xl font-semibold mb-4 text-white">Profile Summary</h2>
            {user && (
              <div className="space-y-2 text-gray-300">
                <p><span className="font-medium text-gray-400">Weight:</span> {user.currentWeight || 'Not set'} kg</p>
                <p><span className="font-medium text-gray-400">Height:</span> {user.height || 'Not set'} cm</p>
                <p><span className="font-medium text-gray-400">Goal:</span> {user.goal ? user.goal.replace('_', ' ') : 'Not set'}</p>
                <Link to="/profile" className="text-blue-400 hover:text-blue-300 mt-3 inline-block">Edit Profile →</Link>
              </div>
            )}
          </div>

          <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
            <h2 className="text-xl font-semibold mb-4 text-white">Quick Actions</h2>
            <div className="space-y-3">
              <Link to="/chat" className="block bg-blue-600 text-white px-4 py-3 rounded-lg text-center hover:bg-blue-700 transition-colors font-medium">
                💬 Chat with AI Coach
              </Link>
              <button className="w-full bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium">
                🏋️ Log Workout
              </button>
              <button className="w-full bg-purple-600 text-white px-4 py-3 rounded-lg hover:bg-purple-700 transition-colors font-medium">
                🍽️ Log Meal
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
            <h2 className="text-xl font-semibold mb-4 text-white">Recent Workouts</h2>
            {workouts.length > 0 ? (
              <ul className="space-y-3">
                {workouts.map((workout) => (
                  <li key={workout._id} className="border-b border-gray-700 pb-3 last:border-0">
                    <p className="font-medium text-gray-200">{workout.exerciseType}</p>
                    <p className="text-sm text-gray-400">
                      {workout.durationMinutes} min • <span className="capitalize">{workout.intensity}</span>
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No workouts logged yet</p>
            )}
          </div>

          <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
            <h2 className="text-xl font-semibold mb-4 text-white">Recent Meals</h2>
            {calories.length > 0 ? (
              <ul className="space-y-3">
                {calories.map((log) => (
                  <li key={log._id} className="border-b border-gray-700 pb-3 last:border-0">
                    <p className="font-medium text-gray-200">{log.mealName}</p>
                    <p className="text-sm text-gray-400">
                      {log.calories} kcal • {log.proteinGrams}g protein
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No meals logged yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
