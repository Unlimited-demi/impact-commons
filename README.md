# Impact Commons Demo

Impact Commons is a proof-of-concept application that demonstrates how to build a verifiable and transparent system for tracking social impact using Hedera Hashgraph services. It allows organizations to record services provided to individuals (citizens), mint non-fungible tokens (NFTs) as proof of those services, and process payments for service providers.

This demo showcases the power of Hedera for creating immutable and auditable records of social good.

## Features

*   **User Management:** Create and manage users with different roles (Citizen, Provider, Funder).
*   **Service Logging:** Record service events, which are timestamped and recorded on the Hedera Consensus Service (HCS).
*   **Verifiable Impact:** Mint NFTs (compliant with HIP-412) on the Hedera Token Service to serve as verifiable proof of a completed service.
*   **Secure Payments:** Process payments for services using the Hedera Token Service.
*   **Impact Dashboard:** A user-friendly interface for viewing impact data, including service history, payments, and NFT proofs.
*   **Email Notifications:** Send email notifications to users with details about their minted NFT proofs.

## Tech Stack

*   **Backend:** Node.js, Express, PostgreSQL, Prisma
*   **Frontend:** Vue.js, Vite, Tailwind CSS
*   **Hedera Services:**
    *   Hedera Consensus Service (HCS)
    *   Hedera Token Service (HTS)

## Getting Started

These instructions will get you a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

*   Node.js (v18 or later)
*   npm
*   Docker and Docker Compose
*   A Hedera testnet account. You can create one on the [Hedera Developer Portal](https://portal.hedera.com/).

### Installation

1.  **Clone the repository:**

    ```bash
    git clone https://github.com/your-username/impact-commons-demo.git
    cd impact-commons-demo
    ```

2.  **Backend Setup:**

    *   Navigate to the `backend` directory:
        ```bash
        cd backend
        ```
    *   Install dependencies:
        ```bash
        npm install
        ```
    *   Create a `.env` file by copying the `.env.example` file in the root directory and moving it to the `backend` directory.
    *   Update the `.env` file with your PostgreSQL database credentials and Hedera testnet account details (account ID and private key).
    *   Start the PostgreSQL database using Docker Compose:
        ```bash
        docker-compose up -d
        ```
    *   Apply the database migrations:
        ```bash
        npx prisma migrate dev
        ```
    *   Start the backend server:
        ```bash
        npm start
        ```

3.  **Frontend Setup:**

    *   In a new terminal, navigate to the `frontend` directory:
        ```bash
        cd ../frontend
        ```
    *   Install dependencies:
        ```bash
        npm install
        ```
    *   Create a `.env` file by copying the `.env.example` file in the root directory and moving it to the `frontend` directory.
    *   Update the `.env` file with the backend API URL (e.g., `VITE_API_BASE_URL=http://localhost:3000`).
    *   Start the frontend development server:
        ```bash
        npm run dev
        ```

You should now be able to access the application in your browser at `http://localhost:5173`.

## Testing

This project does not currently have an automated test suite. To test the application, you can manually interact with the frontend and verify the following:

*   User registration and login.
*   Creating a new service log.
*   Minting an NFT for a service log.
*   Sending an email with the NFT proof.
*   Viewing the impact dashboard and verifying that the data is correct.

You can also use a Hedera block explorer to verify that the transactions (HCS messages, token mints, and payments) are being recorded on the Hedera testnet.
