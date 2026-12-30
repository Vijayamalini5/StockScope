
import { useState, useEffect } from "react";
import {
  Search,
  TrendingUp,
  TrendingDown,
  Wallet
} from "lucide-react";
import "./App.css";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

function App() {
  const chartData = [
  { name: "RELIANCE", price: 1250 },
  { name: "TCS", price: 3400 },
  { name: "INFY", price: 1500 },
  { name: "HDFC", price: 1650 },
  { name: "ICICI", price: 1100 }
];
  const [stocks, setStocks] = useState([]);
  const [search, setSearch] = useState("");
  // const [watchlist, setWatchlist] = useState([]);
  const [watchlist, setWatchlist] = useState(() => {
  return JSON.parse(localStorage.getItem("watchlist")) || [];
});
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedStocks, setSelectedStocks] = useState([]);
  const [selectedStock, setSelectedStock] = useState(null);
  const [sector, setSector] = useState("All");
  const [maxPrice, setMaxPrice] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("default");

  const toggleWatchlist = (stock) => {
  setWatchlist((current) => {
    const alreadyAdded = current.some(
      (item) => item.symbol === stock.symbol
    );

    if (alreadyAdded) {
      return current.filter(
        (item) => item.symbol !== stock.symbol
      );
    }

    return [...current, stock];
  });
};

  // Get stock data from Python Flask API
  useEffect(() => {
    fetch("http://127.0.0.1:5000/api/stocks")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch stock data");
        }
        return response.json();
      })
      // .then((data) => {
      //   setStocks(data);
      //   setLoading(false);
      // })
      // .catch((error) => {
      //   setError(error.message);
      //   setLoading(false);
      // });
      .then((data) => {
  setStocks(data);
})
.catch((error) => {
  setError(error.message);
})
.finally(() => {
  setLoading(false);
});
      

  }, []);
useEffect(() => {
  localStorage.setItem("watchlist", JSON.stringify(watchlist));
}, [watchlist]);
 

