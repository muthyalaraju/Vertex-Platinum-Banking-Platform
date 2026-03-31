// ==================== GLOBAL STATE ====================
const AppState = {
    currentUser: null,
    users: new Map(),
    allTransactions: [],
    theme: localStorage.getItem('theme') || 'light',
    charts: {},
    otpVerified: false,
    pendingTransaction: null,
    notifications: [],
    transactionHistory: [],
    favorites: []
};

// ==================== DEFAULT USERS DATA ====================
const DEFAULT_USERS = [
    {
        id: 'user1',
        username: 'premium_user',
        name: 'Aman Kumar',
        email: 'aman@example.com',
        password: 'pass123',
        phone: '+91-888-123-4567',
        dob: '1990-05-15',
        address: '123 Main Street, New York',
        occupation: 'Software Engineer',
        company: 'Tech Corp',
        subscription: 'premium',
        balance: 125450.75,
        accountNumber: '1234567890',
        transactions: [
            { date: '2024-03-15', desc: 'Coffee at Starbucks', amount: -8.50, type: 'debit', category: 'Food & Dining' },
            { date: '2024-03-14', desc: 'Monthly Salary', amount: 5000, type: 'credit', category: 'Income' },
            { date: '2024-03-13', desc: 'Netflix Subscription', amount: -15.99, type: 'debit', category: 'Entertainment' },
            { date: '2024-03-12', desc: 'Grocery Shopping', amount: -125.45, type: 'debit', category: 'Groceries' }
        ],
        investments: [
            { type: 'Mutual Funds', amount: 25000, value: 27500, growth: 10 },
            { type: 'Fixed Deposits', amount: 50000, value: 52500, growth: 5 }
        ],
        loans: [
            { type: 'Home Loan', principal: 300000, remaining: 250000, rate: 8.5, tenure: 240, emi: 2200 },
            { type: 'Car Loan', principal: 50000, remaining: 20000, rate: 9.2, tenure: 60, emi: 1050 }
        ]
    },
    {
        id: 'user2',
        username: 'silver_user',
        name: 'Sarah Smith',
        email: 'sarah@example.com',
        password: 'pass123',
        phone: '+1-888-765-4321',
        dob: '1995-08-20',
        address: '456 Oak Avenue, Los Angeles',
        occupation: 'Marketing Manager',
        company: 'Creative Inc',
        subscription: 'silver',
        balance: 85300.50,
        accountNumber: '0987654321',
        transactions: [
            { date: '2024-03-15', desc: 'Uber Ride', amount: -25.50, type: 'debit', category: 'Transport' },
            { date: '2024-03-14', desc: 'Freelance Payment', amount: 750, type: 'credit', category: 'Income' }
        ],
        investments: [
            { type: 'Fixed Deposits', amount: 30000, value: 31500, growth: 5 }
        ],
        loans: []
    },
    {
        id: 'user3',
        username: 'free_user',
        name: 'Michael Johnson',
        email: 'michael@example.com',
        password: 'pass123',
        phone: '+1-888-555-5555',
        dob: '2000-12-10',
        address: '789 Pine Road, Chicago',
        occupation: 'Student',
        company: '',
        subscription: 'free',
        balance: 15000.00,
        accountNumber: '5555555555',
        transactions: [
            { date: '2024-03-15', desc: 'ATM Withdrawal', amount: -200, type: 'debit', category: 'Cash' },
            { date: '2024-03-14', desc: 'Part-time Job', amount: 500, type: 'credit', category: 'Income' }
        ],
        investments: [],
        loans: []
    }
];

// ==================== SUBSCRIPTION TIERS ====================
const SUBSCRIPTION_TIERS = {
    free: {
        name: 'Free Tier',
        features: {
            transfers: true,
            bills: true,
            basicInvestments: true,
            loans: false,
            forex: false,
            wealth: false
        },
        limit: 10000
    },
    silver: {
        name: 'Silver Tier',
        features: {
            transfers: true,
            bills: true,
            basicInvestments: true,
            loans: true,
            forex: false,
            wealth: false
        },
        limit: 50000
    },
    premium: {
        name: 'Premium Tier',
        features: {
            transfers: true,
            bills: true,
            basicInvestments: true,
            loans: true,
            forex: true,
            wealth: true
        },
        limit: 100000
    }
};

// ==================== INITIALIZATION ====================
function initializeApp() {
    try {
        loadUsers();
        applyTheme();
        setupEventListeners();
        showPage('home');
        console.log('✅ Banking App Initialized Successfully');
    } catch (error) {
        console.error('❌ Initialization Error:', error);
        showErrorModal('Failed to initialize app. Please refresh the page.');
    }
}

function loadUsers() {
    DEFAULT_USERS.forEach(user => {
        AppState.users.set(user.id, JSON.parse(JSON.stringify(user)));
    });
    console.log(`✅ Loaded ${AppState.users.size} users`);
}

function applyTheme() {
    if (AppState.theme === 'dark') {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
}

// ==================== AUTHENTICATION ====================
function setupAuthForms() {
    const signupForm = document.getElementById('signup-form');
    const loginForm = document.getElementById('login-form');

    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    const passwordInput = document.getElementById('signup-password');
    if (passwordInput) {
        passwordInput.addEventListener('input', updatePasswordStrength);
    }
}

function updatePasswordStrength() {
    const password = document.getElementById('signup-password')?.value || '';
    const meter = document.getElementById('strength-meter');
    const text = document.getElementById('strength-text');
    
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;

    if (meter && text) {
        meter.classList.remove('weak', 'medium', 'strong');
        if (strength < 2) {
            meter.classList.add('weak');
            text.textContent = 'Weak';
        } else if (strength < 3) {
            meter.classList.add('medium');
            text.textContent = 'Fair';
        } else {
            meter.classList.add('strong');
            text.textContent = 'Strong';
        }
    }
}

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
    return /^[\d\s\-\+\(\)]{10,20}$/.test(phone);
}

