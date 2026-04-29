'use client';

import { ExpenseSummary, MonthlyData, Category } from '@/types/expense';
import { formatCurrency } from '@/utils/expense-utils';
import { TrendingUp, TrendingDown, DollarSign, Calendar, PieChart as PieChartIcon, BarChart3 } from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';

interface EnhancedAnalyticsProps {
  summary: ExpenseSummary;
  monthlyData: MonthlyData[];
  categories: Category[];
}

const COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', 
  '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#84cc16'
];

export default function EnhancedAnalytics({ 
  summary, 
  monthlyData, 
  categories 
}: EnhancedAnalyticsProps) {
  // Enhanced category data with percentages
  const categoryData = Object.entries(summary.totalByCategory)
    .map(([category, amount]) => {
      const categoryInfo = categories.find(cat => cat.name === category);
      const percentage = summary.totalExpenses > 0 
        ? (amount / summary.totalExpenses) * 100 
        : 0;
      
      return {
        name: category,
        amount,
        percentage: percentage.toFixed(1),
        color: categoryInfo?.color || COLORS[Object.keys(summary.totalByCategory).indexOf(category) % COLORS.length],
        icon: categoryInfo?.icon || '📦',
      };
    })
    .sort((a, b) => b.amount - a.amount);

  // Enhanced pie data with custom labels
  const pieData = categoryData.map((item, index) => ({
    name: item.name,
    value: item.amount,
    percentage: item.percentage,
    color: item.color,
    icon: item.icon,
  }));

  // Enhanced monthly data with better formatting
  const enhancedMonthlyData = monthlyData.slice(-6).map((item, index) => ({
    ...item,
    shortMonth: item.month.split(' ')[0],
    amount: item.amount,
    trend: index > 0 ? ((item.amount - monthlyData[monthlyData.length - 6 + index - 1].amount) / monthlyData[monthlyData.length - 6 + index - 1].amount) * 100 : 0
  }));

  // Custom tooltip for pie chart
  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 rounded-lg border border-gray-200 shadow-lg">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-lg">{data.icon}</span>
            <span className="font-medium text-gray-900">{data.name}</span>
          </div>
          <p className="text-sm text-gray-600">
            Amount: <span className="font-semibold text-gray-900">{formatCurrency(data.value)}</span>
          </p>
          <p className="text-sm text-gray-600">
            Percentage: <span className="font-semibold text-gray-900">{data.percentage}%</span>
          </p>
        </div>
      );
    }
    return null;
  };

  // Custom tooltip for bar chart
  const CustomBarTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 rounded-lg border border-gray-200 shadow-lg">
          <p className="font-medium text-gray-900 mb-1">{label}</p>
          <p className="text-sm text-gray-600">
            Total: <span className="font-semibold text-gray-900">{formatCurrency(payload[0].value)}</span>
          </p>
          {data.trend !== 0 && (
            <p className={`text-sm ${data.trend > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {data.trend > 0 ? '+' : ''}{data.trend.toFixed(1)}% from previous month
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  // Custom label for pie chart
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percentage }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (parseFloat(percentage) < 5) return null; // Don't show label for small slices

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        className="text-xs font-semibold"
      >
        {`${percentage}%`}
      </text>
    );
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-blue-100 text-sm">Total Expenses</span>
            <DollarSign className="w-4 h-4 text-blue-100" />
          </div>
          <p className="text-2xl font-bold">
            {formatCurrency(summary.totalExpenses)}
          </p>
          <p className="text-blue-100 text-xs mt-1">All time</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-purple-100 text-sm">Daily Average</span>
            <Calendar className="w-4 h-4 text-purple-100" />
          </div>
          <p className="text-2xl font-bold">
            {formatCurrency(summary.averageDailyExpense)}
          </p>
          <p className="text-purple-100 text-xs mt-1">This month</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-4 text-white col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm mb-1">Month over Month</p>
              <div className="flex items-center space-x-2">
                {summary.monthOverMonthChange >= 0 ? (
                  <TrendingUp className="w-5 h-5" />
                ) : (
                  <TrendingDown className="w-5 h-5" />
                )}
                <span className="text-xl font-bold">
                  {summary.monthOverMonthChange >= 0 ? '+' : ''}
                  {summary.monthOverMonthChange.toFixed(1)}%
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-green-100 text-sm">Categories</p>
              <p className="text-xl font-bold">{categoryData.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Category-wise Pie Chart */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <PieChartIcon className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">Category-wise Spending</h3>
          </div>
          <span className="text-sm text-gray-500">
            {categoryData.length} categories
          </span>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="space-y-2">
            {categoryData.slice(0, 8).map((category, index) => (
              <div key={category.name} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-4 h-4 rounded-full flex-shrink-0"
                    style={{ backgroundColor: category.color }}
                  />
                  <div className="flex items-center space-x-2">
                    <span className="text-sm">{category.icon}</span>
                    <span className="text-sm font-medium text-gray-900">{category.name}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">
                    {formatCurrency(category.amount)}
                  </p>
                  <p className="text-xs text-gray-500">{category.percentage}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Monthly Bar Chart */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">Monthly Trend</h3>
          </div>
          <span className="text-sm text-gray-500">
            Last 6 months
          </span>
        </div>
        
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={enhancedMonthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="shortMonth" 
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<CustomBarTooltip />} />
              <Bar 
                dataKey="amount" 
                fill="#3b82f6" 
                radius={[8, 8, 0, 0]}
                animationDuration={1000}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Categories Summary */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Spending Categories</h3>
        <div className="space-y-3">
          {categoryData.slice(0, 5).map((category, index) => (
            <div key={category.name} className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-sm font-semibold text-gray-600">
                {index + 1}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{category.icon}</span>
                    <span className="font-medium text-gray-900">{category.name}</span>
                  </div>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(category.amount)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all duration-500"
                    style={{
                      width: `${category.percentage}%`,
                      backgroundColor: category.color
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
