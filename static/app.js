document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const refreshBtn = document.getElementById('refresh-btn');
    const refreshIcon = document.getElementById('refresh-icon');
    const searchInput = document.getElementById('search-input');
    const filterTabsContainer = document.getElementById('filter-tabs');
    const updatesFeed = document.getElementById('updates-feed');
    const selectionBanner = document.getElementById('selection-banner');
    const selectionCount = document.getElementById('selection-count');
    const clearSelectionBtn = document.getElementById('clear-selection-btn');
    const tweetSelectionBtn = document.getElementById('tweet-selection-btn');
    
    // Modal Elements
    const tweetModal = document.getElementById('tweet-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const tweetTextarea = document.getElementById('tweet-textarea');
    const simulateTweetBtn = document.getElementById('simulate-tweet-btn');
    const realTweetBtn = document.getElementById('real-tweet-btn');
    const charCountSpan = document.getElementById('char-count');
    const progressRingBar = document.getElementById('progress-ring-bar');
    
    // Toast Element
    const toast = document.getElementById('toast');

    // State Variables
    let allUpdates = [];
    let selectedUpdate = null;
    let currentFilter = 'all';
    let searchQuery = '';

    // Initialize application
    fetchUpdates();

    // Event Listeners
    refreshBtn.addEventListener('click', fetchUpdates);
    searchInput.addEventListener('input', handleSearch);
    clearSelectionBtn.addEventListener('click', clearSelection);
    tweetSelectionBtn.addEventListener('click', openTweetModal);
    closeModalBtn.addEventListener('click', closeTweetModal);
    tweetTextarea.addEventListener('input', updateCharCount);
    simulateTweetBtn.addEventListener('click', handleSimulateTweet);
    realTweetBtn.addEventListener('click', handleRealTweet);

    // Close modal when clicking outside container
    tweetModal.addEventListener('click', (e) => {
        if (e.target === tweetModal) {
            closeTweetModal();
        }
    });

    // Handle Tab Filters
    filterTabsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('filter-tab')) {
            document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.type;
            renderUpdates();
        }
    });

    // Fetch Updates from Flask API
    async function fetchUpdates() {
        setLoadingState(true);
        try {
            const response = await fetch('/api/updates');
            const data = await response.json();
            
            if (data.success) {
                allUpdates = data.updates;
                renderUpdates();
            } else {
                showToast(`Error: ${data.error || 'Failed to load updates'}`, 'danger');
            }
        } catch (error) {
            console.error('Fetch error:', error);
            showToast('Failed to connect to the server.', 'danger');
        } finally {
            setLoadingState(false);
        }
    }

    // Toggle Spinner Animation
    function setLoadingState(isLoading) {
        if (isLoading) {
            refreshIcon.classList.add('spinning');
            refreshBtn.disabled = true;
            // Render Skeleton Loader Cards
            updatesFeed.innerHTML = `
                <div class="skeleton-card"></div>
                <div class="skeleton-card"></div>
                <div class="skeleton-card"></div>
            `;
        } else {
            refreshIcon.classList.remove('spinning');
            refreshBtn.disabled = false;
        }
    }

    // Search input handler
    function handleSearch(e) {
        searchQuery = e.target.value.toLowerCase().trim();
        renderUpdates();
    }

    // Render Updates with Filters and Search applied
    function renderUpdates() {
        // Filter and Search logic
        const filtered = allUpdates.filter(update => {
            // Filter by Type tab
            const typeLower = update.type.toLowerCase();
            let matchesType = true;
            
            if (currentFilter === 'feature') {
                matchesType = typeLower.includes('feature');
            } else if (currentFilter === 'breaking') {
                matchesType = typeLower.includes('breaking');
            } else if (currentFilter === 'announcement') {
                matchesType = typeLower.includes('announcement');
            } else if (currentFilter === 'change-issue') {
                matchesType = typeLower.includes('change') || typeLower.includes('issue');
            }

            // Filter by Search Query
            const matchesSearch = !searchQuery || 
                update.text.toLowerCase().includes(searchQuery) ||
                update.type.toLowerCase().includes(searchQuery) ||
                update.date.toLowerCase().includes(searchQuery);

            return matchesType && matchesSearch;
        });

        if (filtered.length === 0) {
            updatesFeed.innerHTML = `
                <div style="text-align: center; padding: 3rem; color: var(--text-secondary);">
                    <svg viewBox="0 0 24 24" width="48" height="48" style="margin-bottom: 1rem; opacity: 0.5;">
                        <path fill="currentColor" d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                    </svg>
                    <p>No release notes found matching your criteria.</p>
                </div>
            `;
            return;
        }

        updatesFeed.innerHTML = '';
        filtered.forEach(update => {
            const card = document.createElement('div');
            card.className = `release-card ${selectedUpdate && selectedUpdate.id === update.id ? 'selected' : ''}`;
            card.dataset.id = update.id;
            
            // Generate class accent for category badges
            let badgeClass = 'badge-default';
            const typeLower = update.type.toLowerCase();
            if (typeLower.includes('feature')) badgeClass = 'badge-feature';
            else if (typeLower.includes('breaking')) badgeClass = 'badge-breaking';
            else if (typeLower.includes('announcement')) badgeClass = 'badge-announcement';
            else if (typeLower.includes('change')) badgeClass = 'badge-change';
            else if (typeLower.includes('issue')) badgeClass = 'badge-issue';

            card.innerHTML = `
                <div class="card-select-indicator">
                    <svg viewBox="0 0 24 24" width="12" height="12">
                        <path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M20 6L9 17l-5-5" />
                    </svg>
                </div>
                <div class="card-meta">
                    <span class="type-badge ${badgeClass}">${update.type}</span>
                    <span class="date-badge">${update.date}</span>
                </div>
                <div class="card-body">
                    ${update.html}
                </div>
            `;

            // Selection Event
            card.addEventListener('click', () => {
                toggleSelection(update);
            });

            updatesFeed.appendChild(card);
        });
    }

    // Toggle card selection state
    function toggleSelection(update) {
        if (selectedUpdate && selectedUpdate.id === update.id) {
            selectedUpdate = null;
        } else {
            selectedUpdate = update;
        }
        
        // Render to update selection highlight
        renderUpdates();
        updateSelectionBanner();
    }

    // Clear Selected note
    function clearSelection() {
        selectedUpdate = null;
        renderUpdates();
        updateSelectionBanner();
    }

    // Update bottom selection banner UI
    function updateSelectionBanner() {
        if (selectedUpdate) {
            selectionCount.textContent = `1 update selected`;
            selectionBanner.classList.add('visible');
        } else {
            selectionBanner.classList.remove('visible');
        }
    }

    // Open Tweet Composer Modal
    function openTweetModal() {
        if (!selectedUpdate) return;

        // Compose post template
        // Limit text length to make sure hashtags and prefix fit within 280 characters
        const prefix = `BigQuery ${selectedUpdate.type} [${selectedUpdate.date}]: `;
        const hashtags = ` #BigQuery #GoogleCloud`;
        const remainingChars = 280 - prefix.length - hashtags.length - 4; // 4 is for "..." + space
        
        let updateText = selectedUpdate.text;
        if (updateText.length > remainingChars) {
            updateText = updateText.substring(0, remainingChars) + '...';
        }
        
        const fullTweet = `${prefix}${updateText}${hashtags}`;
        tweetTextarea.value = fullTweet;
        
        updateCharCount();
        tweetModal.classList.add('visible');
        tweetTextarea.focus();
        // Set cursor to start
        tweetTextarea.setSelectionRange(0, 0);
    }

    // Close Tweet Composer Modal
    function closeTweetModal() {
        tweetModal.classList.remove('visible');
    }

    // Update circular progress bar and counter text
    function updateCharCount() {
        const textLength = tweetTextarea.value.length;
        const remaining = 280 - textLength;
        
        charCountSpan.textContent = remaining;
        
        // Progress ring calculation
        const r = 11;
        const circumference = 2 * Math.PI * r;
        const percent = Math.min((textLength / 280) * 100, 100);
        const strokeDashoffset = circumference - (percent / 100) * circumference;
        
        progressRingBar.style.strokeDashoffset = strokeDashoffset;
        
        // Progress styles based on limit
        if (remaining <= 0) {
            progressRingBar.style.stroke = '#ef4444'; // Red
            charCountSpan.className = 'char-count danger';
            simulateTweetBtn.disabled = true;
            realTweetBtn.disabled = true;
        } else if (remaining <= 20) {
            progressRingBar.style.stroke = '#f59e0b'; // Amber
            charCountSpan.className = 'char-count warning';
            simulateTweetBtn.disabled = false;
            realTweetBtn.disabled = false;
        } else {
            progressRingBar.style.stroke = '#1d9bf0'; // Twitter Blue
            charCountSpan.className = 'char-count';
            simulateTweetBtn.disabled = false;
            realTweetBtn.disabled = false;
        }
    }

    // Handle Mock simulated tweet
    function handleSimulateTweet() {
        const text = tweetTextarea.value;
        if (text.length > 280 || text.length === 0) return;
        
        closeTweetModal();
        clearSelection();
        
        // Celebrate!
        triggerConfettiEffect();
        showToast('Successfully posted simulation Tweet!', 'success');
    }

    // Handle external Twitter Web Intent Tweet
    function handleRealTweet() {
        const text = tweetTextarea.value;
        if (text.length > 280 || text.length === 0) return;
        
        const encodedText = encodeURIComponent(text);
        const twitterIntentUrl = `https://twitter.com/intent/tweet?text=${encodedText}`;
        
        window.open(twitterIntentUrl, '_blank');
        
        closeTweetModal();
        clearSelection();
        showToast('Opened real Twitter/X composer in new tab!', 'success');
    }

    // Custom Shimmering/Confetti effect using HTML elements
    function triggerConfettiEffect() {
        for (let i = 0; i < 30; i++) {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.width = `${Math.random() * 8 + 4}px`;
            confetti.style.height = `${Math.random() * 12 + 6}px`;
            confetti.style.backgroundColor = ['#1d9bf0', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'][Math.floor(Math.random() * 5)];
            confetti.style.top = '-10px';
            confetti.style.left = `${Math.random() * 100}vw`;
            confetti.style.borderRadius = '2px';
            confetti.style.zIndex = '3000';
            confetti.style.pointerEvents = 'none';
            confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
            
            document.body.appendChild(confetti);
            
            const animation = confetti.animate([
                { top: '-10px', transform: `rotate(0deg) translateX(0)` },
                { top: '105vh', transform: `rotate(${Math.random() * 720}deg) translateX(${Math.random() * 100 - 50}px)` }
            ], {
                duration: Math.random() * 2000 + 1500,
                easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)'
            });
            
            animation.onfinish = () => confetti.remove();
        }
    }

    // Toast Manager
    function showToast(message, type = 'success') {
        const toastText = toast.querySelector('.toast-text');
        const toastIcon = toast.querySelector('.toast-icon');
        
        toastText.textContent = message;
        
        if (type === 'danger') {
            toast.style.background = 'rgba(239, 68, 68, 0.95)';
            toast.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.3), 0 0 15px rgba(239, 68, 68, 0.3)';
            toastIcon.innerHTML = `
                <svg viewBox="0 0 24 24" width="20" height="20">
                    <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M18 6L6 18M6 6l12 12" />
                </svg>
            `;
        } else {
            toast.style.background = 'rgba(16, 185, 129, 0.95)';
            toast.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.3), 0 0 15px rgba(16, 185, 129, 0.3)';
            toastIcon.innerHTML = `
                <svg viewBox="0 0 24 24" width="20" height="20">
                    <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M20 6L9 17l-5-5" />
                </svg>
            `;
        }
        
        toast.classList.add('visible');
        
        setTimeout(() => {
            toast.classList.remove('visible');
        }, 4000);
    }
});
