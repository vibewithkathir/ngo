/* ==========================================================================
   Aghaz NGO Volunteer Registration Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Navigation for mobile
    initMobileNav();
    
    // Wave Background Canvas
    initWaveBackground();
    
    // Role selection shortcuts
    initRoleSelections();
    
    // Multi-step form wizard
    initFormWizard();
    
    // Skills Tags system
    initSkillsTags();
});

/* ==========================================================================
   1. Mobile Navigation
   ========================================================================== */
function initMobileNav() {
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('open');
            const icon = navToggle.querySelector('i');
            if (navMenu.classList.contains('open')) {
                icon.className = 'fa-solid fa-xmark';
            } else {
                icon.className = 'fa-solid fa-bars-staggered';
            }
        });
    }
}

/* ==========================================================================
   2. Canvas Wave Background
   ========================================================================== */
function initWaveBackground() {
    const canvas = document.getElementById('wave-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let points = [];
    let numPoints = 8;
    let waveSpeed = 0.008;
    
    function resize() {
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
        
        // Regenerate wave control nodes based on width
        points = [];
        for (let i = 0; i <= numPoints; i++) {
            points.push({
                x: (canvas.width / numPoints) * i,
                y: canvas.height * 0.5,
                angle: (Math.PI * 2 / numPoints) * i,
                range: Math.random() * 30 + 20
            });
        }
    }
    
    resize();
    window.addEventListener('resize', resize);
    
    let count = 0;
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        count += waveSpeed;
        
        ctx.beginPath();
        ctx.moveTo(0, canvas.height);
        
        // Draw the organic moving wave
        for (let i = 0; i <= numPoints; i++) {
            const p = points[i];
            const y = canvas.height * 0.6 + Math.sin(p.angle + count) * p.range;
            ctx.lineTo(p.x, y);
        }
        
        ctx.lineTo(canvas.width, canvas.height);
        ctx.closePath();
        
        // Draw forest green translucent wash
        ctx.fillStyle = 'rgba(26, 107, 82, 0.15)';
        ctx.fill();
        
        // Draw a second wave with offset for layering depth
        ctx.beginPath();
        ctx.moveTo(0, canvas.height);
        
        for (let i = 0; i <= numPoints; i++) {
            const p = points[i];
            const y = canvas.height * 0.65 + Math.cos(p.angle + (count * 1.3)) * (p.range * 0.8);
            ctx.lineTo(p.x, y);
        }
        
        ctx.lineTo(canvas.width, canvas.height);
        ctx.closePath();
        ctx.fillStyle = 'rgba(0, 184, 148, 0.08)';
        ctx.fill();
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

/* ==========================================================================
   3. Role Card Selection & Scroll mapping
   ========================================================================== */
function initRoleSelections() {
    const roleApplyBtns = document.querySelectorAll('.role-apply-btn');
    const roleCards = document.querySelectorAll('.role-card');
    
    roleApplyBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const roleId = btn.getAttribute('data-role-id');
            
            // Highlight the selected card and remove active state from others
            roleCards.forEach(card => {
                if (card.getAttribute('data-role') === btn.closest('.role-card').getAttribute('data-role')) {
                    card.classList.add('selected');
                } else {
                    card.classList.remove('selected');
                }
            });
            
            // Check the corresponding checkbox in Step 2 of the form
            const checkboxes = document.querySelectorAll('input[name="roles"]');
            checkboxes.forEach(cb => {
                if (cb.value === roleId) {
                    cb.checked = true;
                    // Trigger container highlight logic
                    cb.closest('.checkbox-card').style.borderColor = 'var(--color-teal)';
                } else {
                    cb.checked = false;
                }
            });
            
            // Smooth scroll to form section
            const targetSection = document.getElementById('apply-form-section');
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

/* ==========================================================================
   4. Multi-Step Form Wizard & Validation
   ========================================================================== */
function initFormWizard() {
    const form = document.getElementById('volunteer-form');
    if (!form) return;
    
    const nextBtns = document.querySelectorAll('.next-step-btn');
    const prevBtns = document.querySelectorAll('.prev-step-btn');
    const stepPanes = document.querySelectorAll('.form-step-pane');
    
    const stepIndicators = [
        document.getElementById('step-indicator-1'),
        document.getElementById('step-indicator-2'),
        document.getElementById('step-indicator-3')
    ];
    
    const stepLines = [
        document.getElementById('step-line-1'),
        document.getElementById('step-line-2')
    ];
    
    const stepTitle = document.getElementById('wizard-text-step');
    const stepSubtitles = [
        "Step 1 of 3: Personal Information",
        "Step 2 of 3: Your Interests & Skills",
        "Step 3 of 3: Your Story & Commitments"
    ];
    
    let currentStep = 1;
    
    // Toggle Student block conditionally
    const studentToggle = document.getElementById('v-student-toggle');
    const studentBlock = document.getElementById('student-details-block');
    const schoolInput = document.getElementById('v-school');
    const gradeInput = document.getElementById('v-grade');
    
    if (studentToggle && studentBlock) {
        studentToggle.addEventListener('change', () => {
            if (studentToggle.checked) {
                studentBlock.style.display = 'block';
                schoolInput.setAttribute('required', 'true');
                gradeInput.setAttribute('required', 'true');
            } else {
                studentBlock.style.display = 'none';
                schoolInput.removeAttribute('required');
                gradeInput.removeAttribute('required');
                schoolInput.value = '';
                gradeInput.value = '';
            }
        });
    }
    
    // Toggle prior experience conditionally
    const experienceToggle = document.getElementById('v-experience-toggle');
    const experienceDetails = document.getElementById('v-experience-details');
    
    if (experienceToggle && experienceDetails) {
        experienceToggle.addEventListener('change', () => {
            if (experienceToggle.checked) {
                experienceDetails.style.display = 'block';
                experienceDetails.setAttribute('required', 'true');
                experienceDetails.focus();
            } else {
                experienceDetails.style.display = 'none';
                experienceDetails.removeAttribute('required');
                experienceDetails.value = '';
            }
        });
    }
    
    // Story live character counter
    const storyTextarea = document.getElementById('v-story');
    const charCount = document.getElementById('char-count');
    
    if (storyTextarea && charCount) {
        storyTextarea.addEventListener('input', () => {
            const length = storyTextarea.value.length;
            charCount.innerText = length;
            
            // Color changing warning
            if (length >= 280) {
                charCount.style.color = '#ff7675';
            } else if (length >= 200) {
                charCount.style.color = 'var(--color-accent)';
            } else {
                charCount.style.color = 'var(--text-secondary)';
            }
        });
    }
    
    // Next Step Actions
    nextBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetStep = parseInt(btn.getAttribute('data-next'));
            
            // Validate the current step fields
            if (validateStep(currentStep)) {
                goToStep(targetStep);
            } else {
                // Shake validation error
                const formBox = document.getElementById('form-container-box');
                formBox.style.animation = 'none';
                void formBox.offsetWidth; // Trigger reflow
                formBox.style.animation = 'shake 0.5s cubic-bezier(.36,.07,.19,.97) both';
            }
        });
    });
    
    // Previous Step Actions
    prevBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetStep = parseInt(btn.getAttribute('data-prev'));
            goToStep(targetStep);
        });
    });
    
    function goToStep(step) {
        // Hide all steps
        stepPanes.forEach(pane => pane.classList.remove('active'));
        
        // Show target step
        const targetPane = document.getElementById(`step-pane-${step}`);
        targetPane.classList.add('active');
        
        // Update Step Indicators
        stepIndicators.forEach((ind, index) => {
            if (index + 1 < step) {
                ind.className = 'step-num completed';
                ind.innerHTML = '<i class="fa-solid fa-check"></i>';
            } else if (index + 1 === step) {
                ind.className = 'step-num active';
                ind.innerHTML = step;
            } else {
                ind.className = 'step-num';
                ind.innerHTML = index + 1;
            }
        });
        
        // Update line indicators
        stepLines.forEach((line, index) => {
            if (index + 1 < step) {
                line.className = 'step-line completed';
            } else {
                line.className = 'step-line';
            }
        });
        
        // Update header subtitle text
        stepTitle.innerText = stepSubtitles[step - 1];
        
        // Scroll form top into view
        const targetSection = document.getElementById('apply-form-section');
        if (targetSection) {
            targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        
        currentStep = step;
    }
    
    function validateStep(step) {
        let valid = true;
        const currentPane = document.getElementById(`step-pane-${step}`);
        
        // Find all required fields inside the active pane
        const requiredFields = currentPane.querySelectorAll('[required]');
        
        requiredFields.forEach(field => {
            // Check validity
            if (!field.value || (field.type === 'checkbox' && !field.checked)) {
                valid = false;
                field.style.borderColor = '#ff7675';
                field.style.boxShadow = '0 0 10px rgba(255, 118, 117, 0.2)';
            } else {
                field.style.borderColor = 'var(--border-color)';
                field.style.boxShadow = 'none';
            }
            
            // Special regex checking for email/phone on Step 1
            if (field.value && field.type === 'email') {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(field.value)) {
                    valid = false;
                    field.style.borderColor = '#ff7675';
                }
            }
            
            if (field.value && field.id === 'v-phone') {
                const phoneRegex = /^[0-9]{10}$/; // 10 digit check
                if (!phoneRegex.test(field.value.replace(/[^0-9]/g, ""))) {
                    valid = false;
                    field.style.borderColor = '#ff7675';
                }
            }
        });
        
        // Step 2 roles validation (must select at least one role)
        if (step === 2) {
            const roleCheckboxes = currentPane.querySelectorAll('input[name="roles"]');
            let anyRoleChecked = false;
            roleCheckboxes.forEach(cb => {
                if (cb.checked) anyRoleChecked = true;
            });
            
            if (!anyRoleChecked) {
                valid = false;
                alert("Please select at least one role of interest.");
                // Highlight checkboxes border
                currentPane.querySelectorAll('.checkbox-card').forEach(card => {
                    card.style.borderColor = '#ff7675';
                });
            } else {
                currentPane.querySelectorAll('.checkbox-card').forEach(card => {
                    if (!card.querySelector('input').checked) {
                        card.style.borderColor = 'var(--border-color)';
                    }
                });
            }
        }
        
        return valid;
    }
    
    // Real-time error removal
    form.querySelectorAll('input, select, textarea').forEach(field => {
        field.addEventListener('input', () => {
            field.style.borderColor = '';
            field.style.boxShadow = '';
        });
        field.addEventListener('change', () => {
            field.style.borderColor = '';
            field.style.boxShadow = '';
        });
    });

    // Form Submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (!validateStep(3)) {
            // Shake card
            const formBox = document.getElementById('form-container-box');
            formBox.style.animation = 'none';
            void formBox.offsetWidth;
            formBox.style.animation = 'shake 0.5s cubic-bezier(.36,.07,.19,.97) both';
            return;
        }
        
        // Extract Form Data
        const name = document.getElementById('v-name').value.trim();
        const age = document.getElementById('v-age').value;
        const email = document.getElementById('v-email').value.trim();
        const phone = document.getElementById('v-phone').value.trim();
        const locality = document.getElementById('v-locality').value.trim();
        
        const rolesChecked = [];
        document.querySelectorAll('input[name="roles"]:checked').forEach(cb => rolesChecked.push(cb.value));
        
        const isStudent = studentToggle.checked;
        const schoolName = document.getElementById('v-school').value.trim();
        const classYear = document.getElementById('v-grade').value.trim();
        
        const languages = [];
        document.querySelectorAll('input[name="languages"]:checked').forEach(cb => languages.push(cb.value));
        
        const availability = [];
        document.querySelectorAll('input[name="availability"]:checked').forEach(cb => availability.push(cb.value));
        
        const story = storyTextarea.value.trim();
        const hasExperience = experienceToggle.checked;
        const experienceDetailsText = experienceDetails.value.trim();
        const skills = document.getElementById('v-skills-hidden').value;
        const emergencyName = document.getElementById('v-emergency-name').value.trim();
        const emergencyPhone = document.getElementById('v-emergency-phone').value.trim();
        
        const formData = {
            name, age, email, phone, locality,
            roles: rolesChecked,
            isStudent, schoolName, classYear,
            languages, availability,
            story, hasExperience, experienceDetails: experienceDetailsText,
            skills, emergencyName, emergencyPhone
        };
        
        // Log final submission data for API
        console.log("Submitting volunteer data to webhook...", formData);
        
        // POST to configured webhook url placeholder
        // fetch('YOUR_WEBHOOK_URL', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify(formData)
        // }).then(...).catch(...)
        
        // Disable submit button during animation transition
        const submitBtn = document.getElementById('volunteer-submit-btn');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Processing...';
        
        setTimeout(() => {
            // Hide wizard layout header and form panes
            document.querySelector('.wizard-header').style.display = 'none';
            form.style.display = 'none';
            
            // Show Success screen
            const successScreen = document.getElementById('success-screen');
            successScreen.style.display = 'block';
            
            // Custom success messaging
            document.getElementById('success-message').innerHTML = `
                Welcome to Aghaz, <strong>${name}</strong>! 🌿 We've received your registration for <strong>${rolesChecked.map(r => r.replace('-', ' ')).join(', ')}</strong>. Our team will reach out on WhatsApp within 48 hours. Together, we begin.
            `;
            
            // Configure WhatsApp share button for friend invitation
            const shareText = `Hey! I just applied to volunteer with Aghaz NGO 🌿 — a youth-led movement healing Bangalore's lakes and environment. Check them out and sign up too: ${window.location.origin}/volunteer.html`;
            document.getElementById('wa-share-btn').href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
            
            // Fallback WhatsApp message trigger to Admin Desk
            const adminPhone = "919900000000"; // Admin phone
            const adminText = `New volunteer application received!\nName: ${name}\nAge: ${age}\nPhone: ${phone}\nRoles: ${rolesChecked.join(', ')}`;
            
            // Trigger automatic redirect to Admin WhatsApp desk in a new tab as fallback
            setTimeout(() => {
                window.open(`https://wa.me/${adminPhone}?text=${encodeURIComponent(adminText)}`, '_blank');
            }, 1000);
            
        }, 1500);
    });
}