function handleSignup(e) {
    e.preventDefault();
    
    const name = document.getElementById('signup-name')?.value?.trim();
    const email = document.getElementById('signup-email')?.value?.trim();
    const phone = document.getElementById('signup-phone')?.value?.trim();
    const username = document.getElementById('signup-username')?.value?.trim();
    const password = document.getElementById('signup-password')?.value;
    const confirmPassword = document.getElementById('signup-confirm')?.value;

    // Validation
    if (!name || !email || !phone || !username || !password) {
        showErrorModal('Please fill all required fields');
        return;
    }

    if (!validateEmail(email)) {
        showErrorModal('Please enter a valid email address');
        return;
    }

    if (!validatePhone(phone)) {
        showErrorModal('Please enter a valid phone number');
        return;
    }

    if (password !== confirmPassword) {
        showErrorModal('Passwords do not match');
        return;
    }

    if (password.length < 8) {
        showErrorModal('Password must be at least 8 characters');
        return;
    }

    if (username.length < 4) {
        showErrorModal('Username must be at least 4 characters');
        return;
    }

    // Check for duplicates
    for (let user of AppState.users.values()) {
        if (user.email.toLowerCase() === email.toLowerCase()) {
            showErrorModal('Email already registered');
            return;
        }
        if (user.username.toLowerCase() === username.toLowerCase()) {
            showErrorModal('Username already taken');
            return;
        }
    }

    showLoader();
    setTimeout(() => {
        hideLoader();
        
        const newUser = {
            id: 'user' + Date.now(),
            username: username,
            name: name,
            email: email,
            phone: phone,
            password: password,
            dob: '',
            address: '',
            occupation: '',
            company: '',
            subscription: 'free',
            balance: 5000,
            accountNumber: generateAccountNumber(),
            transactions: [],
            investments: [],
            loans: []
        };

        AppState.users.set(newUser.id, newUser);
        
        showSuccessModal('Account Created!', 'Your account has been created successfully. Please login.');
        
        setTimeout(() => {
            document.getElementById('signup-form')?.reset();
            showPage('login');
            closeModal('success-modal');
        }, 1500);
    }, 1000);
}

function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('login-username')?.value?.trim();
    const password = document.getElementById('login-password')?.value;

    if (!username || !password) {
        showErrorModal('Please enter username and password');
        return;
    }

    showLoader();
    setTimeout(() => {
        hideLoader();
        
        let user = null;
        for (let u of AppState.users.values()) {
            if ((u.email.toLowerCase() === username.toLowerCase() || u.username.toLowerCase() === username.toLowerCase()) && u.password === password) {
                user = u;
                break;
            }
        }

        if (user) {
            AppState.currentUser = JSON.parse(JSON.stringify(user));
            document.getElementById('login-form')?.reset();
            updateUIWithUserData();
            showPage('dashboard');
            addNotification('success', `Welcome back, ${user.name}!`);
            console.log(`✅ User ${user.username} logged in`);
        } else {
            showErrorModal('Invalid username or password');
        }
    }, 1000);
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        const username = AppState.currentUser?.username;
        AppState.currentUser = null;
        AppState.otpVerified = false;
        AppState.pendingTransaction = null;
        showPage('home');
        addNotification('info', 'You have been logged out');
        console.log(`✅ User ${username} logged out`);
    }
}

// ==================== UI UPDATES ====================
function updateUIWithUserData() {
    if (!AppState.currentUser) return;

    const user = AppState.currentUser;
    const tier = SUBSCRIPTION_TIERS[user.subscription];

    const usernameEl = document.getElementById('dropdown-username');
    const tierEl = document.getElementById('dropdown-tier');
    const sidebarUsernameEl = document.getElementById('sidebar-username');
    const sidebarTierEl = document.getElementById('sidebar-tier');
    const userDisplayEl = document.getElementById('user-display');

    if (usernameEl) usernameEl.textContent = user.name;
    if (tierEl) tierEl.textContent = tier.name;
    if (sidebarUsernameEl) sidebarUsernameEl.textContent = user.name;
    if (sidebarTierEl) sidebarTierEl.textContent = tier.name;
    if (userDisplayEl) {
        const initials = user.name.split(' ').map(n => n.charAt(0)).join('').toUpperCase();
        userDisplayEl.textContent = initials;
    }

    updateDashboard();
    updatePremiumFeatures();
}

function updateDashboard() {
    const user = AppState.currentUser;
    if (!user) return;
    
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';
    
    const greetingEl = document.querySelector('.greeting h1');
    if (greetingEl) {
        greetingEl.innerHTML = `${greeting}, <span>${user.name.split(' ')[0]}</span> 👋`;
    }
    
    updateBalanceCard();
    updateTransactionsList();
    updateSubscriptionInfo();
    updateAnalytics();
}

