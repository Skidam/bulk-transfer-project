#   Bulk Payment Processing Project  

## Project Overview  
This project provides a **secure, scalable solution** for processing large batches of token payments (e.g., **USDT on Binance Smart Chain and Polygon**, or **DAI on Polygon**).  

- **Built with:** Node.js + Express.js  
- **Database:** MySQL  
- **Features:**  
  - REST API for bulk transfers  
  - Transaction status tracking  
  - Retry logic for failed txs  
  - Optimized gas usage across blockchains  

---

## Architecture & Components  

### **1. Node.js Server**  
- **Express.js REST API** → Endpoints for bulk payments, status checks, health monitoring  
- **Batch Payment Logic** → Groups transactions for efficient sending  
- **Retry Mechanism** → Handles transient blockchain errors  

### **2. MySQL Database**  
- Stores: payment requests, tx hashes, statuses, timestamps  
- Queryable for **auditing, analytics, reporting**  

### **3. Blockchain Integration**  
- Supported Chains: **BSC**, **Polygon**  
- Uses **ethers.js** for signing & broadcasting  
- Smart contracts for **batch transfers**  

### **4. Data Flow**  
```mermaid
sequenceDiagram
  Client->>API: POST bulk payment request
  API->>Blockchain: Validate + Send transactions
  API->>MySQL: Save records (paymentId, txHash, status)
  Blockchain-->>API: Confirm transactions
  API->>MySQL: Update statuses
```

---

## Prerequisites  

- [Node.js](https://nodejs.org/)  
- [npm](https://www.npmjs.com/)  
- [MySQL](https://www.mysql.com/)  
- [Git](https://git-scm.com/)  
- Wallet Private Key  
- RPC URLs for BSC & Polygon  
- (Optional) Deployed **Batch Transfer Smart Contracts**  

---

##  Installation & Setup  

```bash
# Clone repository
git clone https://github.com/skidam/bulk-transfer-project
cd bulk-transfer-project

# Install dependencies
npm install

# Run DB migrations
npx sequelize-cli db:migrate
```

### **Environment Variables (`.env`)**  
```ini
PORT=3000
API_KEY=a1b2c3yourdesiredauthkey

BSC_BATCH_TRANSFER_ADDRESS=0xYourBatchContractOnBSC
BSC_RPC_URL=https://bsc-dataseed.binance.org
BSC_USDT_ADDRESS=0xBSCUsdtContract

POLYGON_RPC_URL=https://polygon-rpc.com
POLYGON_USDT_ADDRESS=0xPolygonUsdtContract
POLYGON_DAI_ADDRESS=0xPolygonDaiContract

DB_HOST=localhost
DB_NAME=bulk_payments
DB_USER=root
DB_PASSWORD=YourMySQLPassword

PRIVATE_KEY=0xYourWalletPrivateKey
```

Start the server:  
```bash
npm start
```
Server available at: [http://localhost:3000](http://localhost:3000)

---

##  Usage  

### **1. API Security**  
All requests must include:  
```http
x-api-key: <your_api_key>
```

### **2. REST Endpoints**  

#### 🟢 Multi-Transfer Payments  
```http
POST /api/payments/multi-transfer
```
- Processes payments **in batch via smart contract**.  

<details>
<summary>Example Request</summary>

```json
{
  "payments": [
    {
      "paymentId": "PAY0123",
      "chain": "bsc",
      "token": "USDT",
      "wallet": "0xa01b951f86DdFF131DC7754F14fbE3158Cc08a36",
      "amount": "0.001"
    },
    {
      "paymentId": "PAY0124",
      "chain": "polygon",
      "token": "DAI",
      "wallet": "0x7d7f05897B02EfFd8856e1bf69c30D9D34571A90",
      "amount": "0.002"
    }
  ]
}
```
</details>

---

#### 🟢 Bulk Payments (Non-contract)  
```http
POST /api/payments/bulk
```
- Processes **individual payments** with retry logic.  

---

#### 🟢 Retrieve Payment Status  
```http
GET /api/payments/:paymentId/status
```

---

#### 🟢 Health Check  
```http
GET /api/health
```

---

## Troubleshooting  

| Issue | Symptom | Fix |
|-------|----------|-----|
| **DB Connection** | "Cannot connect to database" | Check `.env` vars + MySQL running |
| **Insufficient Gas** | Tx fails | Fund wallet with BNB (BSC) / MATIC (Polygon) |
| **Smart Contract Errors** | "Invalid contract address" | Verify contract deployed + correct network |
| **Invalid Wallet Address** | API rejects request | Validate address via explorer |
| **Slow Transactions** | Delayed confirmations | Use alternate RPC endpoint |

---

## Testing  

### Local  
- Use **Postman** or **cURL** → test endpoints  
- Inspect MySQL `Payments` table  

### Production  
- Switch RPCs & token addresses to **mainnet**  
- Deploy batch contracts to mainnet  
- Fund wallet with gas  
- Verify txs on chain explorers  

---
