// Additional features for Dating Connect App - FIXED VERSION
// Profile picture navigation and love animation library

import { 
    getAuth,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

import { 
    getFirestore, 
    doc, 
    getDoc,
    collection,
    addDoc,
    serverTimestamp,
    setDoc,
    onSnapshot,
    updateDoc,
    query,
    orderBy,
    limit
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Firebase configuration (same as your app.js)
const firebaseConfig = {
    apiKey: "AIzaSyC9uL_BX14Z6rRpgG4MT9Tca1opJl8EviQ",
    authDomain: "dating-connect.firebaseapp.com",
    projectId: "dating-connect",
    storageBucket: "dating-connect.appspot.com",
    messagingSenderId: "1062172180210",
    appId: "1:1062172180210:web:0c9b3c1578a5dbae58da6b"
};

// Initialize Firebase
const app = window.app || (() => {
    try {
        return window.initializeApp(firebaseConfig);
    } catch (e) {
        console.log('Firebase already initialized');
        return window.app;
    }
})();

const auth = getAuth(app);
const db = getFirestore(app);

// Animation library configuration
const ANIMATION_EMOJIS = [
    { emoji: '❤️', name: 'love', animation: 'heartRain' },
    { emoji: '🎈', name: 'balloons', animation: 'balloonPop' },
    { emoji: '💖', name: 'sparkling_heart', animation: 'sparklingHearts' },
    { emoji: '😍', name: 'heart_eyes', animation: 'heartEyes' },
    { emoji: '💕', name: 'two_hearts', animation: 'doubleHearts' },
    { emoji: '💘', name: 'cupid', animation: 'cupidArrow' },
    { emoji: '💝', name: 'gift_heart', animation: 'giftHearts' },
    { emoji: '💓', name: 'beating_heart', animation: 'beatingHeart' },
    { emoji: '💗', name: 'growing_heart', animation: 'growingHeart' },
    { emoji: '💞', name: 'revolving_hearts', animation: 'revolvingHearts' },
    { emoji: '🎉', name: 'party', animation: 'partyCelebration' },
    { emoji: '✨', name: 'sparkles', animation: 'magicSparkles' }
];

// Global variables
let animationLibraryOpen = false;
let userHasPremium = false;
let currentUser = null;
let chatPartnerId = null;
let playedAnimations = new Set();
let animationListenerUnsubscribe = null;
let lastProcessedMessageTime = 0;
let currentThreadId = null;

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('Additional features initializing...');
    loadAnimationStyles();
    
    // Load played animations from localStorage
    loadPlayedAnimations();
    
    // Set up auth state listener
    onAuthStateChanged(auth, (user) => {
        if (user) {
            currentUser = user;
            console.log('User authenticated in additional.js:', user.email);
            initializeFeatures();
        } else {
            console.log('No user logged in');
            currentUser = null;
            cleanupAnimationListener();
            playedAnimations.clear();
        }
    });
});

// Load played animations from localStorage
function loadPlayedAnimations() {
    try {
        const stored = localStorage.getItem('playedAnimations');
        if (stored) {
            const data = JSON.parse(stored);
            playedAnimations = new Set(data.animations || []);
            lastProcessedMessageTime = data.lastProcessedTime || 0;
            console.log('Loaded played animations:', playedAnimations.size);
        }
    } catch (error) {
        console.error('Error loading played animations:', error);
    }
}

// Save played animations to localStorage
function savePlayedAnimations() {
    try {
        const data = {
            animations: Array.from(playedAnimations),
            lastProcessedTime: lastProcessedMessageTime,
            timestamp: Date.now()
        };
        localStorage.setItem('playedAnimations', JSON.stringify(data));
    } catch (error) {
        console.error('Error saving played animations:', error);
    }
}

// Clean up animation listener
function cleanupAnimationListener() {
    if (animationListenerUnsubscribe) {
        animationListenerUnsubscribe();
        animationListenerUnsubscribe = null;
        console.log('Animation listener cleaned up');
    }
}