function updateBalanceCard() {
    const user = AppState.currentUser;
    const balanceDisplay = document.getElementById('balance-amount');
    
    if (balanceDisplay) {
        balanceDisplay.textContent = `$${user.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
}

function updateTransactionsList() {
    const user = AppState.currentUser;
    const transCard = document.getElementById('transaction-history');
    
    if (!transCard) return;

    if (!user.transactions || user.transactions.length === 0) {
        transCard.innerHTML = '<li style="text-align: center; padding: 2rem; color: var(--text-light);">No transactions yet</li>';
        return;
    }

    transCard.innerHTML = user.transactions.slice(0, 5).map(t => `
        <li>
            <div class="transaction-desc">
                <strong>${t.desc}</strong>
                <small>${t.date} • ${t.category}</small>
            </div>
            <span class="transaction-amt ${t.type}">${t.type === 'credit' ? '+' : '-'}$${Math.abs(t.amount).toFixed(2)}</span>
        </li>
    `).join('');
}

function updateSubscriptionInfo() {
    const user = AppState.currentUser;
    const tier = SUBSCRIPTION_TIERS[user.subscription];
    const tierEl = document.getElementById('subscription-tier');
    const featureEl = document.getElementById('subscription-features');

    if (tierEl) tierEl.textContent = tier.name;
    if (featureEl) {
        const featureCount = Object.values(tier.features).filter(f => f === true).length;
        featureEl.textContent = `${featureCount} features unlocked`;
    }
}

function updateAnalytics() {
    const analyticsCard = document.getElementById('spending-chart-container');
    if (!analyticsCard) return;

    setTimeout(() => {
        destroyChart('spending');
        const ctx = document.getElementById('spending-chart')?.getContext('2d');
        if (ctx && typeof Chart !== 'undefined') {
            AppState.charts.spending = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: ['Food & Dining', 'Shopping', 'Transport', 'Entertainment', 'Others'],
                    datasets: [{
                        data: [450, 380, 250, 180, 120],
                        backgroundColor: [
                            'rgba(99, 102, 241, 0.8)',
                            'rgba(139, 92, 246, 0.8)',
                            'rgba(236, 72, 153, 0.8)',
                            'rgba(16, 185, 129, 0.8)',
                            'rgba(59, 130, 246, 0.8)'
                        ],
                        borderColor: 'var(--bg-secondary)',
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: { 
                        legend: { position: 'bottom' },
                        tooltip: { callbacks: { label: (ctx) => `${ctx.label}: $${ctx.parsed}` } }
                    }
                }
            });
        }
    }, 100);
}

function updatePremiumFeatures() {
    const user = AppState.currentUser;
    if (!user) return;

    const tier = SUBSCRIPTION_TIERS[user.subscription];
    const premiumNavItems = document.querySelectorAll('.nav-item.premium');
    
    premiumNavItems.forEach(item => {
        if (!tier.features.forex && !tier.features.wealth) {
            item.style.opacity = '0.5';
            item.style.cursor = 'not-allowed';
            item.title = 'Premium feature - Upgrade your plan';
        } else {
            item.style.opacity = '1';
            item.style.cursor = 'pointer';
            item.title = '';
        }
    });
}

function destroyChart(chartName) {
    if (AppState.charts[chartName]) {
        AppState.charts[chartName].destroy();
        delete AppState.charts[chartName];
    }
}

// ==================== PAGE NAVIGATION ====================
function showPage(pageId) {
    const protectedPages = ['dashboard', 'transfer', 'bills', 'investments', 'loans', 'emi-calc', 
                           'forex', 'wealth', 'statements', 'analytics', 'profile', 'settings', 'subscription'];
    
    if (!AppState.currentUser && protectedPages.includes(pageId)) {
        showPage('login');
        addNotification('warning', 'Please login first');
        return;
    }

    if (AppState.currentUser) {
        const tier = SUBSCRIPTION_TIERS[AppState.currentUser.subscription];
        if (pageId === 'forex' && !tier.features.forex) {
            showErrorModal('Premium Feature - Upgrade to Premium tier for Forex Trading');
            return;
        }
        if (pageId === 'wealth' && !tier.features.wealth) {
            showErrorModal('Premium Feature - Upgrade to Premium tier for Wealth Management');
            return;
        }
    }

    const allPages = document.querySelectorAll('.page');
    allPages.forEach(p => p.classList.remove('active'));
    
    const page = document.getElementById(pageId);
    if (page) {
        page.classList.add('active');
        window.scrollTo(0, 0);
    } else {
        console.warn(`⚠️ Page ${pageId} not found`);
    }

    const sidebar = document.getElementById('sidebar');
    if (AppState.currentUser && !['home', 'login', 'signup'].includes(pageId)) {
        sidebar?.classList.remove('hidden');
    } else {
        sidebar?.classList.add('hidden');
    }

    setupPageContent(pageId);
}

function setupPageContent(pageId) {
    try {
        switch(pageId) {
            case 'dashboard':
                updateDashboard();
                break;
            case 'transfer':
                setupTransferPage();
                break;
            case 'bills':
                setupBillsPage();
                break;
            case 'investments':
                setupInvestmentsPage();
                break;
            case 'loans':
                setupLoansPage();
                break;
            case 'emi-calc':
                setupEMICalculator();
                break;
            case 'forex':
                setupForexTrading();
                break;
            case 'statements':
                setupStatementsPage();
                break;
            case 'analytics':
                setupAnalyticsPage();
                break;
            case 'profile':
                setupProfilePage();
                break;
            case 'subscription':
                setupSubscriptionPage();
                break;
        }
    } catch (error) {
        console.error(`❌ Error setting up ${pageId}:`, error);
    }
}

// ==================== TRANSFER PAGE ====================
function setupTransferPage() {
    const form = document.getElementById('transfer-form');
    if (form) {
        form.removeEventListener('submit', handleTransferSubmit);
        form.addEventListener('submit', handleTransferSubmit);
    }

    loadFavorites();
}

function handleTransferSubmit(e) {
    e.preventDefault();
    
    const amount = parseFloat(document.getElementById('transfer-amt')?.value) || 0;
    const user = AppState.currentUser;

    // beneficiary fields still read, but NOT validated
    const beneName = document.getElementById('bene-name')?.value?.trim();
    const beneAccount = document.getElementById('bene-account')?.value?.trim();

    // Only validate amount
    if (!amount || amount <= 0) {
        showErrorModal('Please enter a valid amount');
        return;
    }

    // Check subscription limit
    const tier = SUBSCRIPTION_TIERS[user.subscription];
    if (tier.limit && amount > tier.limit) {
        showErrorModal(`Transaction limit exceeded. Max allowed: $${tier.limit}`);
        return;
    }

    // Check balance
    if (amount > user.balance) {
        showErrorModal('Insufficient balance');
        return;
    }

    // Save transaction (beneficiary optional)
    AppState.pendingTransaction = {
        type: 'transfer',
        amount: amount,
        name: beneName || '',
        account: beneAccount || ''
    };

    showOTPModal('transfer');
}

function switchTransferTab(tab) {
    const newTab = document.getElementById('new-transfer-tab');
    const favTab = document.getElementById('favorites-tab');
    
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    if (tab === 'new') {
        newTab?.classList.add('active');
        document.querySelectorAll('.tab-btn')[0]?.classList.add('active');
    } else {
        favTab?.classList.add('active');
        document.querySelectorAll('.tab-btn')[1]?.classList.add('active');
        loadFavorites();
    }
}

function loadFavorites() {
    const favTab = document.getElementById('favorites-tab');
    if (!favTab || AppState.favorites.length === 0) return;

    favTab.innerHTML = AppState.favorites.map(fav => `
        <button class="favorite-item" onclick="useFavorite('${fav.name}', '${fav.account}')">
            <div>
                <strong>${fav.name}</strong>
                <p>****${fav.account.slice(-4)}</p>
            </div>
        </button>
    `).join('');
}

function useFavorite(name, account) {
    document.getElementById('bene-name').value = name;
    document.getElementById('bene-account').value = account;
    switchTransferTab('new');
}

// ==================== BILLS PAGE ====================
function setupBillsPage() {
    setupBillForm('utility-form', 'utility-amt');
    setupBillForm('mobile-form', 'mobile-amt');
    setupBillForm('credit-card-form', 'cc-amt');
    setupBillForm('education-form', 'edu-amt');
}

function setupBillForm(formId, amountId) {
    const form = document.getElementById(formId);
    if (form) {
        form.removeEventListener('submit', (e) => {});
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const amount = parseFloat(document.getElementById(amountId)?.value) || 0;
            
            if (amount <= 0) {
                showErrorModal('Please enter a valid amount');
                return;
            }

            if (amount > AppState.currentUser.balance) {
                showErrorModal('Insufficient balance');
                return;
            }

            AppState.pendingTransaction = {
                type: 'bill',
                amount: amount,
                formType: formId,
                billType: formId.replace('-form', '')
            };

            showOTPModal('bill payment');
        });
    }
}

// ==================== INVESTMENTS PAGE ====================
function setupInvestmentsPage() {
    const user = AppState.currentUser;
    
    const totalInvestment = user.investments?.reduce((sum, inv) => sum + inv.amount, 0) || 0;
    const totalValue = user.investments?.reduce((sum, inv) => sum + inv.value, 0) || 0;
    const totalReturns = totalValue - totalInvestment;

    const invested = document.getElementById('total-investment');
    const valued = document.getElementById('portfolio-value');
    const returns = document.getElementById('total-returns');

    if (invested) invested.textContent = '$' + totalInvestment.toLocaleString('en-US', { minimumFractionDigits: 2 });
    if (valued) valued.textContent = '$' + totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 });
    if (returns) {
        const percentage = totalInvestment > 0 ? ((totalReturns / totalInvestment) * 100).toFixed(1) : '0';
        returns.textContent = `+$${totalReturns.toLocaleString('en-US', { minimumFractionDigits: 2 })} (+${percentage}%)`;
    }

    const form = document.getElementById('invest-form');
    if (form) {
        form.removeEventListener('submit', handleInvestment);
        form.addEventListener('submit', handleInvestment);
    }
}

function handleInvestment(e) {
    e.preventDefault();
    
    const amount = parseFloat(document.getElementById('invest-amt')?.value) || 0;
    const user = AppState.currentUser;

    if (!amount || amount <= 0) {
        showErrorModal('Please enter a valid amount');
        return;
    }

    if (amount < 100) {
        showErrorModal('Minimum investment is $100');
        return;
    }

    if (amount > user.balance) {
        showErrorModal('Insufficient balance');
        return;
    }

    AppState.pendingTransaction = {
        type: 'investment',
        amount: amount,
        investmentType: document.getElementById('invest-type')?.value || 'mutual'
    };

    showOTPModal('investment');
}

// ==================== LOANS PAGE ====================
function setupLoansPage() {
    const user = AppState.currentUser;
    const loansList = document.getElementById('active-loans-list');
    
    if (!loansList) return;

    if (user.loans && user.loans.length > 0) {
        loansList.innerHTML = user.loans.map(loan => `
            <div style="padding: 1.5rem; background: rgba(99, 102, 241, 0.05); border-radius: 0.75rem; margin-bottom: 1rem; border-left: 4px solid var(--primary-color);">
                <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
                    <h4>${loan.type}</h4>
                    <span style="color: var(--primary-color); font-weight: 700;">EMI: $${loan.emi.toLocaleString()}</span>
                </div>
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; font-size: 0.9rem;">
                    <p><strong>Principal:</strong> $${loan.principal.toLocaleString()}</p>
                    <p><strong>Remaining:</strong> $${loan.remaining.toLocaleString()}</p>
                    <p><strong>Rate:</strong> ${loan.rate}%</p>
                    <p><strong>Tenure:</strong> ${loan.tenure} months</p>
                </div>
            </div>
        `).join('');
    } else {
        loansList.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--text-light);">No active loans</p>';
    }
}

function applyLoan(type) {
    const user = AppState.currentUser;
    const tier = SUBSCRIPTION_TIERS[user.subscription];

    if (!tier.features.loans) {
        showErrorModal('Loans are not available on your subscription tier. Please upgrade.');
        return;
    }

    showSuccessModal('Loan Application', `Your ${type} application has been initiated. We'll contact you within 24 hours.`);
}

// ==================== EMI CALCULATOR ====================
function setupEMICalculator() {
    const form = document.getElementById('emi-form');
    if (form) {
        form.removeEventListener('submit', (e) => {});
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            calculateEMI();
        });
    }

    syncEMIInputs();
}

