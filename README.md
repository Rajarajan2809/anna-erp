# Daily thanthi Annadurai ERP

A modern, high-performance, full-stack Enterprise Resource Planning (ERP) platform built with **TypeScript**, **React 19**, **Vite 6**, and **Express**. It includes comprehensive dashboard metrics, secure sandbox enterprise authentication, and advanced reporting capabilities designed to run seamlessly both in containerized cloud environments (e.g., Google Cloud Run) and local development setups.

---

## 🚀 Key Features

*   **Real-time Enterprise Metrics**: Performance monitors for system telemetry, active users, and data transaction throughput.
*   **Secure Sandbox Authentication**: Built-in mock authentication with visual security workflows (tokens, roles, keys).
*   **Dynamic Interactive Dashboards**: Elegant user panels and data visualizations built with Tailwind CSS.
*   **Docker Container Support**: Pre-packaged orchestrations for rapid, standardized deployments to GCP or other container frameworks.

---

## 🛠️ Tech Stack & Architecture

*   **Frontend**: React (v19), Vite (v6), Tailwind CSS (v4), Motion (v12) for rich visual transitions.
*   **Backend**: Express Server (Express v4) for API route proxies and endpoint serving.
*   **Bundling**: Direct optimization with `esbuild` to convert the TypeScript backend into a single, light-weight, high-speed `dist/server.cjs` file.
*   **Deployment**: Ready for GCP Free Tier or Cloud Run hosting with integrated Docker optimizations.

---

## 📦 Directory Structure

```text
├── .dockerignore         # Docker build exclude configuration
├── .env.example          # Sample environment configurations
├── .gitignore            # Git exclusion manifest
├── Dockerfile            # Container deployment specification
├── index.html            # Primary single-page entry layout
├── metadata.json         # Platform registration parameters
├── package.json          # Production & dev scripts/dependencies
├── server.ts             # Express entry point for local and production hosts
└── src/                  # React Frontend Source Code
    ├── App.tsx           # Primary view and module container
    ├── components/       # Custom layout and panel sub-components
    └── types.ts          # Shared TypeScript type guidelines
```

---

## ⚙️ Local Development Setup

To run this project on your physical machine or import it to your preferred workspace:

### 1. Prerequisites

Ensure you have the following installed:
*   [Node.js](https://nodejs.org/) (Recommended: **v20+**)
*   Npm package manager (installed automatically with Node)

### 2. Obtain Codebase

Clone the GitHub repository or extract your downloaded template:
```bash
git clone <your-repository-url>
cd Daily-thanthi-Annadurai-ERP
```

### 3. Setup Environment Configuration

Create a copy of `.env.example` named `.env` and fill in necessary secrets:
```bash
cp .env.example .env
```
Provide appropriate secret definitions:
```env
GEMINI_API_KEY="your_secret_gemini_api_key"
APP_URL="http://localhost:3000"
```

### 4. Install Dependencies

Install required node modules and library dependencies:
```bash
npm install
```

### 5. Running the Application at `http://localhost:3000`

Execute the live development server:
```bash
npm run dev
```

---

## 🏗️ Production Compilation & Build

To compile a minimized, high-performance distributable format suitable for production clouds:

1.  **Build Command**:
    ```bash
    npm run build
    ```
    This script converts React source codes into highly optimized static pages located at `/dist` and bundles the Express background server into standard, type-stripped `dist/server.cjs`.

2.  **Start Production Server**:
    ```bash
    npm run start
    ```

---

## 🐳 Docker Deployment Strategy

For isolated cloud runtimes, a multi-stage Docker build is configured.

1.  **Build the Container Image**:
    ```bash
    docker build -t annadurai-erp .
    ```
2.  **Run the Container Locally on Port 3000**:
    ```bash
    docker run -p 3000:3000 --env-file .env annadurai-erp
    ```

---

## ☁️ Google Cloud Platform (GCP) Free Tier / Cloud Run Guidelines

To host this webpage for free or minimal costs on GCP Cloud Run (supported within Google Cloud's Free Tier limits):

1.  **Setup Google Cloud SDK**: Log in to your personal terminal via:
    ```bash
    gcloud auth login
    gcloud config set project <your-gcp-project-id>
    ```
2.  **Deploy Directly using Google Cloud Build**: Run the direct deployment command from the project root:
    ```bash
    gcloud run deploy annadurai-erp --source . \
      --port=3000 \
      --set-env-vars=GEMINI_API_KEY="your_api_key" \
      --allow-unauthenticated \
      --region=us-central1
    ```
    *(Note: Deploying to Cloud Run with standard CPU allocations lets you leverage GCP's free tier of 2 million requests per month, 180,000 vCPU-seconds, and 360,000 GiB-seconds of memory).*
