# Sofinco Cookie Manager

Advanced cookie manager for Firefox with elegant UI, inline editing, and full control over all cookie properties.

## 🚀 Features

### Core Functionality
- ✅ **Inline Editing** - Edit cookies directly in the card (no modal popups)
- ✅ **Full CRUD** - Create, Read, Update, Delete cookies
- ✅ **All Cookie Properties** - Edit name, value, domain, path, expiration, flags
- ✅ **Advanced Options** - Secure, HttpOnly, Session, SameSite (None/Lax/Strict)
- ✅ **Multi-Domain** - Toggle between current domain or all domains
- ✅ **Search** - Real-time search by name, value, or domain
- ✅ **Import/Export** - Support for JSON, Netscape, and Header String formats
- ✅ **Copy to Clipboard** - Quick copy cookie values
- ✅ **Bulk Delete** - Clear all cookies with confirmation

### UI/UX
- ✅ **Dark/Light Theme** - Automatic theme switching
- ✅ **Expandable Cards** - Click to expand/collapse cookie details
- ✅ **Show Advanced** - Toggle advanced fields (domain, path, flags)
- ✅ **Toast Notifications** - Non-intrusive feedback
- ✅ **Smooth Animations** - Professional transitions and effects
- ✅ **Responsive Design** - Clean and modern interface

### Security
- ✅ **Content Security Policy** - Strict CSP enabled
- ✅ **XSS Protection** - Proper input escaping
- ✅ **No Inline Scripts** - All scripts external
- ✅ **Minimal Permissions** - Only required permissions

## 📦 Installation

### Firefox Add-ons (Recommended)
Coming soon to Firefox Add-ons store

### Manual Installation (Developer Mode)
1. Download the latest release from [GitHub](https://github.com/levouinse/sofinco-cookie/releases)
2. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`
3. Click "Load Temporary Add-on"
4. Select the `manifest.json` file from the extracted folder

## 🎯 Usage

### Basic Operations
1. **View Cookies** - Click the extension icon to see cookies for the current page
2. **Expand Cookie** - Click on a cookie name to expand and see all details
3. **Edit Cookie** - Modify any field directly in the expanded card
4. **Save Changes** - Click the "💾 Save" button to apply changes
5. **Copy Value** - Click "📋 Copy" to copy the cookie value to clipboard
6. **Delete Cookie** - Click "🗑️ Delete" to remove the cookie

### Advanced Features
- **Show Advanced** - Click to reveal domain, path, expiration, and flags
- **All Domains** - Toggle checkbox to see cookies from all domains
- **Search** - Type in the search box to filter cookies
- **Import** - Click "📥 Import" to import cookies (JSON/Netscape/Header)
- **Export** - Click "📤 Export" to export all cookies as JSON
- **Clear All** - Click "🗑️ Clear All" to delete all cookies (with confirmation)
- **Theme Toggle** - Click 🌙/☀️ to switch between dark and light mode

## 🛠️ Development

### Build from Source
```bash
git clone https://github.com/levouinse/sofinco-cookie.git
cd sofinco-cookie
./build.sh
```

Output packages:
- `build/sofinco-cookie-chrome.zip` - Chrome/Edge compatible
- `build/sofinco-cookie-firefox.zip` - Firefox compatible

### Project Structure
```
dist/
├── background.js           # Background service worker
├── manifest.json          # Extension manifest
├── icons/                 # Extension icons
└── interface/
    ├── popup/            # Main popup interface
    │   ├── popup.html
    │   ├── popup.js
    │   └── popup.css
    └── sprites/          # SVG icons
```

## 📊 Technical Details

- **Manifest Version**: 2 (Firefox compatible)
- **Lines of Code**: ~500 (minimal and efficient)
- **Package Size**: 2.0MB (includes icons)
- **Browser Support**: Firefox 57+
- **Permissions**: cookies, tabs, storage, clipboardWrite, <all_urls>

## 🔒 Privacy

- No data collection
- No external connections
- All operations are local
- No analytics or tracking
- Open source and auditable

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on Firefox
5. Submit a pull request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details

## 🐛 Bug Reports

Found a bug? Please open an issue on [GitHub](https://github.com/levouinse/sofinco-cookie/issues)

## 📝 Changelog

### Version 1.0.0 (2026-02-07)
- Initial release
- Inline editing functionality
- Full cookie property support
- Import/Export (JSON, Netscape, Header String)
- Dark/Light theme
- Multi-domain support
- Search functionality
- Production ready

## 👤 Author

**levouinse**
- GitHub: [@levouinse](https://github.com/levouinse)
- Repository: [sofinco-cookie](https://github.com/levouinse/sofinco-cookie)

## ⭐ Support

If you find this extension useful, please consider:
- Starring the repository on GitHub
- Rating it on Firefox Add-ons
- Sharing it with others
- Contributing to the project

---

Made with ❤️ by levouinse
