
from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Sample stock data
stocks = [
    {
        "name": "Reliance Industries",
        "symbol": "RELIANCE",
        "price": 1250,
        "change": 2.5,
        "sector": "Energy"
    },
    {
        "name": "Tata Consultancy",
        "symbol": "TCS",
        "price": 3400,
        "change": 1.8,
        "sector": "IT"
    },
    {
        "name": "Infosys",
        "symbol": "INFY",
        "price": 1500,
        "change": -1.2,
        "sector": "IT"
    },
    {
        "name": "HDFC Bank",
        "symbol": "HDFCBANK",
        "price": 1650,
        "change": 0.9,
        "sector": "Banking"
    },
    {
        "name": "ICICI Bank",
        "symbol": "ICICIBANK",
        "price": 1100,
        "change": -0.5,
        "sector": "Banking"
    }
]

@app.route("/")
def home():
    return "Stock Screening Tool Backend is Running!"

@app.route("/api/stocks")
def get_stocks():
    return jsonify(stocks)

if __name__ == "__main__":
    app.run(debug=True, port=5000)