function syncEMIInputs() {
    const inputs = {
        'loan-amt': 'loan-amt-slider',
        'loan-rate': 'loan-rate-slider',
        'loan-time': 'loan-time-slider'
    };

    Object.entries(inputs).forEach(([inputId, sliderId]) => {
        const input = document.getElementById(inputId);
        const slider = document.getElementById(sliderId);
        
        if (input && slider) {
            input.addEventListener('input', () => {
                slider.value = input.value;
                calculateEMI();
            });
            slider.addEventListener('input', () => {
                input.value = slider.value;
                calculateEMI();
            });
        }
    });

    setTimeout(() => calculateEMI(), 100);
}

function calculateEMI() {
    const principal = parseFloat(document.getElementById('loan-amt')?.value) || 0;
    const rate = parseFloat(document.getElementById('loan-rate')?.value) || 0;
    const months = parseInt(document.getElementById('loan-time')?.value) || 0;

    if (!principal || !months) return;

    const monthlyRate = rate / 100 / 12;
    const emi = monthlyRate === 0 
        ? principal / months
        : (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / 
          (Math.pow(1 + monthlyRate, months) - 1);

    const totalAmount = emi * months;
    const totalInterest = totalAmount - principal;

    const resultBox = document.getElementById('emi-result');
    if (resultBox) {
        resultBox.style.display = 'block';
        
        const emiValue = resultBox.querySelector('.emi-value');
        const totalValue = resultBox.querySelector('.total-value');
        const interestValue = resultBox.querySelector('.interest-value');
        const durationValue = resultBox.querySelector('.duration-value');

        if (emiValue) emiValue.textContent = '$' + emi.toFixed(2);
        if (totalValue) totalValue.textContent = '$' + totalAmount.toFixed(2);
        if (interestValue) interestValue.textContent = '$' + totalInterest.toFixed(2);
        if (durationValue) durationValue.textContent = (months / 12).toFixed(1) + ' years';
    }

    destroyChart('emi');
    const ctx = document.getElementById('emi-chart');
    if (ctx && typeof Chart !== 'undefined') {
        AppState.charts.emi = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Principal', 'Interest'],
                datasets: [{
                    data: [principal, totalInterest],
                    backgroundColor: ['rgba(16, 185, 129, 0.8)', 'rgba(239, 68, 68, 0.8)'],
                    borderColor: 'var(--bg-secondary)',
                    borderWidth: 2
                }]
            },
            options: { 
                responsive: true, 
                maintainAspectRatio: true,
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: (ctx) => `$${ctx.parsed.toFixed(2)}`
                        }
                    }
                }
            }
        });
    }
}

