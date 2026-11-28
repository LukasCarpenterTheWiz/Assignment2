/* ==========================================================
   Mrs. Pac's Pizza Barn - JavaScript
   Assignment 3: Enhancing Your Website with JavaScript

   This one file is loaded on every page. Each feature first
   checks that its elements exist on the current page, so a
   feature that only lives on one page (like the contact form)
   never causes errors on the others.

   Table of contents
   1. Setup
   2. Theme switcher (Day Mode / Arcade Night Mode)  - every page
   3. Mobile navigation menu                          - every page
   4. Live "Open now / Closed" sign                   - Home page
   5. Contact form validation                         - Contact page
   6. Auto-updating copyright year                    - every page
   ========================================================== */


/* ----------------------------------------------------------
   1. Setup
   Adds a "js" class to <body>. The CSS only hides the mobile
   menu when this class is present, so if JavaScript ever
   fails to load, the menu links stay visible.
   ---------------------------------------------------------- */
document.body.classList.add("js");


/* ----------------------------------------------------------
   2. Theme switcher (Day Mode / Arcade Night Mode)
   Clicking the button toggles the "night" class on <body>.
   The CSS for body.night swaps the colors to a dark,
   neon arcade look. The choice is saved so it stays the
   same when you move to another page.
   ---------------------------------------------------------- */
const themeButton = document.querySelector("#theme-toggle");
const THEME_KEY = "mrsPacTheme";  // name used to save the choice

// Updates the button text to match the current theme
function updateThemeButton(isNight) {
    themeButton.textContent = isNight ? "☀️ Day Mode" : "🌙 Night Mode";
    themeButton.setAttribute("aria-pressed", isNight);
}

// Saves the choice in the browser. Wrapped in try/catch
// because some browsers block storage (private windows).
function saveTheme(isNight) {
    try {
        localStorage.setItem(THEME_KEY, isNight ? "night" : "day");
    } catch (error) {
        // Storage is blocked: the theme still works, it just won't be remembered
    }
}

// Reads the saved choice (returns true for night mode)
function loadTheme() {
    try {
        return localStorage.getItem(THEME_KEY) === "night";
    } catch (error) {
        return false;
    }
}

if (themeButton) {
    // When the page loads, apply the saved theme
    if (loadTheme()) {
        document.body.classList.add("night");
    }
    updateThemeButton(document.body.classList.contains("night"));

    // When the button is clicked, flip the theme
    themeButton.addEventListener("click", function () {
        const isNight = document.body.classList.toggle("night");
        updateThemeButton(isNight);
        saveTheme(isNight);
    });
}


/* ----------------------------------------------------------
   3. Mobile navigation menu
   On small screens the links are hidden behind a "Menu"
   button. Clicking it toggles the "open" class on <nav>.
   ---------------------------------------------------------- */
const menuButton = document.querySelector("#menu-toggle");
const siteNav = document.querySelector("#site-nav");

if (menuButton && siteNav) {
    menuButton.addEventListener("click", function () {
        const isOpen = siteNav.classList.toggle("open");

        // Update the button so it says what it will do next
        menuButton.textContent = isOpen ? "✕ Close" : "☰ Menu";
        menuButton.setAttribute("aria-expanded", isOpen);
    });
}


/* ----------------------------------------------------------
   4. Live "Open now / Closed" sign
   Compares the visitor's current day and time to the
   restaurant hours, then updates the sign's text and color.
   It also highlights today's row in the hours list.
   ---------------------------------------------------------- */
const statusSign = document.querySelector("#open-status");
const hoursRows = document.querySelectorAll("#hours-list li");

// Opening hours in 24-hour time. 0 = Sunday, 6 = Saturday.
// These match the hours listed on the Home page.
const HOURS = {
    0: { open: 12, close: 20 },  // Sunday:   12 PM - 8 PM
    1: { open: 11, close: 21 },  // Monday:   11 AM - 9 PM
    2: { open: 11, close: 21 },  // Tuesday
    3: { open: 11, close: 21 },  // Wednesday
    4: { open: 11, close: 21 },  // Thursday
    5: { open: 11, close: 23 },  // Friday:   11 AM - 11 PM
    6: { open: 11, close: 23 }   // Saturday
};

// Turns 21 into "9:00 PM"
function formatHour(hour) {
    const suffix = hour >= 12 ? "PM" : "AM";
    const twelveHour = hour % 12 === 0 ? 12 : hour % 12;
    return twelveHour + ":00 " + suffix;
}