const filteredStocks = stocks
  .filter((stock) => {
    const matchesSearch =
      stock.name.toLowerCase().includes(search.toLowerCase()) ||
      stock.symbol.toLowerCase().includes(search.toLowerCase());

    const matchesSector =
      sector === "All" || stock.sector === sector;

    const matchesPrice =
      maxPrice === "All" || stock.price < Number(maxPrice);

    return matchesSearch && matchesSector && matchesPrice;
  })
  .sort((a, b) => {
    if (sortBy === "low") {
      return a.price - b.price;
    }

    if (sortBy === "high") {
      return b.price - a.price;
    }

    if (sortBy === "change") {
      return b.change - a.change;
    }

    return 0;
  });


  const topGainer = stocks.length
    ? stocks.reduce((a, b) => a.change > b.change ? a : b)
    : null;

  const topLoser = stocks.length
    ? stocks.reduce((a, b) => a.change < b.change ? a : b)
    : null;

  return (
    <div className="app">
      
       
      
      <aside className="sidebar">
  <h2>📈 StockScope</h2>

  <p
    className={activeTab === "dashboard" ? "active" : ""}
    onClick={() => setActiveTab("dashboard")}
  >
    Dashboard
  </p>

  <p
    className={activeTab === "screener" ? "active" : ""}
    onClick={() => setActiveTab("screener")}
  >
    Stock Screener
  </p>

  <p
    className={activeTab === "watchlist" ? "active" : ""}
    onClick={() => setActiveTab("watchlist")}
  >
    Watchlist
  </p>

<p
  className={activeTab === "compare" ? "active" : ""}
  onClick={() => setActiveTab("compare")}
>
  Compare Stocks
</p>


  
</aside>

      <div className="main">

        {activeTab === "watchlist" ? (
              <div className="watchlist-page">
      <h1>⭐ My Watchlist</h1>
      <p>Your saved stocks</p>

      {watchlist.length === 0 ? (
        <p>No stocks added to Watchlist yet.</p>
      ) : (
        <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Company</th>
              <th>Symbol</th>
              <th>Price (₹)</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {watchlist.map((stock) => (
              <tr key={stock.symbol}>
                <td>{stock.name}</td>
                <td>{stock.symbol}</td>
                <td>₹{stock.price}</td>
                <td>
                  <button onClick={() => toggleWatchlist(stock)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </div>
        ):(
          <>
          {activeTab === "compare" ? (
  <div className="compare-page">
    <div className="compare-selection">
  <h3>Select Stocks</h3>

  {stocks.map((stock) => (
    <label key={stock.symbol}>
      <input
        type="checkbox"
        checked={selectedStocks.some(
          (item) => item.symbol === stock.symbol
        )}
        onChange={() => {
          setSelectedStocks((current) => {
            const exists = current.some(
              (item) => item.symbol === stock.symbol
            );

            if (exists) {
              return current.filter(
                (item) => item.symbol !== stock.symbol
              );
            }

            if (current.length >= 3) {
              alert("You can compare only 3 stocks.");
              return current;
            }

            return [...current, stock];
          });
        }}
      />
      {stock.name} ({stock.symbol})
    </label>
  ))}
</div>

{selectedStocks.length > 0 && (
  <div className="table-card">
    <h2>Stock Comparison</h2>

    <table>
      <thead>
        <tr>
          <th>Company</th>
          <th>Symbol</th>
          <th>Price (₹)</th>
          <th>Change (%)</th>
          <th>Sector</th>
          <th>Details</th>
        </tr>
      </thead>

      <tbody>
        {selectedStocks.map((stock) => (
          <tr key={stock.symbol}>
            <td>{stock.name}</td>
            <td>{stock.symbol}</td>
            <td>₹{stock.price}</td>
            <td>{stock.change}%</td>
            <td>{stock.sector}</td>
            <td>
  
  <button
  className="view-details-btn"
  onClick={() => setSelectedStock(stock)}
>
  View Details →
</button>
</td>
          </tr>
        ))}
      </tbody>
    </table>
   

{selectedStock && (
  <div className="stock-details-card">
    <h2>{selectedStock.name}</h2>

    <div className="stock-details-info">

      <div className="stock-detail-item">
        <p>Company Symbol</p>
        <h3>{selectedStock.symbol}</h3>
      </div>

      <div className="stock-detail-item">
        <p>Stock Price</p>
        <h3>₹{selectedStock.price}</h3>
      </div>

      <div className="stock-detail-item">
        <p>Price Change</p>
        <h3>{selectedStock.change}%</h3>
      </div>

      <div className="stock-detail-item">
        <p>Sector</p>
        <h3>{selectedStock.sector}</h3>
      </div>

    </div>

    <button onClick={() => setSelectedStock(null)}>
      Close Details
    </button>
  </div>
)}

  </div>
)}
  </div>
) : (
  <>
  {/* {activeTab=="dashboard" && */}
    
        {/* <h1>Stock Screening Tool</h1>
        <p className="subtitle">
          Find and explore stocks easily.
        </p> */}
        <h1 className="page-title">
          Stock Screening Tool
        </h1>

<p className="subtitle">
  Find and explore stocks easily.
</p>

        <div className="stats">
          <div className="stat-card">
            <Wallet size={28} />
            <h3>Total Stocks</h3>
            <h2>{stocks.length}</h2>
          </div>

          <div className="stat-card">
            <TrendingUp size={28} />
            <h3>Top Gainer</h3>
            <h2>{topGainer ? topGainer.symbol : "-"}</h2>
          </div>

          <div className="stat-card">
            <TrendingDown size={28} />
            <h3>Top Loser</h3>
            <h2>{topLoser ? topLoser.symbol : "-"}</h2>
          </div>
        </div>

        {/* <h2>Explore Stocks</h2> */}
        <h2 className="section-title">
          Explore Stocks
        </h2>
        <div className="chart-card">
  <h2>Stock Performance</h2>
  <p>Compare sample stock prices</p>

  <ResponsiveContainer width="100%" height={300}>
    <LineChart data={chartData}>
      <CartesianGrid
  strokeDasharray="3 3"
  stroke="#303c5c"
/>

<XAxis
  dataKey="name"
  stroke="#a5b1cc"
/>

<YAxis stroke="#a5b1cc" />

<Tooltip
  contentStyle={{
    backgroundColor: "#151f38",
    border: "1px solid #47577a",
    borderRadius: "10px",
    color: "#ffffff"
  }}
/>

<Line
  type="monotone"
  dataKey="price"
  stroke="#8daeff"
  strokeWidth={3}
  dot={{ fill: "#8daeff", r: 4 }}
  activeDot={{ r: 7 }}
/>
    </LineChart>
  </ResponsiveContainer>
</div>

        <div className="filters">
          <div className="search-box">
            <Search size={20} />
            <input
              placeholder="Search company or symbol..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
  value={maxPrice}
  onChange={(e) => setMaxPrice(e.target.value)}
>
  <option value="All">All Prices</option>
  <option value="1500">Below ₹1500</option>
  <option value="2000">Below ₹2000</option>
  <option value="3500">Below ₹3500</option>
</select>
<select
  value={sortBy}
  onChange={(e) => setSortBy(e.target.value)}
>
  <option value="default">Default Sort</option>
  <option value="low">Price: Low to High</option>
  <option value="high">Price: High to Low</option>
  <option value="change">Change: Highest to Lowest</option>
</select>
          </div>

          <select
            value={sector}
            onChange={(e) => setSector(e.target.value)}
          >
            <option value="All">All Sectors</option>
            <option value="IT">IT</option>
            <option value="Banking">Banking</option>
            <option value="Energy">Energy</option>
          </select>
        </div>

        {loading && <p>Loading stock data...</p>}

        {error && <p className="negative">Error: {error}</p>}

        {!loading && !error && (
          <div className="table-card">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Symbol</th>
                  <th>Price (₹)</th>
                  <th>Change (%)</th>
                  <th>Sector</th>
                  {/* <th>Details</th> */}
                  <th>Watchlist</th>
                  <th>View Details</th>
                  /</tr>
              </thead>

              <tbody>
                {filteredStocks.map((stock) => (
                  <tr key={stock.symbol}>
                    <td>{stock.name}</td>
                    <td>{stock.symbol}</td>
                    <td>
                      ₹{stock.price.toLocaleString("en-IN")}
                    </td>
                    

<td className={
  stock.change > 0
    ? "positive"
    : stock.change < 0
    ? "negative"
    : ""
}>
  {stock.change > 0 && "▲ "}
  {stock.change < 0 && "▼ "}
  {stock.change > 0 ? "+" : ""}
  {stock.change}%
</td>

                    <td>{stock.sector}</td>
                    <td>
  <button
    onClick={() => toggleWatchlist(stock)}
    style={{
      border: "none",
      background: "transparent",
      cursor: "pointer",
      fontSize: "22px"
    }}
  >
    
      {watchlist.some((item) => item.symbol === stock.symbol)
  ? "⭐"
  : <span style={{ color: "#ffffff" }}>☆</span>}
  </button>
</td>
<td>
 <button
  className="view-details-btn"
  onClick={() => setSelectedStock(stock)}
>
  View Details →
</button>
</td>
                  </tr>
                ))}
              </tbody>
            </table>
           
{selectedStock && (
  <div className="stock-details-card">
    <h2>{selectedStock.name}</h2>

    <div className="stock-details-info">
      <div className="stock-detail-item">
        <p>Company Symbol</p>
        <h3>{selectedStock.symbol}</h3>
      </div>

      <div className="stock-detail-item">
        <p>Stock Price</p>
        <h3>₹{selectedStock.price}</h3>
      </div>

      <div className="stock-detail-item">
        <p>Price Change</p>
        <h3>{selectedStock.change}%</h3>
      </div>

      <div className="stock-detail-item">
        <p>Sector</p>
        <h3>{selectedStock.sector}</h3>
      </div>
    </div>

    <button onClick={() => setSelectedStock(null)}>
      Close Details
    </button>
  </div>
)}


            {filteredStocks.length === 0 && (
              <p>No stocks found.</p>
            )}
          </div>
        )}

        <p className="disclaimer">
       
        </p> 
        </>
)}
        </>
      )}
    </div>
</div>
);
}


export default App;
