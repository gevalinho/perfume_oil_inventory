#!/bin/bash

# ==============================================================================
# PERFUME INVENTORY SYSTEM - LOCAL SETUP SCRIPT
# ==============================================================================
# This script sets up the complete development environment for your
# Profragrance Inventory Management System
# ==============================================================================

set -e  # Exit on error

echo ""
echo "🎯 =========================================="
echo "   PERFUME INVENTORY SYSTEM - SETUP"
echo "   Profragrance Advanced Inventory System"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# ==============================================================================
# STEP 1: CHECK PREREQUISITES
# ==============================================================================

echo -e "${BLUE}📋 Step 1: Checking Prerequisites...${NC}"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js not found!${NC}"
    echo "   Please install Node.js v18+ from https://nodejs.org"
    exit 1
else
    NODE_VERSION=$(node -v)
    echo -e "${GREEN}✅ Node.js installed: $NODE_VERSION${NC}"
fi

# Check npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm not found!${NC}"
    exit 1
else
    NPM_VERSION=$(npm -v)
    echo -e "${GREEN}✅ npm installed: $NPM_VERSION${NC}"
fi

# Check Supabase CLI (optional but recommended)
if ! command -v supabase &> /dev/null; then
    echo -e "${YELLOW}⚠️  Supabase CLI not found (optional)${NC}"
    echo "   Install with: npm install -g supabase"
    echo "   Required for deploying Edge Functions"
else
    SUPABASE_VERSION=$(supabase --version)
    echo -e "${GREEN}✅ Supabase CLI installed: $SUPABASE_VERSION${NC}"
fi

echo ""
read -p "Press Enter to continue..."

# ==============================================================================
# STEP 2: PROJECT STRUCTURE
# ==============================================================================

echo ""
echo -e "${BLUE}📁 Step 2: Creating Project Structure...${NC}"
echo ""

# Create directories
mkdir -p src/components/inventory
mkdir -p src/components/common
mkdir -p src/components/zoho
mkdir -p src/contexts
mkdir -p src/hooks
mkdir -p src/utils/api
mkdir -p src/utils/supabase
mkdir -p src/styles
mkdir -p supabase/functions/make-server-a1b58019
mkdir -p public

echo -e "${GREEN}✅ Directory structure created${NC}"
echo ""

# ==============================================================================
# STEP 3: INSTALL DEPENDENCIES
# ==============================================================================

echo -e "${BLUE}📦 Step 3: Installing Dependencies...${NC}"
echo ""

# Check if package.json exists in current directory
if [ ! -f "package.json" ]; then
    echo -e "${YELLOW}⚠️  package.json not found in current directory${NC}"
    echo "   Please ensure you're in the project root directory"
    exit 1
fi

echo "Installing npm packages (this may take a few minutes)..."
npm install

echo ""
echo -e "${GREEN}✅ Dependencies installed successfully${NC}"
echo ""

# ==============================================================================
# STEP 4: TAILWIND CONFIGURATION
# ==============================================================================

echo -e "${BLUE}🎨 Step 4: Setting up Tailwind CSS v4...${NC}"
echo ""

# Create tailwind.config.js
cat > tailwind.config.js << 'EOF'
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
EOF

# Create postcss.config.js
cat > postcss.config.js << 'EOF'
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
EOF

echo -e "${GREEN}✅ Tailwind CSS configured${NC}"
echo ""

# ==============================================================================
# STEP 5: VITE CONFIGURATION
# ==============================================================================

echo -e "${BLUE}⚡ Step 5: Configuring Vite...${NC}"
echo ""

cat > vite.config.ts << 'EOF'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    host: true,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
})
EOF

echo -e "${GREEN}✅ Vite configured${NC}"
echo ""

# ==============================================================================
# STEP 6: TYPESCRIPT CONFIGURATION
# ==============================================================================

echo -e "${BLUE}📘 Step 6: Configuring TypeScript...${NC}"
echo ""

cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,

    /* Path aliases */
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
EOF

cat > tsconfig.node.json << 'EOF'
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
EOF

echo -e "${GREEN}✅ TypeScript configured${NC}"
echo ""

# ==============================================================================
# STEP 7: INDEX.HTML
# ==============================================================================

echo -e "${BLUE}📄 Step 7: Creating index.html...${NC}"
echo ""

cat > index.html << 'EOF'
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Profragrance Inventory System</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
EOF

echo -e "${GREEN}✅ index.html created${NC}"
echo ""

# ==============================================================================
# STEP 8: MAIN ENTRY POINT
# ==============================================================================

echo -e "${BLUE}🚀 Step 8: Creating main.tsx...${NC}"
echo ""

cat > src/main.tsx << 'EOF'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/globals.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
EOF

echo -e "${GREEN}✅ main.tsx created${NC}"
echo ""

# ==============================================================================
# STEP 9: ENVIRONMENT SETUP
# ==============================================================================

echo -e "${BLUE}🔐 Step 9: Setting up Environment Variables...${NC}"
echo ""

# Create .env.example
cat > .env.example << 'EOF'
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# The following secrets should be set in Supabase Dashboard > Settings > Secrets
# NOT in .env file (for security)
# ZOHO_ORGANIZATION_ID=your-org-id
# ZOHO_CLIENT_ID=your-client-id
# ZOHO_CLIENT_SECRET=your-client-secret
# ZOHO_REFRESH_TOKEN=your-refresh-token
# ZOHO_WEBHOOK_SECRET=your-webhook-secret
EOF

# Create .env if it doesn't exist
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo -e "${YELLOW}⚠️  Created .env file from template${NC}"
    echo -e "${YELLOW}   Please update with your Supabase credentials!${NC}"
