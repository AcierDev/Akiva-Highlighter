# Akiva Highlighter Chrome Extension

A Chrome extension that highlights the word "Akiva" in red on Etsy.com and adds a pulsing animation when typing it in input fields.

## Features

- 🔴 **Text Highlighting**: Automatically highlights all instances of "Akiva" in red on Etsy.com
- ⚡ **Input Field Monitoring**: Detects when "Akiva" is typed in any text input or textarea
- 🎯 **Pulsing Animation**: Adds a red pulsing animation to input fields when "Akiva" is detected
- 🔄 **Dynamic Content**: Works with dynamically loaded content on Etsy
- ⚠️ **Warning Indicators**: Adds warning emoji to highlighted text

## Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked" and select this folder
4. The extension will be installed and active

## How It Works

- The extension only runs on Etsy.com (`*.etsy.com/*`)
- It uses a content script to scan and highlight text
- Input fields are monitored for the target word
- Uses CSS animations for the pulsing effect
- Includes mutation observers to handle dynamic content

## Files

- `manifest.json` - Extension configuration
- `content.js` - Main content script logic
- `styles.css` - CSS styles for highlighting and animations
- `README.md` - This documentation

## Development

To modify the extension:

1. Edit the files as needed
2. Go to `chrome://extensions/`
3. Click the refresh button on the extension card
4. Test on Etsy.com

## Notes

- The extension is case-insensitive for the word "Akiva"
- It uses word boundaries to avoid partial matches
- The pulsing animation lasts for 1 second
- Highlighted text includes a warning emoji for better visibility