/* ==========================================================================
   5. Interactive Skills Tags Editor
   ========================================================================== */
function initSkillsTags() {
    const skillsInput = document.getElementById('v-skills-input');
    const tagsContainer = document.getElementById('tags-input-container');
    const hiddenInput = document.getElementById('v-skills-hidden');
    
    if (!skillsInput || !tagsContainer || !hiddenInput) return;
    
    let tagsList = hiddenInput.value.split(',').filter(t => t.trim() !== '');
    
    skillsInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const val = skillsInput.value.trim().replace(/,/g, '');
            
            if (val && !tagsList.includes(val)) {
                addTag(val);
                skillsInput.value = '';
            }
        }
    });
    
    // Add tag to list and UI
    function addTag(text) {
        tagsList.push(text);
        updateHiddenInput();
        
        const badge = document.createElement('span');
        badge.className = 'tag-badge';
        badge.innerHTML = `${text} <i class="fa-solid fa-xmark remove-tag" data-tag="${text}"></i>`;
        
        // Insert badge before input element
        tagsContainer.insertBefore(badge, skillsInput);
        
        // Add remove listener
        badge.querySelector('.remove-tag').addEventListener('click', (e) => {
            const tagVal = e.target.getAttribute('data-tag');
            tagsList = tagsList.filter(t => t !== tagVal);
            updateHiddenInput();
            badge.remove();
        });
    }
    
    // Remove listeners for initial tags
    tagsContainer.querySelectorAll('.remove-tag').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tagVal = e.target.getAttribute('data-tag') || e.target.parentElement.textContent.replace(' ', '').trim();
            tagsList = tagsList.filter(t => t !== tagVal);
            updateHiddenInput();
            e.target.parentElement.remove();
        });
    });
    
    function updateHiddenInput() {
        hiddenInput.value = tagsList.join(',');
    }
}
