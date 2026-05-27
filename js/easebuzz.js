/* ==========================================================================
   EaseBuzz Payment Gateway Client-Side Integration
   ========================================================================== */

/**
 * SECURITY NOTE:
 * EaseBuzz requires a SHA-512 hash to prevent tampering with transaction details.
 * Hash formula: sha512(key|txnid|amount|productinfo|firstname|email|||||||||||salt)
 * 
 * CRITICAL WARNING FOR PRODUCTION:
 * Generating this hash on the client side requires exposing your merchant `salt` in JavaScript.
 * This is a major security vulnerability as users can inspect the code, steal the salt,
 * and forge payments. 
 * 
 * For production, you MUST generate this hash on your secure backend (Node.js, Express, PHP, etc.)
 * and fetch the hash via an API endpoint, then submit the form.
 */

// Configuration Variables (Mock values for testing/demonstration)
const EASEBUZZ_KEY = "2P17E5F7NJ"; // Standard test key or your merchant key
const EASEBUZZ_SALT = "DAH88Y353Q"; // Standard test salt or your merchant salt
const EASEBUZZ_PAY_URL = "https://pay.easebuzz.in"; // Production Gateway (Use https://testpay.easebuzz.in for testing)

/**
 * Helper to compute SHA-512 hash using the browser's native Web Cryptography API
 * @param {string} message 
 * @returns {Promise<string>} Hex representation of hash
 */
