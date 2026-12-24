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
    <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
      <div className="min-w-0 overflow-hidden rounded-2xl border border-beige bg-white p-4 shadow-sm sm:p-5">
        <h3 className="mb-4 font-heading text-base font-semibold text-charcoal sm:text-lg">
          Monthly Bookings (Sale vs Rent)
        </h3>
        <div className="h-60 w-full sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={charts.monthlyBookings || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE5D8" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={30} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="sale" name="Sale" fill="#C6A15B" radius={[4, 4, 0, 0]} />
              <Bar dataKey="rent" name="Rent" fill="#171717" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="min-w-0 overflow-hidden rounded-2xl border border-beige bg-white p-4 shadow-sm sm:p-5">
        <h3 className="mb-4 font-heading text-base font-semibold text-charcoal sm:text-lg">
          Property Category Distribution
        </h3>
        <div className="h-60 w-full sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={charts.categoryDistribution || []}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="48%"
                outerRadius="70%"
              >
                {(charts.categoryDistribution || []).map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="min-w-0 overflow-hidden rounded-2xl border border-beige bg-white p-4 shadow-sm sm:p-5">
        <h3 className="mb-4 font-heading text-base font-semibold text-charcoal sm:text-lg">
          Booking Status Distribution
        </h3>
        <div className="h-60 w-full sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={charts.bookingStatusDistribution || []}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="48%"
                innerRadius="42%"
                outerRadius="70%"
                paddingAngle={2}
              >
                {(charts.bookingStatusDistribution || []).map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="min-w-0 overflow-hidden rounded-2xl border border-beige bg-white p-4 shadow-sm sm:p-5">
        <h3 className="mb-4 font-heading text-base font-semibold text-charcoal sm:text-lg">
          Sale vs Rental Portfolio Activity
        </h3>
        <div className="h-60 w-full sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={charts.saleVsRentalActivity || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE5D8" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={30} />
              <Tooltip />
              <Bar dataKey="count" name="Properties" fill="#795020" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="min-w-0 overflow-hidden rounded-2xl border border-beige bg-white p-4 shadow-sm sm:p-5 lg:col-span-2">
        <h3 className="mb-4 font-heading text-base font-semibold text-charcoal sm:text-lg">
          Enquiry Trends (Last 6 Months)
        </h3>
        <div className="h-60 w-full sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={charts.enquiryTrends || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE5D8" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={30} />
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
