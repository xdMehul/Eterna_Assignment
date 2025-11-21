import { useState, useRef } from "react";
import "./App.css"; // 👈 use normal CSS

function App() {
  const [tokenIn, setTokenIn] = useState("SOL");
  const [tokenOut, setTokenOut] = useState("USDC");
  const [amount, setAmount] = useState(1);
  const [side, setSide] = useState("buy");
  const [logs, setLogs] = useState<string[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const [loading, setLoading] = useState(false);

  const addLog = (msg: string) => {
    setLogs((prev) => [...prev, `${new Date().toLocaleTimeString()} → ${msg}`]);
  };

  const submitOrder = async () => {
    setLoading(true);
    addLog("📤 Sending order...");

    const res = await fetch("http://localhost:4000/api/orders/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tokenIn, tokenOut, amount, side, type: "market" }),
    });

    const data = await res.json();
    if (!data.orderId) {
      addLog("❌ Error: " + JSON.stringify(data));
      setLoading(false);
      return;
    }

    addLog(`🆔 Order created: ${data.orderId}`);
    connectWebSocket(data.orderId);
  };

  const connectWebSocket = (orderId: string) => {
    wsRef.current = new WebSocket(`ws://localhost:4000/ws/orders?orderId=${orderId}`);
    addLog("🔌 Connecting to WebSocket...");

    wsRef.current.onopen = () => addLog("🟢 WebSocket connected");
    wsRef.current.onmessage = (event) => addLog("📡 " + event.data);
    wsRef.current.onerror = () => addLog("⚠️ WebSocket error");
    wsRef.current.onclose = () => setLoading(false);
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Order Execution Engine</h1>

        <div className="form-group">
          <label>Token In:</label>
          <input value={tokenIn} onChange={(e) => setTokenIn(e.target.value)} />
        </div>

        <div className="form-group">
          <label>Token Out:</label>
          <input value={tokenOut} onChange={(e) => setTokenOut(e.target.value)} />
        </div>

        <div className="form-group">
          <label>Amount:</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
          />
        </div>

        <div className="form-group">
          <label>Side:</label>
          <select value={side} onChange={(e) => setSide(e.target.value)}>
            <option value="buy">buy</option>
            <option value="sell">sell</option>
          </select>
        </div>

        <button onClick={submitOrder} disabled={loading}>
          {loading ? "Processing..." : "Submit Order"}
        </button>
      </div>

      <div className="logs">
        <h2>Execution Logs</h2>
        <div className="log-box">
          {logs.map((log, i) => (
            <div key={i}>{log}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;