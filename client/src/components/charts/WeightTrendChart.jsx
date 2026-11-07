import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatDate } from '../../lib/format.js';

export default function WeightTrendChart({ data, unitLabel = 'kg' }) {
  const rows = (data || []).map((d) => ({ ...d, label: formatDate(d.date) }));
  if (!rows.length) return <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: '40px 0' }}>Log a weight entry to see your trend.</p>;
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={rows} margin={{ top: 6, right: 10, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e4e9df" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
        <YAxis domain={['dataMin - 2', 'dataMax + 2']} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} width={40} />
        <Tooltip formatter={(v) => [`${v} ${unitLabel}`, 'Weight']} contentStyle={{ fontSize: 12, borderRadius: 10, border: '1px solid #e4e9df' }} />
        <Line type="monotone" dataKey="weightKg" stroke="#2b6ca8" strokeWidth={2} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