function updateOpenStatus() {
    const now = new Date();
    const today = now.getDay();                                // 0-6
    const timeNow = now.getHours() + now.getMinutes() / 60;    // e.g. 14.5 = 2:30 PM
    const todayHours = HOURS[today];

    const isOpen = timeNow >= todayHours.open && timeNow < todayHours.close;
    let message;

    if (isOpen) {
        const minutesLeft = Math.round((todayHours.close - timeNow) * 60);
        if (minutesLeft <= 60) {
            message = "Closing soon! We close at " + formatHour(todayHours.close) + " tonight.";
        } else {
            message = "We're open now! Come on in until " + formatHour(todayHours.close) + ".";
        }
    } else if (timeNow < todayHours.open) {
        message = "Closed right now. We open today at " + formatHour(todayHours.open) + ".";
    } else {
        const tomorrowHours = HOURS[(today + 1) % 7];
        message = "Closed for the night. We open tomorrow at " + formatHour(tomorrowHours.open) + ".";
    }

    // Update the sign's text and swap its color class
    statusSign.textContent = message;
    statusSign.classList.toggle("open", isOpen);
    statusSign.classList.toggle("closed", !isOpen);
    statusSign.hidden = false;

    // Highlight the row in the hours list that includes today.
    // Each <li> has a data-days attribute like "1,2,3,4".
    hoursRows.forEach(function (row) {
        const days = row.dataset.days.split(",").map(Number);
        row.classList.toggle("today", days.includes(today));
    });
}

if (statusSign) {
    updateOpenStatus();
    setInterval(updateOpenStatus, 60000);  // re-check every minute
}


/* ----------------------------------------------------------
   5. Contact form validation
   Checks each field before sending. If something is wrong,
   event.preventDefault() stops the form from submitting and
   a helpful error message appears under that field.
   ---------------------------------------------------------- */
const contactForm = document.querySelector("#contact-form");

if (contactForm) {
    const nameInput = document.querySelector("#name");
    const emailInput = document.querySelector("#email");
    const messageInput = document.querySelector("#message");
    const charCount = document.querySelector("#message-count");
    const successBox = document.querySelector("#form-success");

    // Simple email pattern: something @ something . something
    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    // Shows an error message under a field and outlines it in red
    function showError(input, message) {
        const errorText = document.querySelector("#" + input.id + "-error");
        errorText.textContent = message;
        input.classList.add("invalid");
        input.setAttribute("aria-invalid", "true");
    }

    // Removes the error message and red outline from a field
    function clearError(input) {
        const errorText = document.querySelector("#" + input.id + "-error");
        errorText.textContent = "";
        input.classList.remove("invalid");
        input.removeAttribute("aria-invalid");
    }

    // Checks one field. Returns true if it is valid.
    function validateField(input) {
        const value = input.value.trim();

        if (input === nameInput) {
            if (value === "") {
                showError(input, "Please enter your name.");
                return false;
            }
            if (value.length < 2) {
                showError(input, "Your name should be at least 2 letters.");
                return false;
            }
        }

        if (input === emailInput) {
            if (value === "") {
                showError(input, "Please enter your email so we can reply.");
                return false;
            }
            if (!EMAIL_PATTERN.test(value)) {
                showError(input, "That email doesn't look right. Try something like name@example.com.");
                return false;
            }
        }

        if (input === messageInput) {
            if (value === "") {
                showError(input, "Please write a message.");
                return false;
            }
            if (value.length < 10) {
                showError(input, "Your message needs at least 10 characters.");
                return false;
            }
        }

        clearError(input);
        return true;
    }

    // Live character counter for the message box
    function updateCharCount() {
        const length = messageInput.value.length;
        charCount.textContent = length + " / " + messageInput.maxLength + " characters";
    }

    // Check a field when the visitor leaves it
    [nameInput, emailInput, messageInput].forEach(function (input) {
        input.addEventListener("blur", function () {
            validateField(input);
        });

        // Once a field is marked wrong, re-check it while typing
        // so the error disappears as soon as it is fixed
        input.addEventListener("input", function () {
            if (input.classList.contains("invalid")) {
                validateField(input);
            }
            successBox.classList.remove("show");
        });
    });

    messageInput.addEventListener("input", updateCharCount);
    updateCharCount();

    // When the form is submitted
    contactForm.addEventListener("submit", function (event) {
        const nameOk = validateField(nameInput);
        const emailOk = validateField(emailInput);
        const messageOk = validateField(messageInput);

        // If anything is wrong, stop the form and jump to the first problem
        if (!nameOk || !emailOk || !messageOk) {
            event.preventDefault();
            successBox.classList.remove("show");
            contactForm.querySelector(".invalid").focus();
            return;
        }

        // Everything is valid. This class project has no server to
        // receive the message, so we also stop the real submit and
        // show a thank-you message instead.
        event.preventDefault();
        successBox.textContent = "Thanks, " + nameInput.value.trim() +
            "! Your message was sent. We'll get back to you within one business day. 🍕";
        successBox.classList.add("show");

        contactForm.reset();
        updateCharCount();
    });
}


/* ----------------------------------------------------------
   6. Auto-updating copyright year
   Keeps the footer year current without editing the HTML.
   ---------------------------------------------------------- */
const yearSpan = document.querySelector("#year");

if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
}