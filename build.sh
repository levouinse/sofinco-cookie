#!/bin/bash

# Build script for Sofinco Cookie Manager
echo "Building Sofinco Cookie Manager..."

# Clean build directory
rm -rf build
mkdir -p build

# Build for Chrome & Firefox (same manifest)
cd dist
zip -r ../build/sofinco-cookie-chrome.zip . -q
zip -r ../build/sofinco-cookie-firefox.zip . -q
cd ..

echo "✅ Built for Chrome & Firefox"
ls -lh build/
