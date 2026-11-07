import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatDate } from '../../lib/format.js';

export default function ExerciseProgressChart({ data }) {
  const rows = (data || []).map((d) => ({ ...d, label: formatDate(d.date) }));
  if (!rows.length) return <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: '40px 0' }}>No sessions logged for this exercise yet.</p>;
  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={rows} margin={{ top: 6, right: 10, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e4e9df" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} width={40} />
        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 10, border: '1px solid #e4e9df' }} />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <Line type="monotone" dataKey="topWeight" name="Top weight (kg)" stroke="var(--accent)" strokeWidth={2} dot={{ r: 3 }} />
        <Line type="monotone" dataKey="est1RM" name="Est. 1RM (kg)" stroke="#2b6ca8" strokeWidth={2} dot={{ r: 3 }} strokeDasharray="4 3" />
      </LineChart>
    </ResponsiveContainer>
  );
}
