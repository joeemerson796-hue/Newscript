const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG = {
    NUMBERS_PER_WORKER: 3,
    MAX_WORKERS: 5,
    TIMEOUT: 30000,
    SIGNUP_URL: 'https://giris.hepsiburada.com/?ReturnUrl=https%3A%2F%2Foauth.hepsiburada.com%2Fconnect%2Fauthorize%2Fcallback%3Fclient_id%3DSPA%26redirect_uri%3Dhttps%253A%252F%252Fwww.hepsiburada.com%252Fuyelik%252Fcallback%26response_type%3Dcode%26scope%3Dopenid%2520profile%26state%3D4aa0e099a09a46fea99464647adcc880%26code_challenge%3DLKWyoKssZapoiPs8nkVhi9Xe60yn1kMUWXH2arc8xLo%26code_challenge_method%3DS256%26response_mode%3Dquery%26ActivePage%3DSIGN_UP%26oidcReturnUrl%3Dhttps%253A%252F%252Fwww.hepsiburada.com%252F',
    USERNAME_SELECTOR: 'input#txtUserName',
    SUBMIT_BUTTON_SELECTOR: 'button#btnSignUpSubmit'
};

// Read phone numbers from file
function readPhoneNumbers() {
    try {
        const numbersFile = path.join(__dirname, 'numbers.txt');
        const content = fs.readFileSync(numbersFile, 'utf-8');
        const numbers = content.split('\n')
            .map(num => num.trim())
            .filter(num => num.length > 0);

        console.log(`📱 Loaded ${numbers.length} phone numbers from numbers.txt`);
        return numbers;
    } catch (error) {
        console.error('❌ Error reading numbers.txt:', error.message);
        return [];
    }
}

// Split numbers into chunks for workers
function chunkArray(array, chunkSize) {
    const chunks = [];
    for (let i = 0; i < array.length; i += chunkSize) {
        chunks.push(array.slice(i, i + chunkSize));
    }
    return chunks;
}

// Random delay helper
function randomDelay(min = 2000, max = 5000) {
    return new Promise(resolve => setTimeout(resolve, Math.random() * (max - min) + min));
}

