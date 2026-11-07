import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatDate } from '../../lib/format.js';

export default function VolumeTrendChart({ data }) {
  const rows = (data || []).map((d) => ({ ...d, label: formatDate(d.weekStart) }));
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={rows} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="volumeFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e4e9df" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} width={44} />
        <Tooltip formatter={(v) => [`${v.toLocaleString()} kg`, 'Volume']} labelFormatter={(l) => `Week of ${l}`} contentStyle={{ fontSize: 12, borderRadius: 10, border: '1px solid #e4e9df' }} />
        <Area type="monotone" dataKey="volume" stroke="var(--accent)" strokeWidth={2} fill="url(#volumeFill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
