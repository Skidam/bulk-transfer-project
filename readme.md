Node.js Bulk Payment Processing Script

1. Project Overview
This project provides a secure, scalable solution for processing large batches of token payments (e.g., USDT on Binance Smart Chain and Polygon, or DAI on Polygon). Built in Node.js and backed by a MySQL database, it uses REST API endpoints to enable bulk transfers, trck transaction statuses, handle errors, and ensure efficient gas usage on multiple blockchain networks.


2. Architecture & Components

Node.js Server
Express.js REST API that exposes endpoints for bulk payment creation, status checks, and overall health monitoring.
Batch Payment Logic for grouping transactions and sending them out efficiently.
Retry Mechanism for handling transient blockchain errors (e.g., network issues).

MySQL Database
Stores payment requests (with unique IDs), transaction hashes, statuses (success/failed), and timestamps.
Easy to query for auditing, analytics, or follow-up operations.

Blockchain Integration
BSC and Polygon via RPC URLs (e.g., BSC_RPC_URL, POLYGON_RPC_URL).
Smart Contracts for USDT (BEP-20) on BSC, DAI on Polygon, or other tokens.
Ethers.js library to sign and broadcast transactions.

Smart Contracts (Batch Transfer)
Contracts are deployed on each chain to optimize batch transactions.
The script interacts with these contracts to handle multiple transfers in a single transaction 

Data Flow Example:
-Client sends a bulk payment request via HTTP POST.
-Node.js validates input, checks blockchain readiness, and sends transactions in a batch.
-MySQL records each payment attempt, including any retries.
-Blockchain finalizes transfers, and the script updates payment records with the resulting transaction hashes and statuses.

3. Prerequisites
Before installing or deploying this system, ensure the following:

Node.js
npm
MySQL
Git
Blockchain Wallet Private Key
Batch Transfer Smart Contracts (Optional, to be deployed on supported chains )
Configured RPC URLs

4. Installation & Setup
Clone the Repository

git clone https://github.com/Jerrywilliams082/bulk-transfer-project 

Install Dependencies

npm install

Set Up the Database

Launch or confirm your MySQL server is running.
Create a database (e.g., bulk_payments).

Run Migrations

Use Sequelize or to set up tables.
npx sequelize-cli db:migrate
Ensures tables (e.g., Payments) are created.

Configure Environment Variables

Create a .env file (or use your hosting environment’s config).
 environmental varibales in .env File:

PORT=3000
API_KEY=a1b2c3yourdesiredauthkey
BSC_BATCH_TRANSFER_ADDRESS=0xYourBatchContractOnBSC
BSC_RPC_URL=https://bsc-dataseed.binance.org
BSC_USDT_ADDRESS=0xBSCUsdtContract
POLYGON_RPC_URL=https://polygon-rpc.com
POLYGON_USDT_ADDRESS=0xPolygonUsdtContract
POLYGON_DAI_ADDRESS=0xPolygonDaiContract
DB_HOST=localhost
DB_NAME_TEST=bulk_payments
DB_NAME_PROD=bulk_payments
DB_NAME=bulk_payments
DB_USER=root
DB_PASSWORD=YourMySQLPassword
PRIVATE_KEY=0xYourWalletPrivateKey


<!--  
PORT: Specifies the port number on which the Node.js server listens for incoming requests.

API_KEY: A secure API key required to authenticate API requests. This key must be included in the request headers to access the endpoints. e.g x-api-key : a1b2c3d4e5f6g7h8i

BSC_BATCH_TRANSFER_ADDRESS: The smart contract address deployed on Binance Smart Chain (BSC) responsible for handling batch transfers.

BSC_RPC_URL: The RPC URL for connecting to the Binance Smart Chain network. This URL allows the application to interact with the BSC blockchain. 

BSC_USDT_ADDRESS: The smart contract address for USDT on Binance Smart Chain. This address is used to interact with the USDT token contract on BSC.

POLYGON_DAI_ADDRESS: The smart contract address for DAI on the Polygon network. This address is used to interact with the DAI token contract on Polygon. 

POLYGON_RPC_URL: The RPC URL for connecting to the Polygon network. This URL allows the application to interact with the Polygon blockchain. 

POLYGON_USDT_ADDRESS: The smart contract address for USDT on Polygon. This address is used to interact with the USDT token contract on Polygon.

DB_HOST: Hostname of the MySQL database server. Typically, this is localhost if running locally.

DB_NAME: The name of the primary database used for the project. This database stores all payment records and transaction statuses. 

