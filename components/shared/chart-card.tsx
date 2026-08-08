'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';

const CHART_COLORS = ['hsl(199 89% 48%)', 'hsl(160 60% 45%)', 'hsl(38 92% 50%)', 'hsl(280 65% 60%)', 'hsl(340 75% 55%)'];

interface ChartCardProps {
  title: string;
  description?: string;
  type: 'area' | 'bar' | 'pie';
  data: Record<string, unknown>[];
  xKey?: string;
  yKeys?: { key: string; label: string }[];
  height?: number;
  pieDataKey?: string;
  pieNameKey?: string;
}

export function ChartCard({ title, description, type, data, xKey, yKeys, height = 280, pieDataKey, pieNameKey }: ChartCardProps) {
  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          {type === 'area' ? (
            <AreaChart data={data} margin={{ left: -20, right: 10, top: 5, bottom: 0 }}>
              <defs>
                {yKeys?.map((y, i) => (
                  <linearGradient key={y.key} id={`grad-${y.key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS[i % CHART_COLORS.length]} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={CHART_COLORS[i % CHART_COLORS.length]} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(215 16% 47% / 0.15)" />
              <XAxis dataKey={xKey} tick={{ fontSize: 12 }} stroke="hsl(215 16% 47% / 0.5)" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(215 16% 47% / 0.5)" />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid hsl(214 32% 88%)', fontSize: 13 }} />
              {yKeys && yKeys.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
              {yKeys?.map((y, i) => (
                <Area
                  key={y.key}
                  type="monotone"
                  dataKey={y.key}
                  name={y.label}
                  stroke={CHART_COLORS[i % CHART_COLORS.length]}
                  fill={`url(#grad-${y.key})`}
                  strokeWidth={2}
                />
              ))}
            </AreaChart>
          ) : type === 'bar' ? (
            <BarChart data={data} margin={{ left: -20, right: 10, top: 5, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(215 16% 47% / 0.15)" />
              <XAxis dataKey={xKey} tick={{ fontSize: 12 }} stroke="hsl(215 16% 47% / 0.5)" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(215 16% 47% / 0.5)" />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid hsl(214 32% 88%)', fontSize: 13 }} cursor={{ fill: 'hsl(199 89% 48% / 0.05)' }} />
              {yKeys && yKeys.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
              {yKeys?.map((y, i) => (
                <Bar key={y.key} dataKey={y.key} name={y.label} fill={CHART_COLORS[i % CHART_COLORS.length]} radius={[4, 4, 0, 0]} />
              ))}
            </BarChart>
          ) : (
            <PieChart>
              <Pie data={data} dataKey={pieDataKey ?? 'value'} nameKey={pieNameKey ?? 'name'} cx="50%" cy="50%" outerRadius={90} label={{ fontSize: 12 }}>
                {data.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid hsl(214 32% 88%)', fontSize: 13 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          )}
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
