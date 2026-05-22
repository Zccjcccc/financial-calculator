import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend,
} from 'recharts';

interface ChartProps {
  data: Record<string, any>[];
  xKey: string;
  lines?: { key: string; name: string; color: string }[];
  bars?: { key: string; name: string; color: string }[];
  type: 'line' | 'bar';
}

export function Chart({ data, xKey, lines = [], bars = [], type }: ChartProps) {
  const Component = type === 'bar' ? BarChart : LineChart;
  return (
    <ResponsiveContainer width="100%" height={300}>
      <Component data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
        <XAxis dataKey={xKey} fontSize={12} />
        <YAxis fontSize={12} />
        <Tooltip />
        <Legend />
        {type === 'line' && lines.map(l => (
          <Line key={l.key} type="monotone" dataKey={l.key} name={l.name} stroke={l.color} strokeWidth={2} dot={false} />
        ))}
        {type === 'bar' && bars.map(b => (
          <Bar key={b.key} dataKey={b.key} name={b.name} fill={b.color} />
        ))}
      </Component>
    </ResponsiveContainer>
  );
}
