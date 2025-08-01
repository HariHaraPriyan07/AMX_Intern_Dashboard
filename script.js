const cancelBtn = document.querySelector('.btn-secondary');
if (cancelBtn) {
    cancelBtn.addEventListener('click', handleCancel);
}

function handleCancel() {
    // Get all input elements
    const inputs = document.querySelectorAll('input');

    // Clear each input's value
    inputs.forEach(input => {
        input.value = '';

        // Also reset any visual error states
        input.classList.remove('error');
        input.style.borderColor = '';
        input.style.boxShadow = '';
    });

    // Remove any error messages
    const errorMessage = document.querySelector('.error-message');
    if (errorMessage) {
        errorMessage.remove();
    }

    // Reset the OTP button if it's in "sent" state
    const sendOtpBtn = document.getElementById('send-otp');
    if (sendOtpBtn) {
        sendOtpBtn.textContent = 'Send OTP';
        sendOtpBtn.disabled = false;
        sendOtpBtn.style.background = '';
        sendOtpBtn.style.color = '';
        sendOtpBtn.style.borderColor = '';
    }
}

// Ensure all JavaScript code is inside the DOMContentLoaded event listener

document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('themeToggle');
    const html = document.documentElement;

    function setTheme(theme) {
        html.setAttribute('data-theme', theme);
        themeToggle.textContent = theme === 'dark' ? '🌙' : '☀️';
        localStorage.setItem('theme', theme);
    }

    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = html.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    });

    const form = document.getElementById('loginForm');
    const authTabs = document.querySelectorAll('.auth-tab');
    const partnerFields = document.getElementById('partnerFields');
    const partnerOtpFields = document.getElementById('partnerOtpFields');
    const sendOtpBtn = document.getElementById('send-otp');
    const inputs = document.querySelectorAll('.form-control');

    function validateInputs() {
        const ecNumber = document.getElementById('ec-number').value;
        const civilId = document.getElementById('smart-card').value;
        const ecNumberValid = /^[0-9]{6}$/.test(ecNumber);
        const civilIdValid = /^[0-9]{12}$/.test(civilId);

        return {
            valid: ecNumberValid && civilIdValid,
            message: !ecNumberValid ? 'Please enter a valid 6-digit EC Number' :
                !civilIdValid ? 'Please enter a valid 12-digit Civil ID' :
                    ''
        };
    }

    function showError(message) {
        const existingError = document.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }

        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.color = 'var(--error)';
        errorDiv.style.fontSize = '0.875rem';
        errorDiv.style.marginTop = '0.5rem';
        errorDiv.style.padding = '0.5rem';
        errorDiv.style.borderRadius = 'var(--radius-sm)';
        errorDiv.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
        errorDiv.style.animation = 'fadeIn 0.3s ease-in-out';
        errorDiv.textContent = message;

        const otpSection = document.querySelector('.otp-section');
        otpSection.insertAdjacentElement('afterend', errorDiv);

        setTimeout(() => {
            errorDiv.style.animation = 'fadeOut 0.3s ease-in-out';
            setTimeout(() => errorDiv.remove(), 300);
        }, 3000);
    }
    /*Tab Change Logic for clearning*/
    authTabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
            // Clear all form fields first
            document.getElementById('loginForm').reset();

            // Reset visual states
            document.querySelectorAll('.form-control').forEach(input => {
                input.style.borderColor = '';
                input.style.boxShadow = '';
                input.classList.remove('error');
            });

            // Reset OTP button state
            const sendOtpBtn = document.getElementById('send-otp');
            if (sendOtpBtn) {
                sendOtpBtn.textContent = 'Send OTP';
                sendOtpBtn.disabled = false;
                sendOtpBtn.style.background = '';
                sendOtpBtn.style.color = '';
                sendOtpBtn.style.borderColor = '';
            }

            // Remove any error messages
            const errorMessage = document.querySelector('.error-message');
            if (errorMessage) {
                errorMessage.remove();
            }

            // Update tab states
            authTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Get form fields
            const civilIdField = document.getElementById('smart-card');
            const securityCodeField = document.getElementById('security-code');
            const partnerCivilIdField = document.getElementById('partner-civil-id');
            const partnerSecurityCodeField = document.getElementById('partner-security-code');

            if (index === 0) { // Smart Card tab
                // Make fields read-only
                civilIdField.readOnly = true;
                securityCodeField.readOnly = true;

                // Style read-only fields
                civilIdField.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                civilIdField.style.cursor = 'not-allowed';
                securityCodeField.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                securityCodeField.style.cursor = 'not-allowed';

                // Hide partner fields
                partnerFields.style.display = 'none';
                partnerOtpFields.style.display = 'none';

                // Reset partner fields
                if (partnerCivilIdField) partnerCivilIdField.value = '';
                if (partnerSecurityCodeField) partnerSecurityCodeField.value = '';
            } else { // Smart Card Not Available tab
                // Make fields editable
                civilIdField.readOnly = false;

                // Reset styling
                civilIdField.style.backgroundColor = '';
                civilIdField.style.cursor = '';
                civilIdField.placeholder = '';
                securityCodeField.style.backgroundColor = '';
                securityCodeField.style.cursor = '';
                securityCodeField.placeholder = '';

                // Show partner fields
                partnerFields.style.display = 'block';
                partnerOtpFields.style.display = 'block';
            }
        });
    });

    const smartCardInputs = document.querySelectorAll('input[pattern]');
    smartCardInputs.forEach(input => {
        input.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 12) value = value.slice(0, 12);
            e.target.value = value;

            if (value.length === 12) {
                e.target.style.borderColor = 'var(--success)';
                e.target.style.boxShadow = '0 0 0 3px rgba(16, 185, 129, 0.2)';
            } else {
                e.target.style.borderColor = '';
                e.target.style.boxShadow = '';
            }
        });
    });

    if (sendOtpBtn) {
        sendOtpBtn.addEventListener('click', () => {
            const validation = validateInputs();

            if (!validation.valid) {
                showError(validation.message);
                return;
            }

            sendOtpBtn.textContent = 'Sending...';
            sendOtpBtn.disabled = true;
            sendOtpBtn.style.animation = 'popIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';

            /*Start here for OTP working*/

            setTimeout(() => {
                sendOtpBtn.textContent = 'OTP Sent';
                sendOtpBtn.style.background = 'var(--success)';
                sendOtpBtn.style.color = 'white';
                sendOtpBtn.style.borderColor = 'var(--success)';
                sendOtpBtn.style.animation = 'popIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';

                const otpInput = document.getElementById('otp');
                if (otpInput) {
                    otpInput.focus();
                }

                setTimeout(() => {
                    sendOtpBtn.textContent = 'Send OTP';
                    sendOtpBtn.disabled = false;
                    sendOtpBtn.style.background = '';
                    sendOtpBtn.style.color = '';
                    sendOtpBtn.style.borderColor = '';
                }, 3000);
            }, 1500);
        });
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            let isValid = true;
            const requiredInputs = form.querySelectorAll('input[required]');

            requiredInputs.forEach(input => {
                if (!input.value.trim()) {
                    isValid = false;
                    input.classList.add('error');
                    input.style.animation = 'shake 0.3s cubic-bezier(0.36, 0.07, 0.19, 0.97)';
                    setTimeout(() => input.style.animation = '', 300);
                } else {
                    input.classList.remove('error');
                }
            });

            if (isValid) {
                const submitBtn = form.querySelector('button[type="submit"]');
                if (submitBtn) {
                    submitBtn.innerHTML = '<span class="loading"></span>Processing...';
                    submitBtn.disabled = true;

                    /*Edit here for login Success and failure*/

                    setTimeout(() => {
                        alert('Login successful!');
                        submitBtn.innerHTML = 'Submit';
                        submitBtn.disabled = false;
                        form.reset();
                    }, 2000);
                }
            }
        });
    }

    inputs.forEach(input => {
        const label = input.previousElementSibling;

        input.addEventListener('focus', () => {
            label.style.color = 'var(--primary)';
            input.style.borderColor = 'var(--primary)';
            input.style.boxShadow = '0 0 0 3px rgba(5, 150, 105, 0.2)';
        });

        input.addEventListener('blur', () => {
            label.style.color = '';
            if (!input.value) {
                input.style.borderColor = '';
                input.style.boxShadow = '';
            }
        });
    });

    const steps = document.querySelectorAll('.step');
    steps.forEach(step => {
        step.addEventListener('mouseenter', () => {
            step.style.transform = 'translateX(4px)';
            step.querySelector('.step-icon').style.transform = 'scale(1.1)';
        });

        step.addEventListener('mouseleave', () => {
            step.style.transform = '';
            step.querySelector('.step-icon').style.transform = '';
        });
    });

    /*QR Animations*/

    const qrContainer = document.querySelector('.qr-container');
    if (qrContainer) {
        qrContainer.addEventListener('mouseenter', () => {
            qrContainer.style.transform = 'scale(1.1)';
        });

        qrContainer.addEventListener('mouseleave', () => {
            qrContainer.style.transform = '';
        });
    }
});