// ==================== FOREX TRADING ====================
function setupForexTrading() {
    const user = AppState.currentUser;
    const tier = SUBSCRIPTION_TIERS[user.subscription];

    if (!tier.features.forex) {
        document.getElementById('forex').innerHTML = '<div style="text-align: center; padding: 3rem;"><p>This is a premium feature. Please upgrade your subscription.</p></div>';
        return;
    }

    const fromAmount = document.getElementById('from-amount');
    const fromCurrency = document.getElementById('from-currency');
    const toCurrency = document.getElementById('to-currency');

    if (fromAmount) {
        fromAmount.removeEventListener('input', convertCurrency);
        fromAmount.addEventListener('input', convertCurrency);
    }
    if (fromCurrency) {
        fromCurrency.removeEventListener('change', convertCurrency);
        fromCurrency.addEventListener('change', convertCurrency);
    }
    if (toCurrency) {
        toCurrency.removeEventListener('change', convertCurrency);
        toCurrency.addEventListener('change', convertCurrency);
    }

    displayExchangeRates();
    convertCurrency();
}

function convertCurrency() {
    const from = document.getElementById('from-currency')?.value || 'USD';
    const to = document.getElementById('to-currency')?.value || 'EUR';
    const amount = parseFloat(document.getElementById('from-amount')?.value) || 0;

    const rates = { 
        'USD': 1, 
        'EUR': 0.9245, 
        'GBP': 0.8020, 
        'INR': 91.45, 
        'JPY': 151.50 
    };
    
    const converted = (amount * rates[to]) / rates[from];
    
    const toAmount = document.getElementById('to-amount');
    if (toAmount) toAmount.value = isNaN(converted) ? '' : converted.toFixed(2);
}

function displayExchangeRates() {
    const ratesList = document.getElementById('rates-list');
    if (!ratesList) return;

    const rates = [
        { pair: 'USD/EUR', rate: '0.9245', change: '-0.15%' },
        { pair: 'USD/GBP', rate: '0.8020', change: '+0.25%' },
        { pair: 'USD/INR', rate: '91.45', change: '+0.50%' },
        { pair: 'USD/JPY', rate: '151.50', change: '-0.30%' },
        { pair: 'EUR/GBP', rate: '0.8768', change: '+0.10%' }
    ];

    ratesList.innerHTML = rates.map(r => `
        <div style="display: flex; justify-content: space-between; padding: 0.75rem; border-bottom: 1px solid var(--border-color);">
            <span class="ticker" style="font-weight: 600;">${r.pair}</span>
            <span class="price" style="font-weight: 600;">${r.rate}</span>
            <span class="change ${r.change.includes('+') ? 'positive' : 'negative'}" style="color: ${r.change.includes('+') ? 'var(--success)' : 'var(--danger)'};">${r.change}</span>
        </div>
    `).join('');
}

