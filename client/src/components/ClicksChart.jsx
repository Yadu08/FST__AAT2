import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const short = (iso) => {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

export default function ClicksChart({ series = [], height = 220 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
        <CartesianGrid stroke="#262e3f" vertical={false} />
        <XAxis dataKey="day" tickFormatter={short} stroke="#8d97ab" fontSize={11} tickLine={false} axisLine={false} />
        <YAxis allowDecimals={false} stroke="#8d97ab" fontSize={11} tickLine={false} axisLine={false} />
        <Tooltip
          cursor={{ fill: "rgba(91,140,255,0.08)" }}
          contentStyle={{ background: "#141924", border: "1px solid #262e3f", borderRadius: 10, fontSize: 13 }}
          labelFormatter={short}
        />
        <Bar dataKey="clicks" fill="#5b8cff" radius={[4, 4, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}
