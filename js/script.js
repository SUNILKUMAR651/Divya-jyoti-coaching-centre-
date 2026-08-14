/**
 * DIVYA JYOTI COACHING CENTRE - Interactive Master Script (Enterprise Tier)
 * - 4-Second Auto Hero Slider with Progress Bar & Touch Swipe
 * - Interactive Class Notes Hub (Classes 6 to 12)
 * - Animated Stats Counter
 * - FAQ Accordion
 * - 1-Click WhatsApp Admission Form
 * - AI Gemini Chatbot with Quick Prompts
 */

document.addEventListener("DOMContentLoaded", function () {

    // =========================================================================
    // 1. Mobile Navigation & Scroll Navbar Effect
    // =========================================================================
    const navbar = document.getElementById("navbar");
    const hamburger = document.getElementById("hamburger");
    const navMenu = document.getElementById("nav-menu");
    const navLinks = document.querySelectorAll(".nav-link");

    window.addEventListener("scroll", function () {
        if (window.scrollY > 50) {
            navbar.style.background = "rgba(11, 19, 43, 0.98)";
            navbar.style.boxShadow = "0 8px 25px rgba(0, 0, 0, 0.3)";
        } else {
            navbar.style.background = "rgba(11, 19, 43, 0.95)";
            navbar.style.boxShadow = "none";
        }
    });

    if (hamburger && navMenu) {
        hamburger.addEventListener("click", function () {
            hamburger.classList.toggle("active");
            navMenu.classList.toggle("active");
        });

        navLinks.forEach(link => {
            link.addEventListener("click", () => {
                hamburger.classList.remove("active");
                navMenu.classList.remove("active");
            });
        });
    }

    // =========================================================================
    // 2. Dynamic 4-Second Hero Slider with Progress Bar & Touch Support
    // =========================================================================
    const heroSlides = document.querySelectorAll(".hero-slide");
    const heroDotsContainer = document.querySelector(".hero-dots");
    const prevBtn = document.querySelector(".hero-slider-nav.prev");
    const nextBtn = document.querySelector(".hero-slider-nav.next");
    const progressBar = document.querySelector(".slide-progress-bar");
    const heroSliderSection = document.querySelector(".hero-slider-section");

    let currentHeroIndex = 0;
    const totalHeroSlides = heroSlides.length;
    const SLIDE_DURATION = 4000; // Exact 4 Seconds
    let slideTimer = null;
    let progressInterval = null;
    let progressStartTime = 0;
    let isPaused = false;

    if (heroSlides.length > 0) {
        // Create Hero Dots
        if (heroDotsContainer) {
            heroDotsContainer.innerHTML = "";
            for (let i = 0; i < totalHeroSlides; i++) {
                const dot = document.createElement("div");
                dot.classList.add("hero-dot");
                if (i === 0) dot.classList.add("active");
                dot.addEventListener("click", () => {
                    goToHeroSlide(i);
                    resetTimer();
                });
                heroDotsContainer.appendChild(dot);
            }
        }

        const heroDots = document.querySelectorAll(".hero-dot");

        function showHeroSlide(index) {
            heroSlides.forEach((slide, idx) => {
                if (idx === index) {
                    slide.classList.add("active");
                } else {
                    slide.classList.remove("active");
                }
            });

            if (heroDots.length > 0) {
                heroDots.forEach((dot, idx) => {
                    if (idx === index) {
                        dot.classList.add("active");
                    } else {
                        dot.classList.remove("active");
                    }
                });
            }
        }

        function nextHeroSlide() {
            currentHeroIndex = (currentHeroIndex + 1) % totalHeroSlides;
            showHeroSlide(currentHeroIndex);
        }

        function prevHeroSlide() {
            currentHeroIndex = (currentHeroIndex - 1 + totalHeroSlides) % totalHeroSlides;
            showHeroSlide(currentHeroIndex);
        }

        function goToHeroSlide(index) {
            currentHeroIndex = index;
            showHeroSlide(currentHeroIndex);
        }

        if (nextBtn) nextBtn.addEventListener("click", () => {
            nextHeroSlide();
            resetTimer();
        });

        if (prevBtn) prevBtn.addEventListener("click", () => {
            prevHeroSlide();
            resetTimer();
        });

        // 4-Second Timer with Smooth Visual Progress Bar
        function startProgress() {
            if (progressBar) progressBar.style.width = "0%";
            progressStartTime = Date.now();

            if (progressInterval) clearInterval(progressInterval);
            progressInterval = setInterval(() => {
                if (!isPaused) {
                    const elapsed = Date.now() - progressStartTime;
                    const percent = Math.min((elapsed / SLIDE_DURATION) * 100, 100);
                    if (progressBar) progressBar.style.width = `${percent}%`;

                    if (elapsed >= SLIDE_DURATION) {
                        nextHeroSlide();
                        startProgress();
                    }
                } else {
                    // Update start time so progress pauses
                    progressStartTime += 50;
                }
            }, 50);
        }

        function resetTimer() {
            startProgress();
        }

        // Pause on Hover
        if (heroSliderSection) {
            heroSliderSection.addEventListener("mouseenter", () => { isPaused = true; });
            heroSliderSection.addEventListener("mouseleave", () => { isPaused = false; });
        }

        // Touch Swipe on Mobile
        let touchStartX = 0;
        let touchEndX = 0;

        heroSliderSection.addEventListener("touchstart", (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        heroSliderSection.addEventListener("touchend", (e) => {
            touchEndX = e.changedTouches[0].screenX;
            if (touchStartX - touchEndX > 45) {
                nextHeroSlide();
                resetTimer();
            } else if (touchEndX - touchStartX > 45) {
                prevHeroSlide();
                resetTimer();
            }
        }, { passive: true });

        // Initialize First Slide & Timer
        showHeroSlide(0);
        startProgress();
    }

    // =========================================================================
    // 3. Class Notes Filter Tabs Switching (Classes 6 to 12)
    // =========================================================================
    const classTabBtns = document.querySelectorAll(".class-tab-btn");
    const notesTabContents = document.querySelectorAll(".notes-tab-content");

    if (classTabBtns.length > 0) {
        classTabBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                const targetClass = btn.getAttribute("data-class");

                // Toggle active button state
                classTabBtns.forEach(b => b.classList.remove("active"));
                btn.classList.add("active");

                // Toggle active content pane
                notesTabContents.forEach(content => {
                    if (content.id === `notes-${targetClass}`) {
                        content.classList.add("active");
                    } else {
                        content.classList.remove("active");
                    }
                });
            });
        });
    }

    // =========================================================================
    // 4. Animated Stats Counter
    // =========================================================================
    const statNumbers = document.querySelectorAll(".stat-number");
    let statsAnimated = false;

    function animateStats() {
        statNumbers.forEach(stat => {
            const target = parseInt(stat.getAttribute("data-count"), 10);
            let current = 0;
            const increment = Math.ceil(target / 40);
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    stat.textContent = target + "+";
                    clearInterval(timer);
                } else {
                    stat.textContent = current + "+";
                }
            }, 35);
        });
    }

    const statsSection = document.querySelector(".stats-section");
    if (statsSection) {
        window.addEventListener("scroll", function onScrollStats() {
            const rect = statsSection.getBoundingClientRect();
            if (rect.top <= window.innerHeight * 0.85 && !statsAnimated) {
                statsAnimated = true;
                animateStats();
                window.removeEventListener("scroll", onScrollStats);
            }
        });
    }

    // =========================================================================
    // 5. FAQ Accordion Toggle
    // =========================================================================
    const faqItems = document.querySelectorAll(".faq-item");

    faqItems.forEach(item => {
        const question = item.querySelector(".faq-question");
        if (question) {
            question.addEventListener("click", () => {
                const isActive = item.classList.contains("active");
                faqItems.forEach(otherItem => otherItem.classList.remove("active"));
                if (!isActive) {
                    item.classList.add("active");
                }
            });
        }
    });

    // =========================================================================
    // 6. Direct WhatsApp Admission Inquiry Form
    // =========================================================================
    const admissionForm = document.getElementById("admission-form");
    if (admissionForm) {
        admissionForm.addEventListener("submit", function (e) {
            e.preventDefault();
            const studentName = document.getElementById("student-name").value.trim();
            const studentClass = document.getElementById("student-class").value;
            const studentPhone = document.getElementById("student-phone").value.trim();
            const studentMessage = document.getElementById("student-message").value.trim();

            if (!studentName || !studentPhone) {
                alert("कृपया अपना नाम और मोबाइल नंबर भरें!");
                return;
            }

            const whatsappMessage = `*📚 दिव्य ज्योति कोचिंग सेंटर - नया नामांकन पूछताछ*\n\n` +
                `👤 *छात्र का नाम:* ${studentName}\n` +
                `🎯 *कक्षा:* ${studentClass}\n` +
                `📞 *मोबाइल:* ${studentPhone}\n` +
                (studentMessage ? `📝 *संदेश:* ${studentMessage}\n\n` : `\n`) +
                `कृपया प्रवेश प्रक्रिया और बैच समय की जानकारी दें। धन्यवाद!`;

            const encodedMessage = encodeURIComponent(whatsappMessage);
            const whatsappUrl = `https://wa.me/919931922883?text=${encodedMessage}`;

            window.open(whatsappUrl, "_blank");
            admissionForm.reset();
        });
    }

    // =========================================================================
    // 7. Gemini AI Study Chatbot Widget
    // =========================================================================
    const API_KEY = 'AIzaSyBE_SHqiTopclvQLPmMGzIB5O-oEgU7xAM';
    const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent';

    const chatContainer = document.getElementById('chat-container');
    const chatToggle = document.getElementById('chat-toggle');
    const chatClose = document.getElementById('chat-close');
    const chatMessages = document.getElementById('chat-messages');
    const userInput = document.getElementById('user-input');
    const sendButton = document.getElementById('send-button');
    const suggestionChips = document.querySelectorAll('.chat-suggestion-chip');

    if (chatToggle && chatContainer) {
        chatToggle.addEventListener('click', () => {
            const isFlex = window.getComputedStyle(chatContainer).display === 'flex';
            chatContainer.style.display = isFlex ? 'none' : 'flex';
            if (!isFlex && userInput) userInput.focus();
        });
    }

    if (chatClose && chatContainer) {
        chatClose.addEventListener('click', () => {
            chatContainer.style.display = 'none';
        });
    }

    // Suggestion chips click
    suggestionChips.forEach(chip => {
        chip.addEventListener('click', () => {
            if (userInput) {
                userInput.value = chip.textContent;
                handleUserInput();
            }
        });
    });

    async function generateResponse(prompt) {
        const response = await fetch(`${API_URL}?key=${API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `You are the friendly and smart AI Study Assistant for Divya Jyoti Coaching Centre (located in Parsauni Khirodhar, Sitamarhi, Bihar, Director: Sharma Jee, Co-Director: Bhola Jee, Contact: 9931922883, offers coaching for Classes 1 to 12 BSEB). Answer students' academic questions in clear Hindi or English, concise and helpful: ${prompt}`
                    }]
                }]
            })
        });

        if (!response.ok) throw new Error('Failed to generate response');
        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    }

    function cleanMarkdown(text) {
        return text.replace(/#{1,6}\s?/g, '').replace(/\*\*/g, '').replace(/\n{3,}/g, '\n\n').trim();
    }

    function addMessage(message, isUser) {
        if (!chatMessages) return;
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', isUser ? 'user-message' : 'bot-message');

        const profileImage = document.createElement('img');
        profileImage.classList.add('profile-image');
        profileImage.src = isUser ? 'images/user.jpg' : 'images/bot.jpg';
        profileImage.alt = isUser ? 'User' : 'Bot';

        const messageContent = document.createElement('div');
        messageContent.classList.add('message-content');
        messageContent.textContent = message;

        messageElement.appendChild(profileImage);
        messageElement.appendChild(messageContent);
        chatMessages.appendChild(messageElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    async function handleUserInput() {
        if (!userInput) return;
        const userMessage = userInput.value.trim();
        if (userMessage) {
            addMessage(userMessage, true);
            userInput.value = '';
            if (sendButton) sendButton.disabled = true;
            userInput.disabled = true;

            const typingIndicator = document.createElement('div');
            typingIndicator.classList.add('message', 'bot-message');
            typingIndicator.id = 'bot-typing';
            typingIndicator.innerHTML = `
                <img src="images/bot.jpg" class="profile-image" alt="Bot"/>
                <div class="message-content" style="color:#64748b; font-style:italic;">उत्तर तैयार हो रहा है...</div>
            `;
            chatMessages.appendChild(typingIndicator);
            chatMessages.scrollTop = chatMessages.scrollHeight;

            try {
                const botMessage = await generateResponse(userMessage);
                const typingEl = document.getElementById('bot-typing');
                if (typingEl) typingEl.remove();
                addMessage(cleanMarkdown(botMessage), false);
            } catch (error) {
                console.error('Error:', error);
                const typingEl = document.getElementById('bot-typing');
                if (typingEl) typingEl.remove();
                addMessage('क्षमा करें, सर्वर से संपर्क नहीं हो पाया। कृपया पुनः प्रयास करें।', false);
            } finally {
                if (sendButton) sendButton.disabled = false;
                userInput.disabled = false;
                userInput.focus();
            }
        }
    }

    if (sendButton) sendButton.addEventListener('click', handleUserInput);
    if (userInput) {
        userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleUserInput();
            }
        });
    }

    // Bot Welcome Greeting
    if (chatMessages && chatMessages.children.length === 0) {
        setTimeout(() => {
            addMessage('नमस्ते! 🙏 मैं दिव्य ज्योति कोचिंग सेंटर का AI स्टडी असिस्टेंट हूँ। कक्षा 6 से 12 तक के किसी भी विषय या नामांकन से जुड़ा सवाल पूछें!', false);
        }, 500);
    }
});