else
    echo -e "${GREEN}✅ .env file already exists${NC}"
fi

echo ""

# ==============================================================================
# STEP 10: GITIGNORE
# ==============================================================================

echo -e "${BLUE}📝 Step 10: Creating .gitignore...${NC}"
echo ""

cat > .gitignore << 'EOF'
# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

# Dependencies
node_modules
dist
dist-ssr
*.local

# Environment variables
.env
.env.local
.env.*.local

# Editor directories and files
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

# Supabase
.supabase
supabase/.temp

# Build outputs
build
.cache
EOF

echo -e "${GREEN}✅ .gitignore created${NC}"
echo ""

# ==============================================================================
# STEP 11: SUPABASE SETUP
# ==============================================================================

echo -e "${BLUE}🗄️  Step 11: Supabase Setup Instructions${NC}"
echo ""

if command -v supabase &> /dev/null; then
    echo "Would you like to initialize Supabase now? (y/n)"
    read -r INIT_SUPABASE
    
    if [ "$INIT_SUPABASE" = "y" ] || [ "$INIT_SUPABASE" = "Y" ]; then
        echo ""
        echo "Initializing Supabase..."
        supabase init
        
        echo ""
        echo -e "${YELLOW}To link to your Supabase project, run:${NC}"
        echo "  supabase link --project-ref YOUR_PROJECT_ID"
        echo ""
        echo -e "${YELLOW}To deploy edge functions, run:${NC}"
        echo "  supabase functions deploy make-server-a1b58019"
        echo ""
    fi
else
    echo -e "${YELLOW}Supabase CLI not installed. To set up later:${NC}"
    echo "1. Install: npm install -g supabase"
    echo "2. Initialize: supabase init"
    echo "3. Link project: supabase link --project-ref YOUR_PROJECT_ID"
    echo "4. Deploy functions: supabase functions deploy make-server-a1b58019"
fi

echo ""

# ==============================================================================
# STEP 12: CREATE HELPER SCRIPTS
# ==============================================================================

echo -e "${BLUE}⚙️  Step 12: Creating Helper Scripts...${NC}"
echo ""

# Create deploy script
cat > deploy-functions.sh << 'EOF'
#!/bin/bash
echo "🚀 Deploying Supabase Edge Functions..."

# Set secrets first
echo "Setting secrets..."
supabase secrets set ZOHO_ORGANIZATION_ID="$ZOHO_ORGANIZATION_ID"
supabase secrets set ZOHO_CLIENT_ID="$ZOHO_CLIENT_ID"
supabase secrets set ZOHO_CLIENT_SECRET="$ZOHO_CLIENT_SECRET"
supabase secrets set ZOHO_REFRESH_TOKEN="$ZOHO_REFRESH_TOKEN"
supabase secrets set ZOHO_WEBHOOK_SECRET="$ZOHO_WEBHOOK_SECRET"

# Deploy function
echo "Deploying function..."
supabase functions deploy make-server-a1b58019

echo "✅ Deployment complete!"
echo "View logs: supabase functions logs make-server-a1b58019"
EOF

chmod +x deploy-functions.sh

# Create database migration script
cat > migrate-data.sh << 'EOF'
#!/bin/bash
echo "📊 Data Migration Helper"
echo "This script helps you export data from localStorage to JSON"
echo ""
echo "Open your browser console on the Figma Make app and run:"
echo ""
echo "// Export all data"
echo "const data = {"
echo "  products: JSON.parse(localStorage.getItem('products') || '[]'),"
echo "  purchases: JSON.parse(localStorage.getItem('purchases') || '[]'),"
echo "  sales: JSON.parse(localStorage.getItem('sales') || '[]'),"
echo "  transfers: JSON.parse(localStorage.getItem('transfers') || '[]'),"
echo "  audits: JSON.parse(localStorage.getItem('audits') || '[]'),"
echo "  zoho_mappings: JSON.parse(localStorage.getItem('zoho_product_mappings') || '[]')"
echo "};"
echo "console.log(JSON.stringify(data, null, 2));"
echo ""
echo "Then copy the output and save to data-export.json"
EOF

chmod +x migrate-data.sh

echo -e "${GREEN}✅ Helper scripts created${NC}"
echo ""

# ==============================================================================
# SETUP COMPLETE
# ==============================================================================

echo ""
echo -e "${GREEN}=========================================="
echo "   ✅ SETUP COMPLETE!"
echo "==========================================${NC}"
echo ""
echo -e "${YELLOW}📋 NEXT STEPS:${NC}"
echo ""
echo "1. Copy your source files:"
echo "   - Copy all files from your Figma Make project to src/"
echo "   - Copy server files to supabase/functions/make-server-a1b58019/"
echo ""
echo "2. Configure environment:"
echo "   - Update .env with your Supabase credentials"
echo "   - Get credentials from: https://supabase.com/dashboard"
echo ""
echo "3. Deploy Edge Functions (if using Supabase):"
echo "   - Run: ./deploy-functions.sh"
echo ""
echo "4. Migrate your data:"
echo "   - Run: ./migrate-data.sh (for instructions)"
echo "   - Or use the MIGRATION_GUIDE.md"
echo ""
echo "5. Start development server:"
echo "   - Run: npm run dev"
echo "   - Opens at: http://localhost:3000"
echo ""
echo -e "${BLUE}📚 Documentation:${NC}"
echo "   - Setup Guide: SETUP_GUIDE.md"
echo "   - Migration Guide: MIGRATION_GUIDE.md"
echo "   - Package Info: package.json"
echo ""
echo -e "${GREEN}Happy coding! 🚀${NC}"
echo ""
