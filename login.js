// =============================================
//  EmailJS Configuration
//  Sends form submissions directly to your email
// =============================================

// =============================================
//  EmailJS Credentials
// =============================================
const EMAILJS_SERVICE_ID  = 'service_nmcu9bw';
const EMAILJS_TEMPLATE_ID = 'template_8p30seq';
const EMAILJS_PUBLIC_KEY  = 'QJJLXeqFxtVhfsTcL';

// =============================================
//  Helper: Email format validation
// =============================================
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// =============================================
//  Helper: Show feedback message below form
// =============================================
function showFeedback(message, type) {
    const feedback = document.getElementById('formFeedback');
    if (!feedback) return;
    feedback.textContent = message;
    feedback.style.color =
        type === 'success' ? '#22c55e' :
        type === 'error'   ? '#ef4444' : '';
}

// =============================================
//  Initialize EmailJS & Wire Contact Form
// =============================================
document.addEventListener('DOMContentLoaded', () => {

    // Initialize EmailJS with your public key
    emailjs.init(EMAILJS_PUBLIC_KEY);
    console.log('✅ EmailJS initialized.');

    const form      = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const msgField  = document.getElementById('message');
    const charCount = document.getElementById('charCount');

    if (!form) {
        console.error('❌ contactForm not found in DOM!');
        return;
    }

    console.log('✅ Form found. EmailJS listener ready.');

    // --- Live character count ---
    if (msgField && charCount) {
        msgField.addEventListener('input', () => {
            const len = msgField.value.length;
            charCount.textContent = `${len} / 1000`;
            charCount.style.color = len > 900 ? '#ef4444' : '';
            if (len > 1000) {
                msgField.value = msgField.value.slice(0, 1000);
            }
        });
    }

    // --- Submission lock to prevent duplicates ---
    let isSubmitting = false;

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        console.log('📬 Form submit triggered!');

        if (isSubmitting) {
            console.warn('⚠️ Already submitting, skipping.');
            return;
        }

        // --- Read all form fields ---
        const name    = document.getElementById('name')?.value.trim();
        const email   = document.getElementById('contactEmail')?.value.trim();
        const subject = document.getElementById('subject')?.value.trim();
        const budget  = document.getElementById('budget')?.value;
        const message = document.getElementById('message')?.value.trim();

        console.log('📋 Fields read:', { name, email, subject, message });

        // --- Validation ---
        if (!name || !email || !subject || !message) {
            console.warn('⚠️ Validation failed — missing fields.');
            showFeedback('⚠️ Please fill in all required fields.', 'error');
            return;
        }

        if (!isValidEmail(email)) {
            console.warn('⚠️ Invalid email format:', email);
            showFeedback('⚠️ Please enter a valid email address.', 'error');
            return;
        }

        if (message.length > 1000) {
            console.warn('⚠️ Message too long:', message.length);
            showFeedback('⚠️ Message must be under 1000 characters.', 'error');
            return;
        }

        // --- Lock & show loading ---
        isSubmitting = true;
        submitBtn.disabled = true;
        submitBtn.querySelector('.btn-text').textContent = 'Sending...';
        showFeedback('', '');

        console.log('🚀 Sending via EmailJS...');

        // --- EmailJS template parameters ---
        const templateParams = {
            from_name : name,
            email     : email,
            subject   : subject,
            budget    : budget || 'Not specified',
            message   : message,
        };

        try {
            const response = await emailjs.send(
                EMAILJS_SERVICE_ID,
                EMAILJS_TEMPLATE_ID,
                templateParams
            );

            console.log('✅ Email sent successfully!', response.status, response.text);

            // --- Success ---
            showFeedback('✅ Message sent! I\'ll get back to you soon.', 'success');
            form.reset();
            if (charCount) charCount.textContent = '0 / 1000';

        } catch (error) {
            console.error('❌ EmailJS error:', error);
            showFeedback('❌ Something went wrong. Please email me directly at ehtramkhan47@gmail.com', 'error');

        } finally {
            // --- Unlock ---
            isSubmitting = false;
            submitBtn.disabled = false;
            submitBtn.querySelector('.btn-text').textContent = 'Send Message';
        }
    });
});