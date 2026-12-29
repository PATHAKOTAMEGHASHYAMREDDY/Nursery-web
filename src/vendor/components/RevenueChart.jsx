import { useState } from 'react';
import PropTypes from 'prop-types';
import { formatDate, formatPrice, toDateInputValue } from '../../shared/utils/formatters';
import { pluralize } from '../../shared/utils/product';

const DAY_MS = 24 * 60 * 60 * 1000;

/** The API sends only the days with sales, so fill in the empty days */
const fillDays = (data, period) => {
  const byDate = new Map(data.map((day) => [day.date, day]));
  return Array.from({ length: period + 1 }, (_, i) => {
    const date = toDateInputValue(new Date(Date.now() - (period - i) * DAY_MS));
    const day = byDate.get(date);
    return { date, revenue: Number(day?.revenue || 0), orders: Number(day?.order_count || 0) };
  });
};

/** Next round number above the highest value: 1, 2, 5, 10, 20, 50... */
const roundUp = (value) => {
  const base = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 5, 10].find((step) => step * base >= value) * base;
};

const compact = (value) =>
  value < 10000
    ? formatPrice(value)
    : `₹${new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(value)}`;

const shortDate = (date) => formatDate(date, { year: undefined });

const RevenueChart = ({ data, period }) => {
  const [active, setActive] = useState(null);
  const days = fillDays(data, period);
  const highest = Math.max(...days.map((day) => day.revenue));
  const daysWithSales = days.filter((day) => day.orders > 0);

  if (highest <= 0) {
    return <p className="text-center text-gray-500 py-8">No sales in this period</p>;
  }

  const top = roundUp(highest);
  const activeDay = active === null ? null : days[active];

  return (
    <div>
      <div className="flex gap-3">
        <div className="relative h-48 w-14 text-xs text-gray-500 text-right tabular-nums">
          {[1, 0.5, 0].map((part) => (
            <span key={part} className="absolute right-0 -translate-y-1/2" style={{ top: `${(1 - part) * 100}%` }}>
              {compact(top * part)}
            </span>
          ))}
        </div>

        <div className="relative h-48 flex-1 min-w-0" onMouseLeave={() => setActive(null)}>
          {[0, 0.5, 1].map((part) => (
            <div key={part} className="absolute inset-x-0 border-t border-gray-200" style={{ top: `${part * 100}%` }} />
          ))}

          <div className="absolute inset-0 flex">
            {days.map((day, index) => (
              <div
                key={day.date}
                role="img"
                tabIndex={day.orders > 0 ? 0 : -1}
                aria-label={`${shortDate(day.date)}: ${formatPrice(day.revenue)}, ${pluralize(day.orders, 'order')}`}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
                className="flex-1 min-w-0 h-full flex items-end justify-center px-px outline-none"
              >
                <div
                  className={`w-full max-w-[24px] rounded-t ${active === index ? 'bg-green-700' : 'bg-green-600'}`}
                  style={{ height: `${(day.revenue / top) * 100}%`, minHeight: day.revenue > 0 ? 2 : 0 }}
                />
              </div>
            ))}
          </div>

          {activeDay && (
            <div
              className="absolute top-0 z-10 pointer-events-none bg-white border border-gray-200 rounded-md shadow-lg px-3 py-2 text-xs whitespace-nowrap"
              style={
                active < days.length / 2
                  ? { left: `${((active + 1) / days.length) * 100}%` }
                  : { right: `${((days.length - active) / days.length) * 100}%` }
              }
            >
              <p className="text-sm font-semibold text-gray-900">{formatPrice(activeDay.revenue)}</p>
              <p className="text-gray-600">{pluralize(activeDay.orders, 'order')}</p>
              <p className="text-gray-500">{shortDate(activeDay.date)}</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-between text-xs text-gray-500 mt-2 pl-[68px]">
        <span>{shortDate(days[0].date)}</span>
        <span>{shortDate(days[days.length - 1].date)}</span>
      </div>

      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-green-600 hover:text-green-700 font-medium">Show as table</summary>
        <table className="mt-2 w-full">
          <thead>
            <tr className="text-left text-gray-500 border-b border-gray-200">
              <th className="py-1 font-medium">Date</th>
              <th className="py-1 font-medium text-right">Orders</th>
              <th className="py-1 font-medium text-right">Revenue</th>
            </tr>
          </thead>
          <tbody className="tabular-nums text-gray-900">
            {daysWithSales.map((day) => (
              <tr key={day.date} className="border-b border-gray-100">
                <td className="py-1">{formatDate(day.date)}</td>
                <td className="py-1 text-right">{day.orders}</td>
                <td className="py-1 text-right">{formatPrice(day.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
};

RevenueChart.propTypes = {
  data: PropTypes.array.isRequired,
  period: PropTypes.number.isRequired,
};

export default RevenueChart;
