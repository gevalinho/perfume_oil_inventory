#!/bin/bash

# Sevalla Deployment Build Script
# This script prepares the application for Sevalla deployment

echo "========================================="
echo "Building Perfume Inventory Manager"
echo "for Sevalla Deployment"
echo "========================================="
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install dependencies"
        exit 1
    fi
    echo "✅ Dependencies installed"
    echo ""
fi

# Clean previous build
if [ -d "dist" ]; then
    echo "🧹 Cleaning previous build..."
    rm -rf dist
    echo "✅ Cleaned"
    echo ""
fi

# Build the application
echo "🔨 Building application..."
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Build failed"
    exit 1
fi
echo "✅ Build completed"
echo ""

# Copy .htaccess to dist
echo "📋 Copying .htaccess to dist..."
if [ -f "public/.htaccess" ]; then
    cp public/.htaccess dist/.htaccess
    echo "✅ .htaccess copied successfully"
else
    echo "⚠️  .htaccess not found in public folder"
    echo "📝 Creating default .htaccess in dist..."
    cat > dist/.htaccess << 'HTACCESS'
# Apache configuration for SPA
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule ^ index.html [L]
</IfModule>
HTACCESS
    echo "✅ Default .htaccess created"
fi
echo ""

# Create deployment info
echo "📄 Creating deployment info..."
cat > dist/deployment-info.txt << EOF
Perfume Inventory Manager
Deployment Build Information
========================================

Build Date: $(date)
Node Version: $(node --version)
NPM Version: $(npm --version)

Deployment Instructions:
1. Upload all files from this 'dist' folder to your Sevalla web root (public_html)
2. Ensure .htaccess file is present in the root
3. Verify Apache mod_rewrite is enabled
4. Access your domain to test the application

Configuration:
- Framework: React + Vite
- Backend: Supabase (already configured)
- Routing: Client-side (React Router)
EOF
echo "✅ Deployment info created"
echo ""

# Display summary
echo "========================================="
echo "✅ Build Complete!"
echo "========================================="
echo ""
echo "📁 Output directory: ./dist"
echo "📊 Build size:"
du -sh dist 2>/dev/null || echo "  (size calculation not available)"
echo ""
echo "📤 Next Steps:"
echo "  1. Review files in ./dist directory"
echo "  2. Upload all files to your Sevalla hosting"
echo "  3. Ensure .htaccess is in the web root"
echo "  4. Test your application"
echo ""
echo "📖 For detailed instructions, see DEPLOYMENT.md"
echo "========================================="