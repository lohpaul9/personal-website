// Pokemon Trainer Animation Script
(function() {
    const trainer = document.getElementById('pokemon-trainer');
    let walkTimeout;
    let fadeTimeout;
    let frameInterval;
    let currentFrame = 1;

    function startWalking() {
        if (!trainer) return;

        // Clear any existing timeouts
        clearTimeout(walkTimeout);
        clearInterval(frameInterval);

        // Make trainer visible and add walking class
        trainer.classList.remove('fading');
        trainer.classList.add('walking');
        trainer.style.opacity = '1';

        // Start frame animation
        currentFrame = 1;
        updateFrame();
        frameInterval = setInterval(updateFrame, 300); // Switch frames every 300ms

        // Stop walking after 5 seconds (but don't fade out)
        walkTimeout = setTimeout(() => {
            stopWalking();
        }, 5000);
    }

    function updateFrame() {
        if (!trainer) return;

        // Remove previous frame classes
        trainer.classList.remove('frame1', 'frame2');

        // Add current frame class
        trainer.classList.add(`frame${currentFrame}`);

        // Switch to next frame
        currentFrame = currentFrame === 1 ? 2 : 1;
    }

    function stopWalking() {
        if (!trainer) return;

        // Clear frame animation
        clearInterval(frameInterval);

        // Just stop walking, don't fade out
        trainer.classList.remove('walking', 'frame1', 'frame2');
    }

    // Throttle function to limit how often we trigger the animation
    function throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        }
    }

    // Scroll detection
    const throttledScroll = throttle(startWalking, 300);
    window.addEventListener('scroll', throttledScroll);

    // Click detection on navigation links
    const navLinks = document.querySelectorAll('.sidebar-links a');
    navLinks.forEach(link => {
        link.addEventListener('click', startWalking);
    });

    // Page load animation
    window.addEventListener('load', () => {
        setTimeout(startWalking, 500);
    });
})();