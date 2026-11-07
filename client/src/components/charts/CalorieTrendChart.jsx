import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { formatDate } from '../../lib/format.js';

export default function CalorieTrendChart({ data, target }) {
  const rows = (data || []).map((d) => ({ ...d, label: formatDate(d.date) }));
  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={rows} margin={{ top: 6, right: 10, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e4e9df" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} width={40} />
        <Tooltip formatter={(v) => [`${v} kcal`, 'Calories']} contentStyle={{ fontSize: 12, borderRadius: 10, border: '1px solid #e4e9df' }} />
        {target ? <ReferenceLine y={target} stroke="var(--warn)" strokeDasharray="4 3" label={{ value: 'Target', fontSize: 10, fill: 'var(--warn)', position: 'insideTopRight' }} /> : null}
        <Line type="monotone" dataKey="calories" stroke="var(--accent)" strokeWidth={2} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
