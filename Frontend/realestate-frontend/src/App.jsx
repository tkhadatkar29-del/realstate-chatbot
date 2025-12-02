import { useState } from 'react'
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import {
LineChart,
Line,
XAxis,
YAxis,
Tooltip,
CartesianGrid,
Legend,
ResponsiveContainer,
} from "recharts";

const API_BASE = "http://127.0.0.1:8000/api";

function App() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState("");
  const [chartData, setChartData] = useState([]);
  const [tableData, setTableData] = useState([]);
  const [area, setArea] = useState("");
  const [error, setError] = useState("");

  const handleAsk = async () => {
  setError("");
  setSummary("");
  setChartData([]);
  setTableData([]);
  if (!query.trim()) {
  setError("Please type a query like 'Analyze Wakad'.");
  return;
  }

  setLoading(true);
  try {
    const res = await axios.post(`${API_BASE}/query/`, {
      query: query.trim(),
    });
    setSummary(res.data.summary || "");
    setChartData(res.data.chartData || []);
    setTableData(res.data.tableData || []);
    setArea(res.data.area || "");
  } catch (err) {
    console.error(err);
    setError("Something went wrong. Please try again.");
  } finally {
    setLoading(false);
  }
  };

  const handleDownload = () => {
  const targetArea = area || query.trim().split(" ").slice(-1) || "";
  const url = `${API_BASE}/download/?area=${encodeURIComponent( targetArea )}`;
  window.location.href = url;
  };

  return (
     <div className="app-shell">
    <h2 className="app-title">Real Estate Analysis Chatbot</h2>
    <p className="app-subtitle">
    Ask about a locality, see summary, trends, data table, and download data.
    </p>
      <div className="card mb-4">
    <div className="card-body">
      <div className="d-flex gap-2">
        <input
          type="text"
          className="form-control"
          placeholder="Example: Analyze Wakad"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          className="btn btn-primary"
          onClick={handleAsk}
          disabled={loading}
        >
          {loading ? "Working..." : "Ask"}
        </button>
      </div>
      {error && (
        <div className="alert alert-danger mt-3 mb-0">
          {error}
        </div>
      )}
    </div>
  </div>

  {summary && (
    <div className="card mb-4">
      <div className="card-header d-flex justify-content-between align-items-center">
        <span>Summary {area ? `for ${area}` : ""}</span>
        <button
          className="btn btn-outline-secondary btn-sm"
          onClick={handleDownload}
        >
          Download Data
        </button>
      </div>
      <div className="card-body">
        <p className="mb-0">{summary}</p>
      </div>
    </div>
  )}

  {chartData.length > 0 && (
    <div className="card mb-4">
      <div className="card-header">Trend Chart</div>
      <div className="card-body" style={{ width: "100%", height: 300, minWidth: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip />
            <Legend />
                        <Line
              type="monotone"
              dataKey="flat - weighted average rate"
              stroke="#0d6efd"
              name="Flat Avg Rate"
            />
            <Line
              type="monotone"
              dataKey="total_sales - igr"
              stroke="#dc3545"
              name="Total Sales (IGR)"
            />

          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )}

  {tableData.length > 0 && (
    <div className="card mb-4">
      <div className="card-header">Filtered Data</div>
      <div className="card-body table-responsive">
        <table className="table table-sm table-striped mb-0">
          <thead>
            <tr>
              {Object.keys(tableData).map((col) => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableData.map((row, idx) => (
              <tr key={idx}>
                {Object.keys(row).map((col) => (
                  <td key={col}>{row[col]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )}
</div>
  );

}

export default App;