// Enhanced Website Scraper JavaScript with Modern Features

// DOM Elements
const urlInput = document.getElementById('url-input');
const scrapeBtn = document.getElementById('scrape-btn');
const loadingDiv = document.getElementById('loading');
const resultsDiv = document.getElementById('results');
const resultsContent = document.getElementById('results-content');
const exportBtn = document.getElementById('export-btn');
const errorDiv = document.getElementById('error');
const errorMessage = document.getElementById('error-message');
const themeToggleBtn = document.getElementById('theme-toggle-btn');

// State Management
let currentResults = null;
let isDarkMode = false;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    initializeEventListeners();
    addKeyboardSupport();
});

// Theme Management
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    isDarkMode = savedTheme === 'dark';
    applyTheme(isDarkMode);
}

function applyTheme(dark) {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    const icon = themeToggleBtn.querySelector('i');
    icon.className = dark ? 'fas fa-sun' : 'fas fa-moon';
    localStorage.setItem('theme', dark ? 'dark' : 'light');
}

// Event Listeners
function initializeEventListeners() {
    scrapeBtn.addEventListener('click', handleScrape);
    exportBtn.addEventListener('click', exportResults);
    themeToggleBtn.addEventListener('click', toggleTheme);
    urlInput.addEventListener('input', validateUrl);
}

function toggleTheme() {
    isDarkMode = !isDarkMode;
    applyTheme(isDarkMode);
}

// URL Validation
function validateUrl() {
    const url = urlInput.value.trim();
    const isValid = isValidUrl(url);
    
    urlInput.style.borderColor = isValid || url === '' ? 'transparent' : 'var(--error-color)';
    scrapeBtn.disabled = !isValid && url !== '';
}

function isValidUrl(string) {
    if (!string) return false;
    
    // Add protocol if missing
    let url = string;
    if (!string.startsWith('http://') && !string.startsWith('https://')) {
        url = 'https://' + string;
    }
    
    try {
        const urlObj = new URL(url);
        return urlObj.hostname.includes('.');
    } catch (_) {
        return false;
    }
}

// Keyboard Support
function addKeyboardSupport() {
    urlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !scrapeBtn.disabled) {
            handleScrape();
        }
    });
}

// Main Scrape Function
async function handleScrape() {
    console.log("Scrape button clicked");
    const url = urlInput.value.trim();
    console.log("URL to scrape:", url);
    
    if (!url) {
        showError('Please enter a website URL');
        return;
    }
    
    if (!isValidUrl(url)) {
        showError('Please enter a valid URL format');
        return;
    }
    
    const options = {
        scrapeText: document.getElementById('scrape-text').checked,
        scrapeImages: document.getElementById('scrape-images').checked,
        scrapeLinks: document.getElementById('scrape-links').checked,
        scrapeHeadings: document.getElementById('scrape-headings').checked
    };
    
    showLoading();
    
    try {
        const response = await fetch('/scrape', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ url, options })
        });
        
        const data = await response.json();
        console.log("Scrape response data:", data);
        
        if (response.ok) {
            currentResults = data;
            showResults(data);
        } else {
            showError(data.error || 'Failed to scrape website');
        }
    } catch (error) {
        showError('Network error: ' + error.message);
    }
}

// UI State Management
function showLoading() {
    loadingDiv.classList.remove('hidden');
    resultsDiv.classList.add('hidden');
    errorDiv.classList.add('hidden');
    
    // Animate loading
    animateLoading();
}

function animateLoading() {
    const progressBar = document.querySelector('.progress-bar');
    let progress = 0;
    
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
        }
        progressBar.style.width = progress + '%';
    }, 200);
}

function showResults(data) {
    loadingDiv.classList.add('hidden');
    resultsDiv.classList.remove('hidden');
    errorDiv.classList.add('hidden');
    
    renderResults(data);
}

function renderResults(data) {
    resultsContent.innerHTML = '';
    
    // Create results summary
    const summaryCard = createSummaryCard(data);
    resultsContent.appendChild(summaryCard);
    
    // Create individual result cards
    if (data.title) {
        resultsContent.appendChild(createTitleCard(data.title));
    }
    
    if (data.text && data.text.length > 0) {
        resultsContent.appendChild(createTextCard(data.text));
    }
    
    if (data.images && data.images.length > 0) {
        resultsContent.appendChild(createImagesCard(data.images));
    }
    
    if (data.links && data.links.length > 0) {
        resultsContent.appendChild(createLinksCard(data.links));
    }
    
    if (data.headings && data.headings.length > 0) {
        resultsContent.appendChild(createHeadingsCard(data.headings));
    }
}

