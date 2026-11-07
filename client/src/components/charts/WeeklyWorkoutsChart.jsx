import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function WeeklyWorkoutsChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e4e9df" vertical={false} />
        <XAxis dataKey="date" tickFormatter={(d) => new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { weekday: 'narrow' })} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} width={24} />
        <Tooltip labelFormatter={(d) => new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })} formatter={(v) => [`${v} workout${v === 1 ? '' : 's'}`, '']} contentStyle={{ fontSize: 12, borderRadius: 10, border: '1px solid #e4e9df' }} />
        <Bar dataKey="workouts" radius={[6, 6, 2, 2]}>
          {(data || []).map((d, i) => <Cell key={i} fill={d.isToday ? 'var(--accent)' : 'var(--border)'} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