// Worker function - processes a batch of phone numbers
async function worker(workerId, phoneNumbers) {
    console.log(`\n🚀 Worker ${workerId} starting with ${phoneNumbers.length} numbers`);

    let browser = null;
    let context = null;

    try {
        // Launch browser with stealth options
        browser = await chromium.launch({
            headless: false,
            args: [
                '--disable-blink-features=AutomationControlled',
                '--disable-dev-shm-usage',
                '--disable-setuid-sandbox',
                '--no-sandbox',
                '--disable-web-security',
                '--disable-features=IsolateOrigins,site-per-process',
                '--disable-infobars',
                '--window-size=1920,1080',
                '--start-maximized'
            ]
        });

        // Create context with realistic browser settings
        context = await browser.newContext({
            viewport: { width: 1920, height: 1080 },
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            locale: 'tr-TR',
            timezoneId: 'Europe/Istanbul',
            permissions: [],
            extraHTTPHeaders: {
                'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7'
            }
        });

        // Add stealth scripts to hide automation
        await context.addInitScript(() => {
            // Override navigator.webdriver
            Object.defineProperty(navigator, 'webdriver', {
                get: () => undefined
            });

            // Override plugins
            Object.defineProperty(navigator, 'plugins', {
                get: () => [1, 2, 3, 4, 5]
            });

            // Override languages
            Object.defineProperty(navigator, 'languages', {
                get: () => ['tr-TR', 'tr', 'en-US', 'en']
            });

            // Chrome runtime
            window.chrome = {
                runtime: {}
            };

            // Override permissions
            const originalQuery = window.navigator.permissions.query;
            window.navigator.permissions.query = (parameters) => (
                parameters.name === 'notifications' ?
                    Promise.resolve({ state: Notification.permission }) :
                    originalQuery(parameters)
            );
        });

        // Process each phone number
        for (let i = 0; i < phoneNumbers.length; i++) {
            const phoneNumber = phoneNumbers[i];
            console.log(`\n📞 Worker ${workerId} - Processing number ${i + 1}/${phoneNumbers.length}: ${phoneNumber}`);

            try {
                // Create new page for each submission
                const page = await context.newPage();

                // Navigate to signup page
                console.log(`   ➜ Navigating to signup page...`);
                await page.goto(CONFIG.SIGNUP_URL, {
                    waitUntil: 'domcontentloaded',
                    timeout: CONFIG.TIMEOUT
                });

                // Wait for page to load
                await randomDelay(2000, 4000);

                // Wait for username field to be visible
                console.log(`   ➜ Waiting for username field...`);
                await page.waitForSelector(CONFIG.USERNAME_SELECTOR, {
                    state: 'visible',
                    timeout: CONFIG.TIMEOUT
                });

                // Enter phone number
                console.log(`   ➜ Entering phone number: ${phoneNumber}`);
                await page.fill(CONFIG.USERNAME_SELECTOR, phoneNumber);
                await randomDelay(500, 1500);

                // Wait for submit button
                console.log(`   ➜ Waiting for submit button...`);
                await page.waitForSelector(CONFIG.SUBMIT_BUTTON_SELECTOR, {
                    state: 'visible',
                    timeout: CONFIG.TIMEOUT
                });

                // Click submit button
                console.log(`   ➜ Clicking submit button...`);
                await page.click(CONFIG.SUBMIT_BUTTON_SELECTOR);

                // Wait for navigation or response
                await randomDelay(3000, 5000);

                console.log(`   ✅ Successfully processed ${phoneNumber}`);

                // Close the page
                await page.close();

                // Delay before next number
                if (i < phoneNumbers.length - 1) {
                    await randomDelay(2000, 4000);
                }

            } catch (error) {
                console.error(`   ❌ Error processing ${phoneNumber}:`, error.message);
            }
        }

        console.log(`\n✅ Worker ${workerId} completed all ${phoneNumbers.length} numbers`);

    } catch (error) {
        console.error(`❌ Worker ${workerId} fatal error:`, error.message);
    } finally {
        // Cleanup
        if (context) await context.close();
        if (browser) await browser.close();
        console.log(`🔒 Worker ${workerId} browser closed`);
    }
}

// Main execution
async function main() {
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║      Hepsiburada Signup Automation - Multi-Worker         ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    // Read phone numbers
    const phoneNumbers = readPhoneNumbers();

    if (phoneNumbers.length === 0) {
        console.error('❌ No phone numbers found in numbers.txt');
        process.exit(1);
    }

    // Split numbers into chunks for workers
    const numberChunks = chunkArray(phoneNumbers, CONFIG.NUMBERS_PER_WORKER);
    const workerCount = Math.min(numberChunks.length, CONFIG.MAX_WORKERS);

    console.log(`\n📊 Configuration:`);
    console.log(`   • Total phone numbers: ${phoneNumbers.length}`);
    console.log(`   • Numbers per worker: ${CONFIG.NUMBERS_PER_WORKER}`);
    console.log(`   • Total workers: ${workerCount}`);
    console.log(`   • Max concurrent workers: ${CONFIG.MAX_WORKERS}\n`);

    console.log('⏳ Starting workers...\n');

    // Launch workers
    const workerPromises = [];
    for (let i = 0; i < workerCount; i++) {
        const chunk = numberChunks[i];
        workerPromises.push(worker(i + 1, chunk));

        // Stagger worker starts
        if (i < workerCount - 1) {
            await randomDelay(3000, 5000);
        }
    }

    // Wait for all workers to complete
    await Promise.all(workerPromises);

    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║                    All Workers Completed                   ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');
}

// Run the script
if (require.main === module) {
    main().catch(error => {
        console.error('❌ Fatal error:', error);
        process.exit(1);
    });
}

module.exports = { worker, readPhoneNumbers, chunkArray };
