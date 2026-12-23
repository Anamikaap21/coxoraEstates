import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = [
  "#C6A15B",
  "#795020",
  "#171717",
  "#D5B374",
  "#8C6D3F",
  "#4A4A4A",
  "#B58D44",
];

export default function DashboardCharts({ charts }) {
  if (!charts) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-beige bg-white p-5 shadow-sm">
        <h3 className="mb-4 font-heading text-lg font-semibold text-charcoal">
          Monthly Bookings (Sale vs Rent)
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={charts.monthlyBookings || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE5D8" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="sale" name="Sale" fill="#C6A15B" radius={[4, 4, 0, 0]} />
              <Bar dataKey="rent" name="Rent" fill="#171717" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-beige bg-white p-5 shadow-sm">
        <h3 className="mb-4 font-heading text-lg font-semibold text-charcoal">
          Property Category Distribution
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={charts.categoryDistribution || []}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={82}
                label
              >
                {(charts.categoryDistribution || []).map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-beige bg-white p-5 shadow-sm">
        <h3 className="mb-4 font-heading text-lg font-semibold text-charcoal">
          Booking Status Distribution
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={charts.bookingStatusDistribution || []}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={82}
                paddingAngle={2}
              >
                {(charts.bookingStatusDistribution || []).map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-beige bg-white p-5 shadow-sm">
        <h3 className="mb-4 font-heading text-lg font-semibold text-charcoal">
          Sale vs Rental Portfolio Activity
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={charts.saleVsRentalActivity || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE5D8" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" name="Properties" fill="#795020" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-beige bg-white p-5 shadow-sm lg:col-span-2">
        <h3 className="mb-4 font-heading text-lg font-semibold text-charcoal">
          Enquiry Trends (Last 6 Months)
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={charts.enquiryTrends || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE5D8" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="enquiries"
                name="Enquiries"
                stroke="#C6A15B"
                strokeWidth={3}
                dot={{ r: 4, fill: "#171717" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