async function generateSHA512Hash(message) {
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-512', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}

/**
 * Initiates the payment process by generating the hash and redirecting via form POST
 * @param {Object} paymentDetails 
 */
async function initiateEasebuzzPayment(paymentDetails) {
    console.log("Initiating payment process...", paymentDetails);
    
    // Generate a unique transaction ID
    const txnid = "AGHAZ_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
    
    // Format amount to 2 decimal places (Easebuzz requirement)
    const amount = parseFloat(paymentDetails.amount).toFixed(2);
    const productinfo = "Aghaz NGO Environment Donation";
    const firstname = paymentDetails.name.split(' ')[0] || paymentDetails.name;
    const email = paymentDetails.email;
    const phone = paymentDetails.phone;
    
    // Define redirect URLs
    const surl = window.location.origin + window.location.pathname + "?payment=success";
    const furl = window.location.origin + window.location.pathname + "?payment=fail";

    // Hash formula: key|txnid|amount|productinfo|firstname|email|||||||||||salt
    const hashString = `${EASEBUZZ_KEY}|${txnid}|${amount}|${productinfo}|${firstname}|${email}|||||||||||${EASEBUZZ_SALT}`;
    
    console.log("Preparing hash string (DO NOT expose salt in prod):", hashString.replace(EASEBUZZ_SALT, '***SALT***'));
    
    try {
        const hash = await generateSHA512Hash(hashString);
        console.log("Generated SHA-512 Hash:", hash);
        
        // Check if we are running in a local environment with mock credentials
        // If the credentials are mock, we simulate the payment gateway success screen rather than breaking on pay.easebuzz.in
        if (EASEBUZZ_KEY === "2P17E5F7NJ" || EASEBUZZ_SALT === "DAH88Y353Q") {
            showPaymentSimulator({
                key: EASEBUZZ_KEY,
                txnid: txnid,
                amount: amount,
                firstname: firstname,
                email: email,
                phone: phone,
                productinfo: productinfo,
                hash: hash,
                surl: surl,
                furl: furl
            });
            return;
        }

        // Production Flow: Redirect user to Easebuzz pay endpoint by submitting a dynamically generated form
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = EASEBUZZ_PAY_URL;
        form.style.display = 'none';

        const params = {
            key: EASEBUZZ_KEY,
            txnid: txnid,
            amount: amount,
            firstname: firstname,
            email: email,
            phone: phone,
            productinfo: productinfo,
            surl: surl,
            furl: furl,
            phone: phone,
            hash: hash
        };

        for (const [key, value] of Object.entries(params)) {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = key;
            input.value = value;
            form.appendChild(input);
        }

        document.body.appendChild(form);
        form.submit();
        
    } catch (error) {
        console.error("Error creating hash or submitting form:", error);
        alert("An error occurred during payment setup. Please contact hello@aghazngo.org");
    }
}

/**
 * Renders a premium checkout overlay modal to simulate Easebuzz sandbox when using test keys
 * @param {Object} data Form parameters
 */
function showPaymentSimulator(data) {
    // Create checkout modal structure
    const modal = document.createElement('div');
    modal.id = 'easebuzz-simulator-modal';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100%';
    modal.style.height = '100%';
    modal.style.backgroundColor = 'rgba(4, 9, 7, 0.95)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '9999';
    modal.style.backdropFilter = 'blur(12px)';
    modal.style.fontFamily = 'var(--font-body)';
    
    const contentHtml = `
        <div class="glass-panel" style="padding: 40px; max-width: 480px; width: 90%; border: 1px solid rgba(245, 166, 35, 0.3); box-shadow: 0 0 30px rgba(245, 166, 35, 0.2); animation: slideDown 0.4s ease-out;">
            <div style="text-align: center; margin-bottom: 24px;">
                <div style="display: inline-block; background: rgba(245, 166, 35, 0.1); border-radius: 50%; padding: 12px 18px; margin-bottom: 12px;">
                    <i class="fa-solid fa-building-columns" style="font-size: 32px; color: var(--color-accent);"></i>
                </div>
                <h2 style="font-family: var(--font-heading); color: #fff; margin-bottom: 4px;">EaseBuzz Checkout</h2>
                <span style="font-size: 12px; color: #ff7675; background: rgba(255, 118, 117, 0.1); padding: 2px 8px; border-radius: 4px; font-weight: bold; border: 1px solid rgba(255, 118, 117, 0.2);">TEST ENVIRONMENT</span>
            </div>
            
            <div style="background: rgba(8, 15, 12, 0.6); padding: 20px; border-radius: 12px; margin-bottom: 24px; border: 1px solid var(--border-color); font-size: 14px; line-height: 1.8;">
                <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed rgba(26, 107, 82, 0.2); padding-bottom: 8px; margin-bottom: 8px;">
                    <span style="color: var(--text-secondary);">NGO Merchant</span>
                    <strong style="color: #fff;">Aghaz NGO</strong>
                </div>
                <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed rgba(26, 107, 82, 0.2); padding-bottom: 8px; margin-bottom: 8px;">
                    <span style="color: var(--text-secondary);">Donor Name</span>
                    <strong style="color: #fff;">${data.firstname}</strong>
                </div>
                <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed rgba(26, 107, 82, 0.2); padding-bottom: 8px; margin-bottom: 8px;">
                    <span style="color: var(--text-secondary);">Transaction ID</span>
                    <span style="color: var(--color-teal); font-family: monospace; font-size: 12px;">${data.txnid}</span>
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 16px; font-weight: bold; padding-top: 8px;">
                    <span style="color: var(--text-secondary);">Total Amount</span>
                    <span style="color: var(--color-accent);">₹${data.amount}</span>
                </div>
            </div>
            
            <div style="font-size: 11px; color: var(--text-secondary); margin-bottom: 24px; line-height: 1.5; background: rgba(0, 184, 148, 0.05); padding: 12px; border-radius: 8px; border: 1px solid rgba(0, 184, 148, 0.1);">
                <i class="fa-solid fa-code" style="color: var(--color-teal); margin-right: 4px;"></i>
                <strong>Client-Side Hash Check:</strong><br>
                <span style="font-family: monospace; word-break: break-all; display: block; margin-top: 4px; color: var(--color-teal);">${data.hash}</span>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                <button id="sim-fail-btn" style="background: rgba(255, 118, 117, 0.1); color: #ff7675; border: 1px solid rgba(255, 118, 117, 0.3); border-radius: 50px; padding: 12px; font-weight: bold; cursor: pointer; transition: all 0.2s;">
                    <i class="fa-solid fa-xmark"></i> Fail Payment
                </button>
                <button id="sim-success-btn" style="background: var(--color-teal); color: var(--text-dark); border: none; border-radius: 50px; padding: 12px; font-weight: bold; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 15px rgba(0, 184, 148, 0.3);">
                    <i class="fa-solid fa-check"></i> Authorize
                </button>
            </div>
        </div>
    `;
    
    modal.innerHTML = contentHtml;
    document.body.appendChild(modal);
    
    // Add Event Listeners
    document.getElementById('sim-success-btn').addEventListener('click', () => {
        document.body.removeChild(modal);
        // Simulate Success Redirect
        window.location.href = data.surl + `&txnid=${data.txnid}&amount=${data.amount}`;
    });
    
    document.getElementById('sim-fail-btn').addEventListener('click', () => {
        document.body.removeChild(modal);
        // Simulate Failure Redirect
        window.location.href = data.furl + `&txnid=${data.txnid}`;
    });
}

// Check URL search parameters on load to trigger thank you notices
(function checkPaymentStatus() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('payment')) {
        const status = urlParams.get('payment');
        const txnid = urlParams.get('txnid');
        const amount = urlParams.get('amount');
        
        // Remove search params from URL bar to clean up
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
        
        setTimeout(() => {
            if (status === 'success') {
                showThankYouNotice(txnid, amount);
            } else if (status === 'fail') {
                showFailureNotice(txnid);
            }
        }, 800);
    }
})();