// ==================== STATEMENTS ====================
function setupStatementsPage() {
    const user = AppState.currentUser;
    if (!user) return;

    const tbody = document.getElementById('statement-body');
    
    if (tbody) {
        if (!user.transactions || user.transactions.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 2rem;">No transactions found</td></tr>';
            return;
        }

        tbody.innerHTML = user.transactions.map((t, i) => `
            <tr>
                <td>${t.date}</td>
                <td>${t.desc}</td>
                <td>${t.category}</td>
                <td>${t.type === 'debit' ? '$' + Math.abs(t.amount).toFixed(2) : '-'}</td>
                <td>${t.type === 'credit' ? '$' + t.amount.toFixed(2) : '-'}</td>
                <td style="font-weight: 700;">$${(user.balance + (i * 100)).toFixed(2)}</td>
                <td><span style="color: var(--success); font-weight: 600;">✓</span></td>
            </tr>
        `).join('');
    }
}

function downloadStatement() {
    addNotification('success', 'Statement downloading...');
    setTimeout(() => {
        const user = AppState.currentUser;
        const fileName = `statement-${user.username}-${new Date().toISOString().split('T')[0]}.txt`;
        console.log(`📥 Downloaded: ${fileName}`);
    }, 1000);
}

function downloadStatementPDF() {
    const user = AppState.currentUser;
    if (!user) return;

    if (typeof jspdf === 'undefined' || !jspdf.jsPDF) {
        addNotification('error', 'PDF library not loaded');
        return;
    }

    try {
        const { jsPDF } = jspdf;
        const doc = new jsPDF();

        doc.setFontSize(16);
        doc.text('Bank Statement', 20, 20);
        doc.setFontSize(10);
        doc.text(`Account Holder: ${user.name}`, 20, 30);
        doc.text(`Account: ****${user.accountNumber.slice(-4)}`, 20, 40);
        doc.text(`Statement Date: ${new Date().toLocaleDateString()}`, 20, 50);
        
        let yPos = 65;
        doc.setFontSize(9);
        user.transactions.slice(0, 20).forEach(t => {
            doc.text(`${t.date} | ${t.desc.substring(0, 30)} | $${t.amount.toFixed(2)}`, 20, yPos);
            yPos += 6;
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
            }
        });

        doc.text(`Balance: $${user.balance.toFixed(2)}`, 20, yPos + 5);
        doc.save(`statement-${user.username}-${new Date().toISOString().split('T')[0]}.pdf`);
        addNotification('success', 'PDF Downloaded Successfully');
    } catch (error) {
        console.error('PDF Download Error:', error);
        addNotification('error', 'Failed to download PDF');
    }
}

