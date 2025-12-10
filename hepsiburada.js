const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG = {
    url: 'https://giris.hepsiburada.com/?ReturnUrl=https%3A%2F%2Foauth.hepsiburada.com%2Fconnect%2Fauthorize%2Fcallback%3Fclient_id%3DSPA%26redirect_uri%3Dhttps%253A%252F%252Fwww.hepsiburada.com%252Fuyelik%252Fcallback%26response_type%3Dcode%26scope%3Dopenid%2520profile%26state%3D4aa0e099a09a46fea99464647adcc880%26code_challenge%3DLKWyoKssZapoiPs8nkVhi9Xe60yn1kMUWXH2arc8xLo%26code_challenge_method%3DS256%26response_mode%3Dquery%26ActivePage%3DSIGN_UP%26oidcReturnUrl%3Dhttps%253A%252F%252Fwww.hepsiburada.com%252F',
    inputSelector: '#txtUserName',
    buttonSelector: '#btnSignUpSubmit',
    numbersPerWorker: 3,
    maxWorkers: 5, // Adjust based on your needs
    delayBetweenSubmissions: 2000, // 2 seconds delay between submissions
    delayBetweenWorkers: 1000 // 1 second delay between worker starts
};

// Read numbers from file
function readNumbers(filename = 'numbers.txt') {
    try {
        const content = fs.readFileSync(filename, 'utf-8');
        return content
            .split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0);
    } catch (error) {
        console.error(`❌ Error reading ${filename}:`, error.message);
        return [];
    }
}

// Split array into chunks for workers
function chunkArray(array, chunkSize) {
    const chunks = [];
    for (let i = 0; i < array.length; i += chunkSize) {
        chunks.push(array.slice(i, i + chunkSize));
    }
    return chunks;
}

// Delay helper
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Worker function to process a batch of numbers
async function worker(workerID, numbers) {
    console.log(`\n🚀 Worker ${workerID} started with ${numbers.length} numbers`);

    let browser = null;
    let context = null;

    try {
        // Launch browser with stealth settings
        browser = await chromium.launch({
            headless: false, // Set to true for headless mode
            args: [
                '--disable-blink-features=AutomationControlled',
                '--disable-dev-shm-usage',
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-web-security',
                '--disable-features=IsolateOrigins,site-per-process',
                '--disable-site-isolation-trials'
            ]
        });

        // Create context with realistic settings
        context = await browser.newContext({
            viewport: { width: 1920, height: 1080 },
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            locale: 'tr-TR',
            timezoneId: 'Europe/Istanbul',
            permissions: ['geolocation'],
            geolocation: { latitude: 41.0082, longitude: 28.9784 }, // Istanbul coordinates
        });

        // Add stealth scripts to bypass detection
        await context.addInitScript(() => {
            // Overwrite the `navigator.webdriver` property
            Object.defineProperty(navigator, 'webdriver', {
                get: () => undefined,
            });

            // Overwrite the `plugins` property to fake plugins
            Object.defineProperty(navigator, 'plugins', {
                get: () => [1, 2, 3, 4, 5],
            });

            // Overwrite the `languages` property
            Object.defineProperty(navigator, 'languages', {
                get: () => ['tr-TR', 'tr', 'en-US', 'en'],
            });

            // Mock chrome object
            window.chrome = {
                runtime: {},
            };

            // Mock permissions
            const originalQuery = window.navigator.permissions.query;
            window.navigator.permissions.query = (parameters) => (
                parameters.name === 'notifications' ?
                    Promise.resolve({ state: Notification.permission }) :
                    originalQuery(parameters)
            );
        });

        const page = await context.newPage();

        // Process each number in the batch
        for (let i = 0; i < numbers.length; i++) {
            const phoneNumber = numbers[i];
            console.log(`\n📱 Worker ${workerID} - Processing number ${i + 1}/${numbers.length}: ${phoneNumber}`);

            try {
                // Navigate to the signup page
                console.log(`   ⏳ Loading page...`);
                await page.goto(CONFIG.url, {
                    waitUntil: 'networkidle',
                    timeout: 30000
                });

                // Wait for the input field to be visible
                console.log(`   ⏳ Waiting for input field...`);
                await page.waitForSelector(CONFIG.inputSelector, {
                    state: 'visible',
                    timeout: 10000
                });

                // Clear any existing value and type the phone number with human-like delays
                console.log(`   ⌨️  Entering phone number...`);
                await page.fill(CONFIG.inputSelector, '');
                await page.type(CONFIG.inputSelector, phoneNumber, { delay: 100 });

                // Wait a moment before clicking
                await delay(500);

                // Click the submit button
                console.log(`   🖱️  Clicking submit button...`);
                await page.click(CONFIG.buttonSelector);

                // Wait for navigation or response
                await delay(CONFIG.delayBetweenSubmissions);

                console.log(`   ✅ Successfully submitted: ${phoneNumber}`);

            } catch (error) {
                console.error(`   ❌ Error processing number ${phoneNumber}:`, error.message);
            }

            // Delay between submissions within the same worker
            if (i < numbers.length - 1) {
                console.log(`   ⏸️  Waiting before next submission...`);
                await delay(CONFIG.delayBetweenSubmissions);
            }
        }

        console.log(`\n✅ Worker ${workerID} completed all numbers`);

    } catch (error) {
        console.error(`\n❌ Worker ${workerID} encountered an error:`, error.message);
    } finally {
        // Clean up
        if (context) await context.close();
        if (browser) await browser.close();
        console.log(`🔒 Worker ${workerID} browser closed`);
    }
}

// Main function
async function main() {
    console.log('╔════════════════════════════════════════════════════════╗');
    console.log('║   Hepsiburada Signup Automation with Workers          ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');

    // Read phone numbers
    const numbers = readNumbers('numbers.txt');

    if (numbers.length === 0) {
        console.error('❌ No numbers found in numbers.txt');
        console.log('📝 Please create a numbers.txt file with phone numbers (one per line)');
        process.exit(1);
    }

    console.log(`📊 Total numbers to process: ${numbers.length}`);
    console.log(`👷 Numbers per worker: ${CONFIG.numbersPerWorker}`);

    // Split numbers into chunks for workers
    const chunks = chunkArray(numbers, CONFIG.numbersPerWorker);
    const totalWorkers = Math.min(chunks.length, CONFIG.maxWorkers);

    console.log(`🔧 Creating ${totalWorkers} workers\n`);

    // Process workers in batches to avoid overwhelming the system
    const workerPromises = [];

    for (let i = 0; i < chunks.length; i++) {
        // Limit concurrent workers
        if (workerPromises.length >= CONFIG.maxWorkers) {
            // Wait for at least one worker to complete
            await Promise.race(workerPromises);
        }

        const workerPromise = worker(i + 1, chunks[i]);
        workerPromises.push(workerPromise);

        // Stagger worker starts
        if (i < chunks.length - 1) {
            await delay(CONFIG.delayBetweenWorkers);
        }

        // Remove completed workers from the array
        workerPromise.then(() => {
            const index = workerPromises.indexOf(workerPromise);
            if (index > -1) {
                workerPromises.splice(index, 1);
            }
        });
    }

    // Wait for all workers to complete
    await Promise.all(workerPromises);

    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║   ✅ All workers completed!                            ║');
    console.log('╚════════════════════════════════════════════════════════╝');
}

// Run the script
if (require.main === module) {
    main().catch(error => {
        console.error('Fatal error:', error);
        process.exit(1);
    });
}

module.exports = { worker, readNumbers, chunkArray };