function createSummaryCard(data) {
    const card = document.createElement('div');
    card.className = 'result-card summary-card';
    
    const totalItems = (data.images?.length || 0) + (data.links?.length || 0) + (data.headings?.length || 0);
    
    card.innerHTML = `
        <h3><i class="fas fa-chart-pie"></i> Summary</h3>
        <div class="summary-stats">
            <div class="stat-item">
                <span class="stat-number">${data.images?.length || 0}</span>
                <span class="stat-label">Images</span>
            </div>
            <div class="stat-item">
                <span class="stat-number">${data.links?.length || 0}</span>
                <span class="stat-label">Links</span>
            </div>
            <div class="stat-item">
                <span class="stat-number">${data.headings?.length || 0}</span>
                <span class="stat-label">Headings</span>
            </div>
            <div class="stat-item">
                <span class="stat-number">${data.text?.length || 0}</span>
                <span class="stat-label">Text Length</span>
            </div>
        </div>
    `;
    
    return card;
}

function createTitleCard(title) {
    const card = document.createElement('div');
    card.className = 'result-card';
    card.innerHTML = `
        <h3><i class="fas fa-heading"></i> Page Title</h3>
        <p class="result-text">${title}</p>
    `;
    return card;
}

function createTextCard(text) {
    const card = document.createElement('div');
    card.className = 'result-card';
    const preview = text.substring(0, 300) + (text.length > 300 ? '...' : '');
    
    card.innerHTML = `
        <h3><i class="fas fa-file-text"></i> Text Content</h3>
        <p class="result-text">${preview}</p>
        <p class="result-meta">${text.length} characters</p>
    `;
    return card;
}

function createImagesCard(images) {
    const card = document.createElement('div');
    card.className = 'result-card';
    
    const imagesList = images.slice(0, 5).map(img => `<li>${img}</li>`).join('');
    const moreText = images.length > 5 ? `<li>... and ${images.length - 5} more</li>` : '';
    
    card.innerHTML = `
        <h3><i class="fas fa-image"></i> Images Found (${images.length})</h3>
        <ul class="result-list">${imagesList}${moreText}</ul>
    `;
    return card;
}

function createLinksCard(links) {
    const card = document.createElement('div');
    card.className = 'result-card';
    
    const linksList = links.slice(0, 5).map(link => 
        `<li><a href="${link}" target="_blank" rel="noopener">${link}</a></li>`
    ).join('');
    const moreText = links.length > 5 ? `<li>... and ${links.length - 5} more</li>` : '';
    
    card.innerHTML = `
        <h3><i class="fas fa-link"></i> Links Found (${links.length})</h3>
        <ul class="result-list">${linksList}${moreText}</ul>
    `;
    return card;
}

function createHeadingsCard(headings) {
    const card = document.createElement('div');
    card.className = 'result-card';
    
    const headingsList = headings.slice(0, 5).map(heading => `<li>${heading}</li>`).join('');
    const moreText = headings.length > 5 ? `<li>... and ${headings.length - 5} more</li>` : '';
    
    card.innerHTML = `
        <h3><i class="fas fa-heading"></i> Headings Found (${headings.length})</h3>
        <ul class="result-list">${headingsList}${moreText}</ul>
    `;
    return card;
}

// Error Handling
function showError(message) {
    loadingDiv.classList.add('hidden');
    resultsDiv.classList.add('hidden');
    errorDiv.classList.remove('hidden');
    errorMessage.textContent = message;
}

function clearError() {
    errorDiv.classList.add('hidden');
}

// Export Functionality
function exportResults() {
    if (!currentResults) return;
    
    const exportData = {
        scrapedAt: new Date().toISOString(),
        url: urlInput.value,
        results: currentResults
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `scrape-results-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Add some CSS animations via JavaScript
const style = document.createElement('style');
style.textContent = `
    .result-card {
        animation: slideInUp 0.5s ease-out;
    }
    
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .summary-stats {
        display: flex;
        gap: 20px;
        justify-content: space-around;
    }
    
    .stat-item {
        text-align: center;
    }
    
    .stat-number {
        display: block;
        font-size: 2rem;
        font-weight: bold;
        color: var(--primary-color);
    }
    
    .stat-label {
        font-size: 0.9rem;
        color: var(--text-secondary);
    }
    
    .result-list {
        list-style: none;
        max-height: 200px;
        overflow-y: auto;
    }
    
    .result-list li {
        padding: 8px 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .result-list li:last-child {
        border-bottom: none;
    }
    
    .result-text {
        color: var(--text-secondary);
        line-height: 1.6;
    }
    
    .result-meta {
        color: var(--text-muted);
        font-size: 0.9rem;
        margin-top: 10px;
    }
`;
document.head.appendChild(style);

// Initialize animations
document.addEventListener('DOMContentLoaded', () => {
    // Add entrance animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'slideInUp 0.6s ease-out forwards';
            }
        });
    });

    // Observe result cards
    setTimeout(() => {
        document.querySelectorAll('.result-card').forEach(card => {
            observer.observe(card);
        });
    }, 100);
});
