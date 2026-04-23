import React, { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useChatStore } from '@/store/useChatStore';
import { Activity, Users, Clock, Smile } from 'lucide-react';

const COLORS = ['#f59e0b', '#14b8a6', '#3b82f6', '#ec4899'];

interface ChartMetric {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}

export function LiveSupportChart() {
  const { metrics, loadMetrics } = useChatStore();
  const [chartData, setChartData] = useState<any[]>([]);
  const [responseTimeData, setResponseTimeData] = useState<any[]>([]);

  useEffect(() => {
    loadMetrics();

    // Refresh metrics every 5 seconds
    const interval = setInterval(() => {
      loadMetrics();
    }, 5000);

    return () => clearInterval(interval);
  }, [loadMetrics]);

  // Simulate live data updates
  useEffect(() => {
    if (metrics) {
      const now = new Date().toLocaleTimeString();
      setChartData(prev => [
        ...prev.slice(-19),
        {
          time: now,
          activeChats: metrics.activeChats,
          satisfaction: metrics.customerSatisfactionRate,
        },
      ]);

      setResponseTimeData([
        { range: '0-1s', count: 45 },
        { range: '1-2s', count: 32 },
        { range: '2-5s', count: 18 },
        { range: '5s+', count: 5 },
      ]);
    }
  }, [metrics]);

  const metricCards: ChartMetric[] = [
    {
      label: 'Active Chats',
      value: metrics?.activeChats || 0,
      icon: <Activity className="h-6 w-6" />,
      color: 'text-amber-500',
    },
    {
      label: 'Available Agents',
      value: metrics?.availableAgents || 0,
      icon: <Users className="h-6 w-6" />,
      color: 'text-teal-500',
    },
    {
      label: 'Avg Response Time',
      value: `${(metrics?.averageResponseTime || 0) / 1000}s`,
      icon: <Clock className="h-6 w-6" />,
      color: 'text-blue-500',
    },
    {
      label: 'Customer Satisfaction',
      value: `${metrics?.customerSatisfactionRate || 0}%`,
      icon: <Smile className="h-6 w-6" />,
      color: 'text-pink-500',
    },
  ];

  return (
    <div className="space-y-6 bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Live Support Dashboard</h2>
        <p className="mt-1 text-gray-600">Real-time chat analytics and metrics</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {metricCards.map(metric => (
          <div
            key={metric.label}
            className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-transform hover:scale-105"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{metric.label}</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">{metric.value}</p>
              </div>
              <div className={`${metric.color} opacity-20`}>{metric.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Live Activity Chart */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 font-semibold text-gray-900">Live Activity</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="time" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#f9fafb',
                  border: '1px solid #e5e7eb',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="activeChats"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="satisfaction"
                stroke="#14b8a6"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Response Time Distribution */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 font-semibold text-gray-900">Response Time Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={responseTimeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="range" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#f9fafb',
                  border: '1px solid #e5e7eb',
                }}
              />
              <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Satisfaction Breakdown */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 font-semibold text-gray-900">Satisfaction Breakdown</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={[
                { name: 'Very Satisfied', value: 45 },
                { name: 'Satisfied', value: 35 },
                { name: 'Neutral', value: 15 },
                { name: 'Unsatisfied', value: 5 },
              ]}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, value }) => `${name} (${value}%)`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {COLORS.map((color, index) => (
                <Cell key={`cell-${index}`} fill={color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Agent Performance Table */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 font-semibold text-gray-900">Agent Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                  Agent Name
                </th>
                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-900">
                  Active Chats
                </th>
                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-900">
                  Resolved Today
                </th>
                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-900">
                  Avg Response
                </th>
                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-900">
                  Rating
                </th>
                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-900">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {[
                {
                  name: 'Sarah Johnson',
                  active: 3,
                  resolved: 12,
                  response: '1.2s',
                  rating: '4.8/5',
                  status: 'online',
                },
                {
                  name: 'Mike Chen',
                  active: 2,
                  resolved: 9,
                  response: '1.5s',
                  rating: '4.6/5',
                  status: 'online',
                },
                {
                  name: 'Emma Wilson',
                  active: 0,
                  resolved: 8,
                  response: '1.3s',
                  rating: '4.7/5',
                  status: 'away',
                },
              ].map(agent => (
                <tr key={agent.name} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900">{agent.name}</td>
                  <td className="px-4 py-3 text-center text-sm text-gray-600">{agent.active}</td>
                  <td className="px-4 py-3 text-center text-sm text-gray-600">{agent.resolved}</td>
                  <td className="px-4 py-3 text-center text-sm text-gray-600">{agent.response}</td>
                  <td className="px-4 py-3 text-center text-sm font-semibold text-amber-600">
                    {agent.rating}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        agent.status === 'online'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {agent.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
