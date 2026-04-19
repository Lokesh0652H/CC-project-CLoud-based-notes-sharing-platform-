# NexusCloud - Premium Cloud Notes Platform ☁️

NexusCloud is an incredibly beautiful, modern SaaS application designed for students and professionals to store, analyze, and discuss educational documents. Built with **React 18**, **Tailwind CSS v4**, **Framer Motion**, and backed by a completely **Serverless AWS infrastructure**.

---

## 🎨 Premium User Experience (UI/UX)
- **Fluid Aesthetics**: Built exclusively utilizing TailwindCSS with a customized Glassmorphism + Neumorphism UI framework.
- **Dynamic Theming**: Effortlessly switch between `Light` and `Dark` modes. System variables are dynamically painted across the DOM via a global **Zustand** store.
- **Micro-Interactions**: Hover states, drag-and-drop zones, and layout shifts are buttery smooth, powered by **Framer Motion** spring animations.
- **AI Insights & Telemetry**: Beautiful **Recharts** integrations plot 7-day upload trajectories and highlight popular document subjects dynamically, while simulated AI models dissect document semantics on individual note pages.
- **Persistent Social Hub**: Features a threaded, locally cached peer-discussion message board attached to individual notes.

---

## 🏗️ Cloud Native Architecture (AWS)
This platform is intentionally architected to cost exactly **$0.00** by operating strictly within the AWS Free Tier constraints using a serverless topology.

1. **Amazon S3** (Object Storage): Responsible for holding all uploaded files securely. Utilizes **pre-signed URLs** to bypass API Gateway binary payloads, meaning uploads transmit straight from the browser directly to S3.
2. **AWS Lambda** (Compute Logic): Node.js handlers act as the middleware. They calculate pre-signed URLs, fetch records, enforce deletion criteria, and interact sequentially.
3. **Amazon API Gateway** (Networking): Creates a secured RESTful HTTP boundary tying the Lambda engines to the Vite frontend.
4. **Amazon DynamoDB** (NoSQL Database): Tracks extremely fast document metadata (`noteId`, `title`, `subject`, `uploadTimestamp`, `isFavorite`) asynchronously saving query time.
5. **Amazon Cognito** (Authentication): Intersects the entry point securely, rejecting unauthenticated traffic.

---

## 🚀 How to Run the Project Locally

The frontend is specifically built to degrade gracefully. If you do not have an active AWS account hooked up yet, the platform seamlessly shifts into an immersive **"Local Test Mode"**, populating interactive UI mocks and mock LocalStorage datasets so you can test features like *AI* and *Analytics* immediately without spending money!

### Quick Start
1. Ensure you have Node.js installed on your machine.
2. Open your terminal and navigate to the `frontend` folder:
```bash
cd frontend
```
3. Install all the necessary dependencies (Vite, React Router, Zustand, Recharts, Framer Motion, Lucide Icons, AWS Amplify):
```bash
npm install
```
4. Start the Hot-Module-Reloading Dev Server:
```bash
npm run dev
```
5. Click on the local host address printed in the terminal (e.g. `http://localhost:5173/` or `http://localhost:5175/`).

### Simulated Login
Because the app checks your `aws.config.js` to see if a cloud is attached, it will auto-detect "Local Test Mode". The login screen will automatically fill out using:
- **Email**: `Lokesh0652H@gmail.com`
- **Password**: `Lokesh@123`

Just hit **Sign In** and you'll be instantly dropped into the completely functional mock-environment where you can upload documents, test the Dark mode toggle, chat in Peer Discussions, level up your Scholar Profile, and view your Live Analytics!

---

## ☁️ Connecting the Real AWS Cloud
When you are ready to ship this to production:
1. Deploy your underlying S3 Buckets, DynamoDB Tables, and Cognito Pools in the AWS Console.
2. Upload the scripts found in the `/backend` folder (`getNotes.mjs`, `getPresignedUrl.mjs`, `processS3Upload.mjs`) into separate Lambda instances. Route your API gateway to them.
3. Once active, open `/frontend/src/config/aws.config.js`.
4. Copy-paste your real UserPool ID, API Gateway URL, and Region strings. 

*NexusCloud will instantly detect real credentials, delete your local mock files, and automatically redirect 100% of data traffic into your secured AWS Account!*