function downloadStatementCSV() {
    const user = AppState.currentUser;
    if (!user) return;

    try {
        let csv = 'Date,Description,Category,Debit,Credit,Balance,Status\n';
        user.transactions.forEach(t => {
            csv += `${t.date},${t.desc},${t.category},${t.type === 'debit' ? Math.abs(t.amount).toFixed(2) : ''},${t.type === 'credit' ? t.amount.toFixed(2) : ''},${user.balance.toFixed(2)},Completed\n`;
        });

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `statement-${user.username}-${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        addNotification('success', 'CSV Downloaded Successfully');
    } catch (error) {
        console.error('CSV Download Error:', error);
        addNotification('error', 'Failed to download CSV');
    }
}

// ==================== ANALYTICS ====================
function setupAnalyticsPage() {
    setTimeout(() => {
        destroyChart('trend');
        destroyChart('category');
        destroyChart('income');

        const trendCtx = document.getElementById('spending-trend-chart')?.getContext('2d');
        if (trendCtx && typeof Chart !== 'undefined') {
            AppState.charts.trend = new Chart(trendCtx, {
                type: 'line',
                data: {
                    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                    datasets: [{
                        label: 'Spending ($)',
                        data: [1200, 1900, 900, 1500],
                        borderColor: 'rgba(99, 102, 241, 1)',
                        backgroundColor: 'rgba(99, 102, 241, 0.1)',
                        tension: 0.4,
                        fill: true,
                        borderWidth: 3,
                        pointRadius: 5,
                        pointHoverRadius: 7
                    }]
                },
                options: { 
                    responsive: true, 
                    maintainAspectRatio: true,
                    plugins: { legend: { display: true } }
                }
            });
        }

        const categoryCtx = document.getElementById('category-chart')?.getContext('2d');
        if (categoryCtx && typeof Chart !== 'undefined') {
            AppState.charts.category = new Chart(categoryCtx, {
                type: 'pie',
                data: {
                    labels: ['Food', 'Shopping', 'Transport', 'Entertainment'],
                    datasets: [{
                        data: [30, 25, 20, 25],
                        backgroundColor: [
                            'rgba(99, 102, 241, 0.8)',
                            'rgba(139, 92, 246, 0.8)',
                            'rgba(236, 72, 153, 0.8)',
                            'rgba(16, 185, 129, 0.8)'
                        ],
                        borderColor: 'var(--bg-secondary)',
                        borderWidth: 2
                    }]
                },
                options: { responsive: true, maintainAspectRatio: true }
            });
        }

        const incomeCtx = document.getElementById('income-expense-chart')?.getContext('2d');
        if (incomeCtx && typeof Chart !== 'undefined') {
            AppState.charts.income = new Chart(incomeCtx, {
                type: 'bar',
                data: {
                    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                    datasets: [
                        {
                            label: 'Income',
                            data: [1500, 1500, 1500, 1250],
                            backgroundColor: 'rgba(16, 185, 129, 0.8)',
                            borderColor: 'var(--success)',
                            borderWidth: 1
                        },
                        {
                            label: 'Expense',
                            data: [400, 600, 500, 425],
                            backgroundColor: 'rgba(239, 68, 68, 0.8)',
                            borderColor: 'var(--danger)',
                            borderWidth: 1
                        }
                    ]
                },
                options: { responsive: true, maintainAspectRatio: true }
            });
        }
    }, 100);
}

// ==================== PROFILE PAGE ====================
function setupProfilePage() {
    const user = AppState.currentUser;
    if (!user) return;

    const elements = {
        'profile-avatar': user.name.split(' ').map(n => n.charAt(0)).join('').toUpperCase().substring(0, 2),
        'profile-name': user.name,
        'profile-tier': SUBSCRIPTION_TIERS[user.subscription].name,
        'info-name': user.name,
        'info-email': user.email,
        'info-phone': user.phone,
        'info-dob': user.dob || 'Not provided',
        'info-address': user.address || 'Not provided',
        'account-holder': user.name
    };

    Object.entries(elements).forEach(([id, value]) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    });
}

function editProfile() {
    addNotification('info', 'Profile editing feature coming soon');
}

function changePassword() {
    addNotification('success', 'Password change initiated. Check your email');
}

function setupTwoFA() {
    addNotification('success', '✓ Two-Factor Auth enabled');
}

function viewSessions() {
    showSuccessModal('Active Sessions', 'Current Device (now) • Chrome on Windows');
}

function updateSecurityQuestions() {
    addNotification('success', '✓ Security questions updated');
}

function savePreferences() {
    addNotification('success', '✓ Preferences saved successfully');
}

function generateStatement() {
    addNotification('success', 'Statement generated and sent to your email');
}

// ==================== SUBSCRIPTION PAGE ====================
function setupSubscriptionPage() {
    const user = AppState.currentUser;
    if (!user) return;

    document.querySelectorAll('.plan-card').forEach(card => {
        const btn = card.querySelector('button');
        let planType = '';
        
        if (card.classList.contains('free-plan')) planType = 'free';
        else if (card.classList.contains('silver-plan')) planType = 'silver';
        else if (card.classList.contains('premium-plan')) planType = 'premium';
        
        if (user.subscription === planType && btn) {
            btn.textContent = '✓ Current Plan';
            btn.disabled = true;
            btn.style.opacity = '0.6';
        }
    });
}

function upgradePlan(plan) {
    const user = AppState.currentUser;
    if (user.subscription === plan) {
        addNotification('info', 'You are already on this plan');
        return;
    }

    showLoader();
    setTimeout(() => {
        hideLoader();
        user.subscription = plan;
        AppState.currentUser = user;
        updateUIWithUserData();
        setupSubscriptionPage();
        showSuccessModal('Plan Upgraded! 🎉', `Welcome to ${SUBSCRIPTION_TIERS[plan].name}!\n\nYou now have access to all premium features.`);
        addNotification('success', `Successfully upgraded to ${SUBSCRIPTION_TIERS[plan].name}`);
    }, 1500);
}

function currentPlan(plan) {
    addNotification('info', 'You are already on this plan');
}

// ==================== OTP & TRANSACTIONS ====================
function showOTPModal(transactionType) {
    const msg = document.getElementById('otp-message');
    if (msg) msg.textContent = `Verify your ${transactionType} - 6-digit OTP sent to your registered phone`;
    
    const modal = document.getElementById('otp-modal');
    if (modal) {
        modal.classList.remove('hidden');
        document.getElementById('otp-input')?.focus();
    }
    
    startOTPTimer();
}

function verifyOTP(e) {
    e.preventDefault();
    const otp = document.getElementById('otp-input')?.value;

    if (!otp || otp.length !== 6 || isNaN(otp)) {
        showErrorModal('Invalid OTP. Please enter 6 digits.');
        return;
    }

    showLoader();
    setTimeout(() => {
        hideLoader();
        closeModal('otp-modal');
        AppState.otpVerified = true;
        processTransaction();
    }, 1000);
}

function resendOTP() {
    addNotification('success', 'OTP resent to your registered phone');
    document.getElementById('otp-input')?.focus();
    startOTPTimer();
}

function startOTPTimer() {
    let seconds = 30;
    const timer = document.getElementById('timer');
    
    if (!timer) return;

    timer.textContent = `00:${seconds.toString().padStart(2, '0')}`;
    
    const interval = setInterval(() => {
        seconds--;
        if (timer) {
            timer.textContent = `00:${seconds.toString().padStart(2, '0')}`;
        }
        if (seconds <= 0) {
            clearInterval(interval);
            if (timer) {
                timer.textContent = 'Expired';
                timer.style.color = 'var(--danger)';
            }
        }
    }, 1000);
}

function processTransaction() {
    const transaction = AppState.pendingTransaction;
    if (!transaction) {
        showErrorModal('No pending transaction');
        return;
    }

    const user = AppState.currentUser;
    
    // Deduct amount
    user.balance -= transaction.amount;

    // Add to transaction history
    user.transactions.unshift({
        date: new Date().toISOString().split('T')[0],
        desc: transaction.name || transaction.billType || transaction.investmentType || 'Transaction',
        amount: transaction.amount,
        type: 'debit',
        category: transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)
    });

    // Save to app state
    AppState.currentUser = user;
    const userArray = Array.from(AppState.users.values());
    const userIndex = userArray.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
        AppState.users.set(user.id, user);
    }

    showSuccessModal('Transaction Successful! ✓', `$${transaction.amount.toFixed(2)} has been debited from your account`);
    updateDashboard();
    AppState.pendingTransaction = null;
    AppState.otpVerified = false;
    
    console.log(`✅ Transaction processed: $${transaction.amount}`);
}

// ==================== UI HELPERS ====================
function showSuccessModal(title, message) {
    const modal = document.getElementById('success-modal');
    if (!modal) return;

    const titleEl = modal.querySelector('#success-title');
    const msgEl = modal.querySelector('#success-message');

    if (titleEl) titleEl.textContent = title;
    if (msgEl) msgEl.textContent = message;
    
    modal.classList.remove('hidden');
}

function showErrorModal(message) {
    const modal = document.getElementById('error-modal');
    if (!modal) return;

    const msgEl = modal.querySelector('#error-message');
    if (msgEl) msgEl.textContent = message;
    
    modal.classList.remove('hidden');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('hidden');
        
        if (modalId === 'otp-modal') {
            const input = document.getElementById('otp-input');
            if (input) input.value = '';
        }
    }
}

function showLoader() {
    const loader = document.getElementById('global-loader');
    if (loader) loader.classList.remove('hidden');
}

function hideLoader() {
    const loader = document.getElementById('global-loader');
    if (loader) loader.classList.add('hidden');
}

function addNotification(type, message) {
    const toast = document.getElementById('notification-toast');
    if (!toast) {
        console.warn('Notification toast not found');
        return;
    }

    toast.textContent = message;
    toast.classList.remove('hidden');
    
    const colors = {
        'success': 'var(--success)',
        'error': 'var(--danger)',
        'warning': 'var(--warning)',
        'info': 'var(--primary-color)'
    };
    
    toast.style.backgroundColor = colors[type] || colors['info'];
    
    setTimeout(() => toast.classList.add('hidden'), 3000);
    
    console.log(`[${type.toUpperCase()}] ${message}`);
}

function toggleBalance() {
    const display = document.getElementById('balance-amount');
    if (display) {
        const isVisible = display.textContent !== '****';
        display.textContent = isVisible 
            ? '****'
            : `$${AppState.currentUser.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    AppState.theme = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
    localStorage.setItem('theme', AppState.theme);
    console.log(`✅ Theme changed to ${AppState.theme}`);
}

// ==================== NOTIFICATIONS ====================
function setupNotifications() {
    const notificationBtn = document.getElementById('notification-btn');
    const notificationPanel = document.getElementById('notification-panel');

    if (notificationBtn && notificationPanel) {
        notificationBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            notificationPanel.classList.toggle('hidden');
            updateNotificationsList();
        });

        document.addEventListener('click', (e) => {
            if (e.target !== notificationBtn && !notificationPanel.contains(e.target)) {
                notificationPanel.classList.add('hidden');
            }
        });
    }
}

