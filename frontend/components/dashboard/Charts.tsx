"use client"

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

interface ChartsProps {
  chartData: any[]
  statusData: any[]
}

export function TestRunsChart({ chartData }: { chartData: any[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line
          type="monotone"
          dataKey="runs"
          stroke="#3b82f6"
          strokeWidth={2}
          name="Total Runs"
        />
        <Line
          type="monotone"
          dataKey="completed"
          stroke="#22c55e"
          strokeWidth={2}
          name="Completed"
        />
        <Line
          type="monotone"
          dataKey="failed"
          stroke="#ef4444"
          strokeWidth={2}
          name="Failed"
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

export function StatusChart({ statusData }: { statusData: any[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={statusData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

