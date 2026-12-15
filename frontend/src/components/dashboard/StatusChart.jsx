import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { APPLICATION_STATUSES, getStatusMeta } from "../../utils/constants.js";

export const StatusChart = ({ counts = {} }) => {
  const data = APPLICATION_STATUSES.map((status) => ({
    name: getStatusMeta(status).label,
    value: counts[status] || 0,
    color: getStatusMeta(status).color,
  }));
  const total = data.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-slate-400">
        No applications yet
      </div>
    );
  }

  return (
    <div className="grid items-center gap-4 sm:grid-cols-[1.2fr_1fr]">
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={58}
              outerRadius={88}
              paddingAngle={2}
              strokeWidth={0}
            >
              {data.map((item) => (
                <Cell key={item.name} fill={item.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [`${value} applications`, name]}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                fontSize: 12,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="space-y-2">
        {data.map((item) => (
          <li key={item.name} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-slate-600">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              {item.name}
            </span>
            <span className="font-semibold text-slate-900">{item.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
