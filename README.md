# Hepsiburada Signup Automation

Automated Hepsiburada signup script with multi-worker support using Playwright.

## Features

- ✅ Multi-worker architecture for parallel processing
- ✅ Stealth mode to avoid detection
- ✅ Each worker processes 3 phone numbers
- ✅ Automatic browser management
- ✅ Random delays to mimic human behavior
- ✅ Detailed logging for each step

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Install Playwright Browsers

```bash
npm run install-browsers
```

### 3. Add Phone Numbers

Edit `numbers.txt` and add phone numbers (one per line):

```
5551234567
5551234568
5551234569
5551234570
5551234571
5551234572
```

## Usage

Run the script:

```bash
npm start
```

Or:

```bash
node hepsiburada.js
```

## How It Works

1. **Reads phone numbers** from `numbers.txt`
2. **Splits numbers** into groups of 3 for each worker
3. **Launches multiple workers** (browsers) in parallel
4. **Each worker**:
   - Opens the Hepsiburada signup page
   - Enters a phone number
   - Clicks the submit button
   - Repeats for 3 numbers
   - Closes the browser

## Configuration

Edit the `CONFIG` object in `hepsiburada.js`:

```javascript
const CONFIG = {
    NUMBERS_PER_WORKER: 3,      // Numbers each worker processes
    MAX_WORKERS: 5,              // Maximum concurrent workers
    TIMEOUT: 30000,              // Page load timeout (ms)
    // ... other settings
};
```

## Output Example

```
╔════════════════════════════════════════════════════════════╗
║      Hepsiburada Signup Automation - Multi-Worker         ║
╚════════════════════════════════════════════════════════════╝

📱 Loaded 6 phone numbers from numbers.txt

📊 Configuration:
   • Total phone numbers: 6
   • Numbers per worker: 3
   • Total workers: 2
   • Max concurrent workers: 5

⏳ Starting workers...

🚀 Worker 1 starting with 3 numbers
📞 Worker 1 - Processing number 1/3: 5551234567
   ➜ Navigating to signup page...
   ➜ Waiting for username field...
   ➜ Entering phone number: 5551234567
   ➜ Waiting for submit button...
   ➜ Clicking submit button...
   ✅ Successfully processed 5551234567
...
```

## Notes

- The script runs in non-headless mode (visible browser windows)
- Each worker processes exactly 3 numbers before closing
- Random delays are added between actions to appear more human-like
- Browsers are configured with stealth options to avoid detection

## Troubleshooting

### Browser doesn't open
- Run `npm run install-browsers` to install Chromium

### Selectors not found
- The website may have changed its HTML structure
- Check the current selectors in browser DevTools
- Update `USERNAME_SELECTOR` and `SUBMIT_BUTTON_SELECTOR` in the script

### Numbers not loaded
- Ensure `numbers.txt` exists in the same directory
- Check that each number is on a new line
- Remove any empty lines or spaces

## Requirements

- Node.js 14 or higher
- npm or yarn
- Internet connection

## License

ISC
