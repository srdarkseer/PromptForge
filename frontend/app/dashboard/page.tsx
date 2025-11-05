"use client";

import { useEffect, useState } from "react";
import { promptsApi, testRunsApi } from "@/lib/api";
import StatsCard from "@/components/dashboard/StatsCard";
import {
  FileText,
  TestTube,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Clock,
} from "lucide-react";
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
} from "recharts";

interface TestRun {
  id: string;
  status: string;
  metrics?: {
    latency?: number;
    cost?: number;
    quality?: number;
  };
  createdAt: string;
  completedAt?: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalPrompts: 0,
    totalTestRuns: 0,
    completedRuns: 0,
    failedRuns: 0,
    avgLatency: 0,
    totalCost: 0,
  });
  const [chartData, setChartData] = useState<any[]>([]);
  const [statusData, setStatusData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [promptsRes, testRunsRes] = await Promise.all([
        promptsApi.getAll(),
        testRunsApi.getAll(),
      ]);

      const prompts = promptsRes.data;
      const testRuns: TestRun[] = testRunsRes.data;

      // Calculate stats
      const completedRuns = testRuns.filter(
        (r) => r.status === "COMPLETED"
      ).length;
      const failedRuns = testRuns.filter((r) => r.status === "FAILED").length;

      const completedWithMetrics = testRuns.filter(
        (r) => r.status === "COMPLETED" && r.metrics
      );
      const avgLatency =
        completedWithMetrics.length > 0
          ? Math.round(
              completedWithMetrics.reduce(
                (sum, r) => sum + (r.metrics?.latency || 0),
                0
              ) / completedWithMetrics.length
            )
          : 0;

      const totalCost =
        completedWithMetrics.reduce(
          (sum, r) => sum + (r.metrics?.cost || 0),
          0
        ) || 0;

      setStats({
        totalPrompts: prompts.length,
        totalTestRuns: testRuns.length,
        completedRuns,
        failedRuns,
        avgLatency,
        totalCost,
      });

      // Prepare chart data - last 7 days
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return date.toISOString().split("T")[0];
      });

      const runsByDate = last7Days.map((date) => {
        const dayRuns = testRuns.filter((r) => r.createdAt.startsWith(date));
        return {
          date: new Date(date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          runs: dayRuns.length,
          completed: dayRuns.filter((r) => r.status === "COMPLETED").length,
          failed: dayRuns.filter((r) => r.status === "FAILED").length,
        };
      });

      setChartData(runsByDate);

      // Status distribution
      const statusCounts = {
        COMPLETED: testRuns.filter((r) => r.status === "COMPLETED").length,
        FAILED: testRuns.filter((r) => r.status === "FAILED").length,
        PENDING: testRuns.filter((r) => r.status === "PENDING").length,
        RUNNING: testRuns.filter((r) => r.status === "RUNNING").length,
      };

      setStatusData([
        { name: "Completed", value: statusCounts.COMPLETED },
        { name: "Failed", value: statusCounts.FAILED },
        { name: "Pending", value: statusCounts.PENDING },
        { name: "Running", value: statusCounts.RUNNING },
      ]);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-muted-foreground">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Overview of your prompts and test runs
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatsCard
          title="Total Prompts"
          value={stats.totalPrompts}
          icon={FileText}
        />
        <StatsCard
          title="Test Runs"
          value={stats.totalTestRuns}
          icon={TestTube}
        />
        <StatsCard
          title="Completed"
          value={stats.completedRuns}
          icon={CheckCircle2}
          className="text-green-600"
        />
        <StatsCard
          title="Failed"
          value={stats.failedRuns}
          icon={XCircle}
          className="text-red-600"
        />
        <StatsCard
          title="Avg Latency"
          value={`${stats.avgLatency}ms`}
          icon={Clock}
        />
        <StatsCard
          title="Total Cost"
          value={`$${stats.totalCost.toFixed(4)}`}
          icon={TrendingUp}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Test Runs Over Time */}
        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4">
            Test Runs (Last 7 Days)
          </h2>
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
        </div>

        {/* Status Distribution */}
        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Status Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Recent Test Runs</h2>
        <div className="space-y-4">
          {/* This will be populated with recent test runs */}
          <p className="text-sm text-muted-foreground">
            Recent test run activity will appear here
          </p>
        </div>
      </div>
    </div>
  );
}