function updateNotificationsList() {
    const notificationsList = document.getElementById('notifications-list');
    if (!notificationsList) return;

    const notifications = [
        { message: 'Payment received: $500.00', time: '2 minutes ago', icon: '✓' },
        { message: 'New feature: Forex Trading available', time: '1 hour ago', icon: '⭐' },
        { message: 'Unusual login detected from new device', time: '3 hours ago', icon: '⚠️' },
        { message: 'Monthly statement ready for download', time: '1 day ago', icon: '📋' }
    ];
    
    notificationsList.innerHTML = notifications.map(n => `
        <div class="notification-item">
            <span style="margin-right: 0.5rem;">${n.icon}</span>
            <div>
                <p style="margin: 0; font-weight: 600;">${n.message}</p>
                <p class="notification-time">${n.time}</p>
            </div>
        </div>
    `).join('');
}

function clearNotifications() {
    updateNotificationsList();
    addNotification('success', 'Notifications cleared');
}

// ==================== USER MENU ====================
function setupUserMenu() {
    const userMenuBtn = document.getElementById('user-menu-btn');
    const userDropdown = document.getElementById('user-dropdown');

    if (userMenuBtn && userDropdown) {
        userMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            userDropdown.classList.toggle('hidden');
        });

        document.addEventListener('click', (e) => {
            if (e.target !== userMenuBtn && !userDropdown.contains(e.target)) {
                userDropdown.classList.add('hidden');
            }
        });
    }
}

// ==================== UTILITIES ====================
function generateAccountNumber() {
    return Math.floor(Math.random() * 9000000000 + 1000000000).toString();
}

function showForgotPassword() {
    addNotification('info', 'Password reset link sent to your email');
}

function refreshData() {
    showLoader();
    setTimeout(() => {
        hideLoader();
        updateDashboard();
        addNotification('success', 'Data refreshed successfully');
    }, 1000);
}

function contactAdvisor() { 
    showSuccessModal('Advisor Contact', 'Your request has been sent. We\'ll contact you within 2 hours.'); 
}

function schedulePlanning() { 
    showSuccessModal('Session Scheduled', 'Your financial planning session is confirmed for tomorrow at 2 PM'); 
}

// ==================== EVENT SETUP ====================
function setupEventListeners() {
    try {
        setupAuthForms();
        setupNotifications();
        setupUserMenu();

        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal-overlay');
                if (modal) closeModal(modal.id);
            });
        });

        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', toggleTheme);
        }

        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeModal(modal.id);
            });
        });

        // Prevent form double submission
        document.querySelectorAll('form').forEach(form => {
            form.addEventListener('submit', function(e) {
                if (this.classList.contains('submitting')) {
                    e.preventDefault();
                    return false;
                }
                this.classList.add('submitting');
                setTimeout(() => this.classList.remove('submitting'), 1000);
            });
        });

        console.log('✅ Event listeners setup complete');
    } catch (error) {
        console.error('❌ Error setting up event listeners:', error);
    }
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', initializeApp);

// Handle page visibility
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        console.log('⏸️ App paused');
    } else {
        console.log('▶️ App resumed');
    }
});

// Handle network status
window.addEventListener('online', () => {
    addNotification('success', 'Connection restored');
    console.log('✅ Online');
});

window.addEventListener('offline', () => {
    addNotification('warning', 'Connection lost');
    console.log('❌ Offline');
});
