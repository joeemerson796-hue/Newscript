# Hepsiburada Signup Automation

Automated signup form submission for Hepsiburada using Playwright with multi-worker support.

## Features

- 🚀 Multi-worker parallel processing
- 🎭 Stealth mode to avoid detection
- 🔄 Automatic retry and error handling
- 📊 Progress tracking for each worker
- ⚙️ Configurable delays and settings
- 🌍 Turkish locale and Istanbul timezone settings

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## Installation

1. Clone or download this repository

2. Install dependencies:
```bash
npm install
```

3. Install Playwright browsers:
```bash
npm run install-browsers
```

## Configuration

Edit the `CONFIG` object in `hepsiburada.js` to customize:

```javascript
const CONFIG = {
    numbersPerWorker: 3,        // How many numbers each worker processes
    maxWorkers: 5,              // Maximum concurrent workers
    delayBetweenSubmissions: 2000,  // Delay between submissions (ms)
    delayBetweenWorkers: 1000   // Delay between worker starts (ms)
};
```

## Usage

1. Create a `numbers.txt` file with phone numbers (one per line):
```
5551234567
5559876543
5555555555
```

2. Run the script:
```bash
npm start
```

Or directly with Node:
```bash
node hepsiburada.js
```

## How It Works

1. **Read Numbers**: The script reads phone numbers from `numbers.txt`
2. **Split into Batches**: Numbers are divided into batches (3 per worker by default)
3. **Launch Workers**: Each worker gets its own browser instance
4. **Process Numbers**: Each worker:
   - Opens the Hepsiburada signup page
   - Fills in a phone number
   - Clicks the submit button
   - Repeats for all 3 numbers in its batch
   - Closes the browser
5. **Parallel Execution**: Multiple workers run simultaneously (up to `maxWorkers`)

## Stealth Features

The script includes several anti-detection measures:

- Custom user agent (Chrome on Windows)
- Turkish locale (tr-TR)
- Istanbul timezone
- Disabled automation flags
- Human-like typing delays
- Randomized delays between actions
- Navigator.webdriver override
- Plugin spoofing

## File Structure

```
.
├── hepsiburada.js      # Main automation script
├── numbers.txt         # Phone numbers to process (one per line)
├── package.json        # Node.js dependencies
└── README.md          # This file
```

## Troubleshooting

### No numbers found
- Make sure `numbers.txt` exists in the same directory
- Check that numbers are separated by newlines
- Ensure file encoding is UTF-8

### Timeout errors
- Increase timeout values in the script
- Check your internet connection
- The website might be slow or down

### Detection issues
- Try increasing delays between submissions
- Reduce number of concurrent workers
- Run in non-headless mode to observe behavior

## Customization

### Change headless mode
```javascript
browser = await chromium.launch({
    headless: true, // Set to false to see browser
    // ...
});
```

### Adjust timeouts
```javascript
await page.goto(CONFIG.url, {
    waitUntil: 'networkidle',
    timeout: 30000 // Increase if page loads slowly
});
```

### Modify selectors
If the website changes, update selectors in CONFIG:
```javascript
const CONFIG = {
    inputSelector: '#txtUserName',
    buttonSelector: '#btnSignUpSubmit',
    // ...
};
```

## Notes

- Each worker processes 3 numbers by default before closing its browser
- Workers are staggered to avoid overwhelming the target server
- The script includes realistic delays to mimic human behavior
- All worker activity is logged to the console

## License

ISC

## Disclaimer

This script is for educational and authorized testing purposes only. Make sure you have permission to automate interactions with any website. Use responsibly and in accordance with the website's terms of service.
