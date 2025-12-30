#!/bin/bash

# Simple script to create placeholder icon PNG files
# These are minimal valid PNG files (1x1 purple pixel) that will be resized by Chrome

cd "$(dirname "$0")/icons"

# Create a minimal 16x16 purple PNG (base64 encoded)
echo "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAEklEQVR42mNk+M9QzwAEjDAGACCKAxGCPnZQAAAAAElFTkSuQmCC" | base64 -d > icon16.png

# Create a minimal 48x48 purple PNG
echo "iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAAEklEQVR42mNk+M9QzwAFjAwAAJoVAxHJGp7kAAAAAElFTkSuQmCC" | base64 -d > icon48.png

# Create a minimal 128x128 purple PNG
echo "iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAAEklEQVR42mNk+M9QzwAFjAwABEQAxXJRH9QAAAAASUVORK5CYII=" | base64 -d > icon128.png

echo "✓ Created icon files:"
ls -lh *.png
