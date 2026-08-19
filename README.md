# Medi

A modern React application built with Vite, featuring integrations with the Groq API.

## 🚀 Tech Stack

*   **Framework:** [React](https://reactjs.org/)
*   **Build Tool:** [Vite](https://vitejs.dev/)
*   **Styling:** Standard CSS and CSS Modules (`App.module.css`)
*   **AI Integration:** Groq API (`groq.js`)

## 📂 Project Structure

Here is a quick overview of the core files in this project:

*   `index.html` - The main HTML entry point.
*   `vite.config.js` - Configuration file for the Vite bundler.
*   `src/main.jsx` - The main JavaScript entry point that renders the React application.
*   `src/App.jsx` - The root React component.
*   `src/groq.js` - Helper file handling interactions with the Groq AI API.
*   `src/config.js` - Configuration settings for the application.

## 🛠️ Getting Started

To run this project locally, you will need to have [Node.js](https://nodejs.org/) installed on your machine.

### 1. Install Dependencies

Clone the repository and install the required packages defined in `package.json`:

```bash
npm install
```

### 2. Configuration

Because this project uses the Groq API (`src/groq.js`), you will likely need to configure your API keys. 
*   Check `src/config.js` or create a `.env` file in the root directory to safely store your environment variables. 

### 3. Run the Development Server

Start the Vite development server to view the app in your browser:

```bash
npm run dev
```

## 📦 Building for Production

To create a production-ready build of your application, run:

```bash
npm run build
```

This will generate an optimized build in a `dist` folder, ready to be deployed.