DB_NAME_PROD: The name of the production database. This separate database is used in the production environment to ensure data isolation. 

DB_NAME_TEST: The name of the test database. This database is used during development and testing to prevent interference with production data. 

DB_USER: Username for connecting to the MySQL database. Ensure this user has the necessary permissions to read and write to the databases. 

DB_PASSWORD: Password for the MySQL database user. Use a strong, unique password to secure database access. 

PRIVATE_KEY: The private key of the wallet used to authorize transactions. -->




Start the Server
npm start
The application should now be accessible at http://localhost:<PORT>.

5. Usage
5.1. API Security
API Key
To protect the endpoints, each request must include the x-api-key header set to the value of API_KEY in the .env.
Example: x-api-key: a1b2c3d4e5f6g7h8i

5.2. REST API Endpoints
1. Multi-Transfer Payments
Endpoint: POST /api/payments/multi-transfer
Purpose: Processes multiple payments across different chains (BSC or Polygon)  in an optimized manner by interacting with a deployed contract on BSC or Polygon Network.

Request Body Example:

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

Response Example:

{
  "status": "success",
  "txHashes": [
    "0xBatchTxHash1",
    "0xBatchTxHash2"
  ]
}

2. Bulk Payments
Endpoint: POST /api/payments/bulk
Purpose: Processes payments individually (one by one), with full validation and retry logic. it does not interact with a smart contract. 

Request Body Example:

{
  "payments": [
    {
      "paymentId": "PAY001",
      "chain": "bsc",
      "token": "USDT",
      "wallet": "0x123...",
      "amount": "0.01"
    }
  ]
}

Response Example:

{
  "results": [
    {
      "paymentId": "PAY001",
      "status": "success",
      "txHash": "0xTransactionHash123"
    }
  ]
}

3. Retrieve Payment Status
Endpoint: GET /api/payments/:paymentId/status
Purpose: Fetches the status of a specific payment by paymentId, including chain, token, wallet, transaction hash, and block confirmation details.

Response Example:

{
  "paymentId": "PAY001",
  "chain": "bsc",
  "token": "USDT",
  "wallet": "0x123...",
  "amount": "0.01",
  "txHash": "0xTransactionHash123",
  "status": "success",
  "blockNumber": 12345678,
  "confirmedAt": "2025-01-25T12:00:00Z"
}

4. Health Check
Endpoint: GET /api/health
Purpose: Quickly verifies that the Node.js server, database connection, and environment are functioning.

Response Example:

{
  "status": "healthy",
  "timestamp": "2025-01-25T12:00:00Z"
}

6. Troubleshooting & Common Issues
6.1 Database Connection Issues
Symptom: Server logs show “Cannot connect to database” errors.
Steps:
Verify MySQL credentials and .env variables (DB_HOST, DB_USER, DB_PASSWORD).
Ensure the MySQL server is running.
Check firewall rules if the database is remote.

6.2 Insufficient Gas or Funds
Symptom: Transaction fails with “insufficient funds.”
Steps:
Ensure the wallet has enough native tokens (e.g., BNB for BSC, MATIC for Polygon) to cover gas.
Verify the correct private key is in use.

6.3 Smart Contract Errors
Symptom: “invalid contract address” or “contract not deployed.”
Steps:
Double-check BSC_BATCH_TRANSFER_ADDRESS, BSC_USDT_ADDRESS, POLYGON_DAI_ADDRESS, etc.
Ensure the contracts are deployed on the correct network (mainnet vs. testnet).

6.4 Invalid Wallet Address
Symptom: API returns a “Invalid wallet address” error.
Steps:
Verify address 
Use a blockchain explorer to confirm correctness.

6.5 High Latency or Slow Transactions
Symptom: Delays in transaction confirmation.
Steps:
Network congestion might cause slow blocks.
use a different RPC endpoint (if needed).

7. Testing
7.1 Local Testing
Postman or cURL:

Create POST requests to http://localhost:<PORT>/api/payments/multi-transfer or bulk.
Include x-api-key in headers.
Inspect returned JSON to verify success or error messages.


Database Verification:
Check the MySQL tables (e.g., Payments) to confirm new records, updated statuses, and error logs.

7.2 Production Testing
Chnage the ennvironmental variables from testnet value to mainnet values (RPCs, USDT adress, Polygon Address,DAI ADDRESS)
Deploy the contract on mainnet to get the contract address for mainnet (if not yet deployed) this will require fee.
Make sure there is enough gas/token in the wallet on mainnet networks for transactions
Deploy the App/Script
Send request to endpoints  
Verify transactions appear on the chain explorers.

