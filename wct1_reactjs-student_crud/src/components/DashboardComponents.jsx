export function StatCard({ title, value, color = "text-blue-600" }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <p className="text-sm text-gray-500">{title}</p>
      <p className={`text-3xl font-bold mt-2 ${color}`}>{value}</p>
    </div>
  );
}
// Table Header Row
export function TableHeaderRow({ headers }) {
  return (
    <thead className="bg-gray-50 text-gray-600">
      <tr>
        {headers.map((label, index) => (
          <th
            key={index}
            className="px-6 py-3 text-left font-semibold text-gray-700"
          >
            {label}
          </th>
        ))}
      </tr>
    </thead>
  );
}

// Table Row
export function TableRow({ items, isLast }) {
  // items is an array of values : [s.id, s.name_latin, s.gender, ...]
  const cellClass =
    "px-6 py-3" + (isLast ? "" : " border-b border-gray-200");
  return (
    <tr>
      {items.map((value, index) => (
        <td key={index} className={cellClass}>
          {value}
        </td>
      ))}
    </tr>
  );
}