// Initialize features after auth
function initializeFeatures() {
    console.log('Initializing additional features for user:', currentUser.email);
    
    // Get chat partner ID from URL if on chat page
    if (window.location.pathname.includes('chat.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        chatPartnerId = urlParams.get('id');
        currentThreadId = [currentUser.uid, chatPartnerId].sort().join('_');
        console.log('Chat partner ID:', chatPartnerId);
        console.log('Thread ID:', currentThreadId);
    }
    
    initProfilePictureNavigation();
    initAnimationLibrary();
    checkPremiumStatus();
    
    // Set up animation listener for chat page
    if (window.location.pathname.includes('chat.html') && chatPartnerId) {
        setTimeout(() => {
            setupAnimationListener();
        }, 2000);
    }
}

// Initialize profile picture navigation
function initProfilePictureNavigation() {
    if (window.location.pathname.includes('chat.html')) {
        const chatPartnerImage = document.getElementById('chatPartnerImage');
        if (chatPartnerImage) {
            chatPartnerImage.style.cursor = 'pointer';
            chatPartnerImage.title = 'View Profile';
            chatPartnerImage.addEventListener('click', navigateToProfile);
            console.log('Profile picture navigation enabled');
        } else {
            console.log('Chat partner image not found, retrying...');
            setTimeout(initProfilePictureNavigation, 1000);
        }
    }
}

// Navigate to user profile from chat
function navigateToProfile() {
    const urlParams = new URLSearchParams(window.location.search);
    const profileId = urlParams.get('id');
    if (profileId) {
        window.location.href = `profile.html?id=${profileId}`;
    }
}

// Initialize animation library with improved button placement
function initAnimationLibrary() {
    if (window.location.pathname.includes('chat.html')) {
        addAnimationLibraryButton();
        createAnimationLibraryModal();
        setupInputFocusHandling();
        console.log('Animation library initialized');
    }
}

// Add animation library button with proper positioning
function addAnimationLibraryButton() {
    const chatInputContainer = document.querySelector('.chat-input-container');
    if (!chatInputContainer) {
        console.log('Chat input container not found, retrying...');
        setTimeout(addAnimationLibraryButton, 1000);
        return;
    }

    // Remove existing button if any
    const existingBtn = document.getElementById('animationLibraryBtn');
    if (existingBtn) {
        existingBtn.remove();
    }

    const animationBtn = document.createElement('button');
    animationBtn.id = 'animationLibraryBtn';
    animationBtn.className = 'animation-btn';
    animationBtn.innerHTML = '<i class="fas fa-magic"></i>';
    animationBtn.title = 'Love Animations';
    animationBtn.addEventListener('click', toggleAnimationLibrary);

    // Insert at the beginning of the chat input container
    const messageInput = document.getElementById('messageInput');
    if (messageInput && messageInput.parentNode === chatInputContainer) {
        chatInputContainer.insertBefore(animationBtn, messageInput);
    } else {
        chatInputContainer.insertBefore(animationBtn, chatInputContainer.firstChild);
    }
    
    console.log('Animation button added to chat input');
}

// Set up input focus handling for responsive width
function setupInputFocusHandling() {
    const messageInput = document.getElementById('messageInput');
    const animationBtn = document.getElementById('animationLibraryBtn');
    
    if (!messageInput || !animationBtn) {
        console.log('Input or button not found, retrying...');
        setTimeout(setupInputFocusHandling, 1000);
        return;
    }

    // Add focus event to hide animation button
    messageInput.addEventListener('focus', () => {
        animationBtn.style.display = 'none';
        // Expand input width when focused
        messageInput.style.width = 'calc(100% - 100px)';
    });

    // Add blur event to show animation button
    messageInput.addEventListener('blur', () => {
        setTimeout(() => {
            animationBtn.style.display = 'flex';
            // Shrink input width when not focused
            messageInput.style.width = 'calc(100% - 150px)';
        }, 100);
    });

    // Initial setup
    animationBtn.style.display = 'flex';
    messageInput.style.width = 'calc(100% - 150px)';
    messageInput.style.transition = 'width 0.3s ease';
    
    console.log('Input focus handling setup complete');
}

// Create animation library modal
function createAnimationLibraryModal() {
    if (document.getElementById('animationLibraryModal')) return;

    const modal = document.createElement('div');
    modal.id = 'animationLibraryModal';
    modal.className = 'animation-modal';
    modal.innerHTML = `
        <div class="animation-modal-content">
            <div class="animation-modal-header">
                <h3>Love Animations</h3>
                <button class="close-animation-modal">&times;</button>
            </div>
            <div class="animation-grid" id="animationGrid">
                ${ANIMATION_EMOJIS.map(anim => `
                    <div class="animation-item" data-animation="${anim.animation}">
                        <span class="animation-emoji">${anim.emoji}</span>
                        <span class="animation-name">${anim.name.replace('_', ' ')}</span>
                    </div>
                `).join('')}
            </div>
            <div class="animation-premium-notice" id="premiumNotice" style="display: none;">
                <i class="fas fa-crown"></i>
                <p>Premium feature: Upgrade to $200 lifetime plan to send love animations</p>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector('.close-animation-modal').addEventListener('click', closeAnimationLibrary);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeAnimationLibrary();
    });

    const animationItems = modal.querySelectorAll('.animation-item');
    animationItems.forEach(item => {
        item.addEventListener('click', () => selectAnimation(item.dataset.animation));
    });
    
    console.log('Animation modal created');
}

// Toggle animation library
function toggleAnimationLibrary() {
    const modal = document.getElementById('animationLibraryModal');
    if (!modal) return;

    if (animationLibraryOpen) {
        closeAnimationLibrary();
    } else {
        openAnimationLibrary();
    }
}

// Open animation library
function openAnimationLibrary() {
    const modal = document.getElementById('animationLibraryModal');
    if (!modal) return;

    modal.style.display = 'block';
    animationLibraryOpen = true;

    const premiumNotice = document.getElementById('premiumNotice');
    if (premiumNotice) {
        premiumNotice.style.display = userHasPremium ? 'none' : 'flex';
    }

    const animationItems = document.querySelectorAll('.animation-item');
    animationItems.forEach(item => {
        if (!userHasPremium) {
            item.classList.add('premium-locked');
        } else {
            item.classList.remove('premium-locked');
        }
    });
    
    console.log('Animation library opened');
}

// Close animation library
function closeAnimationLibrary() {
    const modal = document.getElementById('animationLibraryModal');
    if (!modal) return;

    modal.style.display = 'none';
    animationLibraryOpen = false;
}

// Select animation
async function selectAnimation(animationType) {
    if (!userHasPremium) {
        showNotification('Premium feature: Upgrade to $200 lifetime plan to send love animations', 'warning');
        return;
    }

    try {
        const animationData = ANIMATION_EMOJIS.find(anim => anim.animation === animationType);
        if (!animationData) return;

        await sendAnimationMessage(animationData);
        closeAnimationLibrary();
        showNotification('Animation sent!', 'success');
    } catch (error) {
        console.error('Error sending animation:', error);
        showNotification('Error sending animation', 'error');
    }
}

// Send animation message with proper read status tracking
async function sendAnimationMessage(animationData) {
    if (!currentUser || !chatPartnerId || !currentThreadId) {
        console.error('Cannot send animation: missing user, chat partner, or thread ID');
        return;
    }

    try {
        const messageData = {
            senderId: currentUser.uid,
            text: `Sent ${animationData.name.replace('_', ' ')} animation ${animationData.emoji}`,
            animation: animationData.animation,
            emoji: animationData.emoji,
            animationName: animationData.name,
            read: false,
            timestamp: serverTimestamp(),
            type: 'animation',
            messageId: generateMessageId()
        };

        const docRef = await addDoc(collection(db, 'conversations', currentThreadId, 'messages'), messageData);
        
        // Update conversation with animation message
        await setDoc(doc(db, 'conversations', currentThreadId), {
            participants: [currentUser.uid, chatPartnerId],
            lastMessage: {
                text: `Sent ${animationData.name.replace('_', ' ')} animation`,
                senderId: currentUser.uid,
                timestamp: serverTimestamp()
            },
            updatedAt: serverTimestamp()
        }, { merge: true });

        console.log('Animation message sent:', animationData.name);

    } catch (error) {
        console.error('Error sending animation message:', error);
        throw error;
    }
}

// Generate unique message ID for tracking
function generateMessageId() {
    return 'anim_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Check premium status for unlimited chat points
async function checkPremiumStatus() {
    if (!currentUser) return;

    try {
        const userRef = doc(db, 'users', currentUser.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
            const userData = userSnap.data();
            // Check for lifetime plan OR unlimited chat points (9999)
            userHasPremium = (userData.paymentHistory && 
                userData.paymentHistory.some(payment => 
                    (payment.plan === 'lifetime' && payment.status === 'approved') ||
                    (userData.chatPoints >= 9999) // Unlimited points
                ));
            
            console.log('Premium status:', userHasPremium);
            addPremiumBadges();
        }
    } catch (error) {
        console.error('Error checking premium status:', error);
    }
}

// Add premium badges to any user with unlimited plan
async function addPremiumBadges() {
    console.log('Checking for premium users to add badges');

    if (window.location.pathname.includes('mingle.html')) {
        setTimeout(async () => {
            const profileCards = document.querySelectorAll('.profile-card');
            for (const card of profileCards) {
                const profileId = card.dataset.profileId;
                if (profileId) {
                    try {
                        const userRef = doc(db, 'users', profileId);
                        const userSnap = await getDoc(userRef);
                        
                        if (userSnap.exists()) {
                            const userData = userSnap.data();
                            const isPremium = userData.paymentHistory && 
                                userData.paymentHistory.some(payment => 
                                    (payment.plan === 'lifetime' && payment.status === 'approved') ||
                                    (userData.chatPoints >= 9999)
                                );
                            
                            if (isPremium && !card.querySelector('.premium-badge')) {
                                const premiumBadge = document.createElement('div');
                                premiumBadge.className = 'premium-badge';
                                premiumBadge.innerHTML = '<i class="fas fa-crown"></i> PREMIUM';
                                card.appendChild(premiumBadge);
                                console.log('Premium badge added to profile:', profileId);
                            }
                        }
                    } catch (error) {
                        console.error('Error checking premium status for profile:', profileId, error);
                    }
                }
            }
        }, 1000);
    }

    if (window.location.pathname.includes('profile.html')) {
        setTimeout(async () => {
            const urlParams = new URLSearchParams(window.location.search);
            const profileId = urlParams.get('id');
            
            if (profileId) {
                try {
                    const userRef = doc(db, 'users', profileId);
                    const userSnap = await getDoc(userRef);
                    
                    if (userSnap.exists()) {
                        const userData = userSnap.data();
                        const isPremium = userData.paymentHistory && 
                            userData.paymentHistory.some(payment => 
                                (payment.plan === 'lifetime' && payment.status === 'approved') ||
                                (userData.chatPoints >= 9999)
                            );
                        
                        if (isPremium) {
                            const profileHeader = document.querySelector('.profile-header') || 
                                                document.querySelector('.profile-info') ||
                                                document.querySelector('.profile-details');
                            if (profileHeader && !profileHeader.querySelector('.premium-badge')) {
                                const premiumBadge = document.createElement('div');
                                premiumBadge.className = 'premium-badge';
                                premiumBadge.innerHTML = '<i class="fas fa-crown"></i> PREMIUM MEMBER';
                                profileHeader.appendChild(premiumBadge);
                                console.log('Premium badge added to profile page:', profileId);
                            }
                        }
                    }
                } catch (error) {
                    console.error('Error checking premium status for profile:', profileId, error);
                }
            }
        }, 1000);
    }
}

// Setup animation listener with read status marking
function setupAnimationListener() {
    if (!currentUser || !chatPartnerId || !currentThreadId) {
        console.log('Cannot setup animation listener: missing user, chat partner, or thread ID');
        return;
    }

    // Clean up existing listener
    cleanupAnimationListener();
    
    const messagesQuery = query(
        collection(db, 'conversations', currentThreadId, 'messages'),
        orderBy('timestamp', 'desc'),
        limit(50)
    );
    
    animationListenerUnsubscribe = onSnapshot(messagesQuery, (snapshot) => {
        snapshot.docChanges().forEach(change => {
            if (change.type === 'added') {
                const message = change.doc.data();
                const messageId = change.doc.id;
                const messageTime = message.timestamp?.toMillis?.() || Date.now();
                
                // Process animation messages from partner
                if (message.type === 'animation' && 
                    message.senderId !== currentUser.uid &&
                    messageTime > lastProcessedMessageTime) {
                    
                    const animationId = message.messageId || 
                                      `${message.senderId}_${message.animation}_${messageTime}`;
                    
                    // Check if we've already played this animation
                    if (!playedAnimations.has(animationId)) {
                        console.log('New animation received:', message.animationName);
                        
                        // Mark as played
                        playedAnimations.add(animationId);
                        lastProcessedMessageTime = Math.max(lastProcessedMessageTime, messageTime);
                        savePlayedAnimations();
                        
                        // MARK MESSAGE AS READ in Firestore
                        markAnimationMessageAsRead(messageId);
                        
                        // Trigger the animation
                        triggerAnimation(message.animation);
                        showNotification(`${message.emoji} ${message.animationName} animation received!`, 'info');
                    } else {
                        console.log('Animation already played, skipping:', animationId);
                    }
                }
            }
        });
    });
    
    console.log('Animation listener setup complete with read status tracking');
}

// Mark animation message as read in Firestore
async function markAnimationMessageAsRead(messageId) {
    if (!currentThreadId || !messageId) return;
    
    try {
        const messageRef = doc(db, 'conversations', currentThreadId, 'messages', messageId);
        await updateDoc(messageRef, {
            read: true
        });
        console.log('Animation message marked as read:', messageId);
    } catch (error) {
        console.error('Error marking animation message as read:', error);
    }
}

// Trigger animation based on type
function triggerAnimation(animationType) {
    const effectContainer = document.createElement('div');
    effectContainer.className = 'animation-effect';
    document.body.appendChild(effectContainer);

    switch(animationType) {
        case 'heartRain': createHeartRain(effectContainer); break;
        case 'balloonPop': createBalloonPop(effectContainer); break;
        case 'sparklingHearts': createSparklingHearts(effectContainer); break;
        case 'heartEyes': createHeartEyes(effectContainer); break;
        case 'doubleHearts': createDoubleHearts(effectContainer); break;
        case 'cupidArrow': createCupidArrow(effectContainer); break;
        case 'giftHearts': createGiftHearts(effectContainer); break;
        case 'beatingHeart': createBeatingHeart(effectContainer); break;
        case 'growingHeart': createGrowingHeart(effectContainer); break;
        case 'revolvingHearts': createRevolvingHearts(effectContainer); break;
        case 'partyCelebration': createPartyCelebration(effectContainer); break;
        case 'magicSparkles': createMagicSparkles(effectContainer); break;
        default: createHeartRain(effectContainer);
    }

    setTimeout(() => {
        if (effectContainer.parentNode) {
            effectContainer.parentNode.removeChild(effectContainer);
        }
    }, 5000);
}

// Animation functions (all 12)
function createHeartRain(container) {
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.className = 'heart';
            heart.innerHTML = '❤️';
            heart.style.left = Math.random() * 100 + 'vw';
            heart.style.fontSize = (Math.random() * 20 + 15) + 'px';
            heart.style.animationDuration = (Math.random() * 2 + 2) + 's';
            container.appendChild(heart);
        }, i * 100);
    }
}

function createBalloonPop(container) {
    for (let i = 0; i < 30; i++) {
        setTimeout(() => {
            const balloon = document.createElement('div');
            balloon.className = 'balloon';
            balloon.style.left = Math.random() * 100 + 'vw';
            balloon.style.background = `hsl(${Math.random() * 360}, 100%, 65%)`;
            balloon.style.animationDuration = (Math.random() * 2 + 3) + 's';
            container.appendChild(balloon);
        }, i * 150);
    }
}

function createSparklingHearts(container) {
    for (let i = 0; i < 40; i++) {
        setTimeout(() => {
            const sparkle = document.createElement('div');
            sparkle.className = 'sparkle';
            sparkle.innerHTML = '💖';
            sparkle.style.left = Math.random() * 100 + 'vw';
            sparkle.style.fontSize = (Math.random() * 20 + 20) + 'px';
            sparkle.style.animationDuration = (Math.random() * 1 + 2) + 's';
            container.appendChild(sparkle);
        }, i * 80);
    }
}

function createHeartEyes(container) {
    for (let i = 0; i < 25; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.className = 'heart';
            heart.innerHTML = '😍';
            heart.style.left = Math.random() * 100 + 'vw';
            heart.style.fontSize = (Math.random() * 25 + 25) + 'px';
            heart.style.animationDuration = (Math.random() * 2 + 2.5) + 's';
            container.appendChild(heart);
        }, i * 120);
    }
}

function createDoubleHearts(container) {
    for (let i = 0; i < 35; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.className = 'heart';
            heart.innerHTML = Math.random() > 0.5 ? '💕' : '❤️';
            heart.style.left = Math.random() * 100 + 'vw';
            heart.style.fontSize = (Math.random() * 20 + 18) + 'px';
            heart.style.animationDuration = (Math.random() * 2 + 2) + 's';
            container.appendChild(heart);
        }, i * 90);
    }
}

function createCupidArrow(container) {
    for (let i = 0; i < 15; i++) {
        setTimeout(() => {
            const arrow = document.createElement('div');
            arrow.className = 'cupid-arrow';
            arrow.innerHTML = '💘';
            arrow.style.left = Math.random() * 100 + 'vw';
            arrow.style.top = Math.random() * 100 + 'vh';
            arrow.style.animationDuration = (Math.random() * 1 + 2) + 's';
            container.appendChild(arrow);
        }, i * 200);
    }
}

function createGiftHearts(container) {
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const gift = document.createElement('div');
            gift.className = 'gift';
            gift.innerHTML = '💝';
            gift.style.left = Math.random() * 100 + 'vw';
            gift.style.fontSize = (Math.random() * 15 + 20) + 'px';
            gift.style.animationDuration = (Math.random() * 1 + 2.5) + 's';
            container.appendChild(gift);
        }, i * 150);
    }
}

function createBeatingHeart(container) {
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.className = 'beating-heart';
            heart.innerHTML = '💓';
            heart.style.left = Math.random() * 100 + 'vw';
            heart.style.top = Math.random() * 100 + 'vh';
            heart.style.animationDuration = '1.5s';
            container.appendChild(heart);
        }, i * 200);
    }
}

function createGrowingHeart(container) {
    for (let i = 0; i < 25; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.className = 'growing-heart';
            heart.innerHTML = '💗';
            heart.style.left = Math.random() * 100 + 'vw';
            heart.style.top = Math.random() * 100 + 'vh';
            heart.style.animationDuration = (Math.random() * 1 + 2) + 's';
            container.appendChild(heart);
        }, i * 150);
    }
}

function createRevolvingHearts(container) {
    for (let i = 0; i < 18; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.className = 'revolving-heart';
            heart.innerHTML = '💞';
            heart.style.left = '50%';
            heart.style.top = '50%';
            heart.style.animationDuration = '3s';
            container.appendChild(heart);
        }, i * 166);
    }
}

function createPartyCelebration(container) {
    for (let i = 0; i < 30; i++) {
        setTimeout(() => {
            const party = document.createElement('div');
            party.className = 'party';
            party.innerHTML = '🎉';
            party.style.left = Math.random() * 100 + 'vw';
            party.style.top = Math.random() * 100 + 'vh';
            party.style.fontSize = (Math.random() * 15 + 15) + 'px';
            party.style.animationDuration = (Math.random() * 1 + 1.5) + 's';
            container.appendChild(party);
        }, i * 100);
    }
}

function createMagicSparkles(container) {
    for (let i = 0; i < 40; i++) {
        setTimeout(() => {
            const sparkle = document.createElement('div');
            sparkle.className = 'sparkle';
            sparkle.innerHTML = '✨';
            sparkle.style.left = Math.random() * 100 + 'vw';
            sparkle.style.top = Math.random() * 100 + 'vh';
            sparkle.style.fontSize = (Math.random() * 20 + 15) + 'px';
            sparkle.style.animationDuration = (Math.random() * 1 + 2) + 's';
            sparkle.style.animationName = 'magicFloat';
            container.appendChild(sparkle);
        }, i * 75);
    }
}

// Load animation styles with improved responsive design
function loadAnimationStyles() {
    if (document.getElementById('animation-styles')) return;

    const styles = `
        /* Animation Library Styles - IMPROVED */
        .chat-input-container {
            
            transition: all 0.3s ease;
        }
        
        .animation-btn {
            background: var(--accent-color);
            border: none;
            border-radius: 50%;
            width: 30px;
            height: 30px;
            color: white;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 16px;
            transition: all 0.3s ease;
            flex-shrink: 1;
        }
        
        .animation-btn:hover { 
            background: var(--accent-dark); 
            transform: scale(1.1); 
        }
        
        #messageInput {
            transition: width 0.3s ease;
            flex: 1;
        }
        
        .animation-modal { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 10000; }
        .animation-modal-content { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); background: white; border-radius: 15px; width: 90%; max-width: 500px; max-height: 80vh; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.3); }
        .animation-modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px; border-bottom: 1px solid #eee; background: var(--accent-color); color: white; }
        .animation-modal-header h3 { margin: 0; font-size: 1.2rem; }
        .close-animation-modal { background: none; border: none; color: white; font-size: 24px; cursor: pointer; padding: 0; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; }
        .animation-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; padding: 20px; max-height: 400px; overflow-y: auto; }
        .animation-item { display: flex; flex-direction: column; align-items: center; padding: 15px 10px; border-radius: 10px; cursor: pointer; transition: all 0.3s ease; border: 2px solid transparent; position: relative; }
        .animation-item:hover { background: #f0f0f0; transform: translateY(-2px); }
        .animation-item.premium-locked { opacity: 0.6; cursor: not-allowed; }
        .animation-item.premium-locked::after { content: '👑'; position: absolute; top: 5px; right: 5px; font-size: 12px; }
        .animation-emoji { font-size: 2rem; margin-bottom: 8px; }
        .animation-name { font-size: 0.8rem; text-align: center; text-transform: capitalize; color: #666; }
        .animation-premium-notice { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 15px; background: #fff3cd; border-top: 1px solid #ffeaa7; color: #856404; }
        .animation-premium-notice i { color: #ffd700; }
        .premium-badge { background: linear-gradient(45deg, #FFD700, #FFA500); color: white; padding: 8px 15px; border-radius: 20px; font-size: 12px; font-weight: bold; display: inline-flex; align-items: center; gap: 5px; margin: 10px; box-shadow: 0 2px 5px rgba(0,0,0,0.2); z-index: 100; }

        /* Animation Elements */
        .animation-effect { position: fixed; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 9999; }
        .heart { position: absolute; color: #ff4081; font-size: 20px; animation: floatUp 3s ease-in-out forwards; }
        .balloon { position: absolute; width: 30px; height: 40px; background: #ff4081; border-radius: 50%; animation: floatUp 4s ease-in-out forwards; }
        .balloon::before { content: ''; position: absolute; bottom: -10px; left: 50%; transform: translateX(-50%); width: 2px; height: 20px; background: #ff4081; }
        .sparkle { position: absolute; font-size: 24px; animation: sparkleSpin 2s ease-in-out forwards; }
        .cupid-arrow { position: absolute; font-size: 30px; animation: cupidFly 2s ease-in-out forwards; }
        .gift { position: absolute; font-size: 25px; animation: giftFall 3s ease-in-out forwards; }
        .beating-heart { position: absolute; font-size: 25px; animation: heartbeat 1.5s ease-in-out infinite; }
        .growing-heart { position: absolute; font-size: 20px; animation: growHeart 2s ease-in-out forwards; }
        .revolving-heart { position: absolute; font-size: 22px; animation: revolve 3s linear infinite; }
        .party { position: absolute; font-size: 20px; animation: partyPop 2s ease-out forwards; }

        /* Animation Keyframes */
        @keyframes floatUp {
            0% { transform: translateY(100vh) scale(0); opacity: 1; }
            100% { transform: translateY(-100px) scale(1); opacity: 0; }
        }
        @keyframes sparkleSpin {
            0% { transform: translateY(100vh) rotate(0deg) scale(0); opacity: 1; }
            50% { transform: translateY(50vh) rotate(180deg) scale(1); opacity: 1; }
            100% { transform: translateY(-50px) rotate(360deg) scale(0); opacity: 0; }
        }
        @keyframes cupidFly {
            0% { transform: translateX(-100px) translateY(100vh) rotate(-45deg); opacity: 0; }
            50% { transform: translateX(50vw) translateY(50vh) rotate(0deg); opacity: 1; }
            100% { transform: translateX(100vw) translateY(-100px) rotate(45deg); opacity: 0; }
        }
        @keyframes giftFall {
            0% { transform: translateY(-100px) scale(0) rotate(0deg); opacity: 0; }
            30% { transform: translateY(50vh) scale(1) rotate(180deg); opacity: 1; }
            100% { transform: translateY(100vh) scale(0.5) rotate(360deg); opacity: 0; }
        }
        @keyframes heartbeat {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.3); }
        }
        @keyframes growHeart {
            0% { transform: scale(0.1); opacity: 0; }
            50% { transform: scale(1.5); opacity: 1; }
            100% { transform: scale(1); opacity: 0; }
        }
        @keyframes revolve {
            0% { transform: rotate(0deg) translateX(50px) rotate(0deg); }
            100% { transform: rotate(360deg) translateX(50px) rotate(-360deg); }
        }
        @keyframes partyPop {
            0% { transform: scale(0) rotate(0deg); opacity: 0; }
            50% { transform: scale(1.2) rotate(180deg); opacity: 1; }
            100% { transform: scale(1) rotate(360deg); opacity: 0; }
        }
        @keyframes magicFloat {
            0% { transform: translateY(100vh) rotate(0deg) scale(0); opacity: 0; }
            50% { transform: translateY(50vh) rotate(180deg) scale(1); opacity: 1; }
            100% { transform: translateY(-100px) rotate(360deg) scale(0); opacity: 0; }
        }
    `;

    const styleSheet = document.createElement('style');
    styleSheet.id = 'animation-styles';
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
    console.log('Animation styles loaded');
}

// Simple notification function if showNotification doesn't exist
if (typeof showNotification === 'undefined') {
    window.showNotification = function(message, type = 'info') {
        console.log(`[${type.toUpperCase()}] ${message}`);
        // Create a simple notification
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#f44336' : type === 'success' ? '#4CAF50' : '#2196F3'};
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            z-index: 10000;
            max-width: 300px;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    };
}

// Clean up when page unloads
window.addEventListener('beforeunload', () => {
    cleanupAnimationListener();
});

console.log('Additional.js loaded successfully with all fixes applied');