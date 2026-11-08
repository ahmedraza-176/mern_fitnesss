import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['var(--accent)', '#8cbd4e', '#c98227', 'var(--info)', '#7a51d6', 'var(--danger)', '#1d8a7a', '#b08900'];

export default function MuscleSplitChart({ data }) {
  const rows = (data || []).filter((d) => d.sets > 0);
  if (!rows.length) return <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: '40px 0' }}>Log a few workouts to see your muscle split.</p>;
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={rows} dataKey="sets" nameKey="muscle" cx="50%" cy="50%" innerRadius={48} outerRadius={78} paddingAngle={2}>
          {rows.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip formatter={(v, n) => [`${v} sets`, n]} contentStyle={{ fontSize: 12, borderRadius: 10, border: '1px solid #e4e9df' }} />
        <Legend wrapperStyle={{ fontSize: 11 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
