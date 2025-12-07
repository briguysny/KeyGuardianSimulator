# Setup Instructions

## Prerequisites

You need Node.js and npm installed to run this project.

### Option 1: Install Node.js via Homebrew (Recommended for macOS)

1. **Install Homebrew** (if not already installed):
   ```bash
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   ```

2. **Install Node.js**:
   ```bash
   brew install node
   ```

### Option 2: Install Node.js directly

1. Visit [https://nodejs.org/](https://nodejs.org/)
2. Download the LTS (Long Term Support) version for macOS
3. Run the installer and follow the instructions

### Verify Installation

After installing, verify it worked:
```bash
node --version
npm --version
```

You should see version numbers (e.g., `v20.x.x` for Node.js and `10.x.x` for npm).

## Project Setup

Once Node.js is installed, run these commands:

1. **Install project dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Troubleshooting

- If you get permission errors, you may need to use `sudo` (not recommended) or fix npm permissions
- If port 3000 is already in use, Next.js will automatically use the next available port (3001, 3002, etc.)
- Make sure you're in the project directory when running commands