function showThankYouNotice(txnid, amount) {
    const notice = document.createElement('div');
    notice.style.position = 'fixed';
    notice.style.bottom = '24px';
    notice.style.right = '24px';
    notice.style.zIndex = '9999';
    notice.style.animation = 'slideDown 0.5s cubic-bezier(0.18, 0.89, 0.32, 1.28) reverse';
    
    notice.innerHTML = `
        <div class="glass-panel" style="padding: 24px; max-width: 400px; border: 1px solid var(--color-teal); box-shadow: var(--glow-shadow); background: rgba(8, 15, 12, 0.95);">
            <div style="display: flex; gap: 16px; align-items: flex-start;">
                <div style="background: rgba(0, 184, 148, 0.1); border-radius: 50%; padding: 8px 10px; color: var(--color-teal); font-size: 20px;">
                    <i class="fa-solid fa-circle-check"></i>
                </div>
                <div>
                    <h4 style="font-family: var(--font-heading); font-size: 18px; margin-bottom: 6px; color: #fff;">Donation Successful!</h4>
                    <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 12px; line-height: 1.4;">
                        Thank you for contributing <strong>₹${amount}</strong> to Aghaz NGO. You are empowering Bangalore's teens to reclaim their city!
                    </p>
                    <span style="font-size: 11px; color: var(--text-secondary); display: block; font-family: monospace;">Receipt ID: ${txnid}</span>
                </div>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" style="position: absolute; top: 12px; right: 12px; background: none; border: none; color: var(--text-secondary); cursor: pointer; font-size: 14px;">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(notice);
}

function showFailureNotice(txnid) {
    const notice = document.createElement('div');
    notice.style.position = 'fixed';
    notice.style.bottom = '24px';
    notice.style.right = '24px';
    notice.style.zIndex = '9999';
    
    notice.innerHTML = `
        <div class="glass-panel" style="padding: 24px; max-width: 400px; border: 1px solid #ff7675; box-shadow: 0 0 20px rgba(255, 118, 117, 0.2); background: rgba(8, 15, 12, 0.95);">
            <div style="display: flex; gap: 16px; align-items: flex-start;">
                <div style="background: rgba(255, 118, 117, 0.1); border-radius: 50%; padding: 8px 10px; color: #ff7675; font-size: 20px;">
                    <i class="fa-solid fa-circle-xmark"></i>
                </div>
                <div>
                    <h4 style="font-family: var(--font-heading); font-size: 18px; margin-bottom: 6px; color: #fff;">Transaction Failed</h4>
                    <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 12px; line-height: 1.4;">
                        The payment process was cancelled or failed to verify. If your money was deducted, it will be refunded.
                    </p>
                    <span style="font-size: 11px; color: var(--text-secondary); display: block; font-family: monospace;">Txn Ref: ${txnid}</span>
                </div>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" style="position: absolute; top: 12px; right: 12px; background: none; border: none; color: var(--text-secondary); cursor: pointer; font-size: 14px;">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(notice);
}

// Make globally accessible
window.initiateEasebuzzPayment = initiateEasebuzzPayment;
