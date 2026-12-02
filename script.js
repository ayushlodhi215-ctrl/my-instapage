// ===== 0. LOAD DATA FROM LOCALSTORAGE (या डिफ़ॉल्ट डेटा) =====
const defaultProfile = {
    username: "aniket_lodhi",
    nickname: "Aniket Lodhi",
    bio: "Web Developer 💻 | Learning HTML, CSS & JS 🚀",
    dp: "https://picsum.photos"
};

const defaultPosts = [
    {
        id: 1,
        username: "aniket_lodhi",
        userDp: "https://picsum.photos",
        image: "https://picsum.photos",
        caption: "खूबसूरत नज़ारा! मेरी पहली वेबसाइट का ✨",
        likes: 120,
        isLiked: false,
        isSaved: false,
        comments: []
    }
];

const defaultHighlights = [
    { id: 1, title: "Coding 💻", image: "https://picsum.photos" },
    { id: 2, title: "Travel ✈️", image: "https://picsum.photos" }
];

let userProfile = JSON.parse(localStorage.getItem("insta_profile")) || defaultProfile;
let allPosts = JSON.parse(localStorage.getItem("insta_posts")) || defaultPosts;
let highlights = JSON.parse(localStorage.getItem("insta_highlights")) || defaultHighlights;

// सारा डेटा ब्राउज़र में सेव करने का फंक्शन
function saveToStorage() {
    localStorage.setItem("insta_profile", JSON.stringify(userProfile));
    localStorage.setItem("insta_posts", JSON.stringify(allPosts));
    localStorage.setItem("insta_highlights", JSON.stringify(highlights));
}

// ===== 1. APPLY PROFILE DATA TO UI =====
function renderProfile() {
    document.getElementById("display-username").innerText = userProfile.username;
    document.getElementById("display-nickname").innerText = userProfile.nickname;
    document.getElementById("display-bio").innerText = userProfile.bio;
    document.getElementById("main-profile-dp").src = userProfile.dp;

    // Edit Modal के इनपुट्स भी अपडेट रखें
    document.getElementById("input-username").value = userProfile.username;
    document.getElementById("input-nickname").value = userProfile.nickname;
    document.getElementById("input-bio").value = userProfile.bio;
    document.getElementById("edit-dp-preview").src = userProfile.dp;
}

// ===== 2. RENDER FEED & GRIDS =====
function renderAll() {
    const feedContainer = document.getElementById("feed-container");
    const postsGrid = document.getElementById("posts-grid-container");
    const savedGrid = document.getElementById("saved-grid-container");
    const postCountEl = document.getElementById("post-count");

    feedContainer.innerHTML = "";
    postsGrid.innerHTML = "";
    savedGrid.innerHTML = "";
    postCountEl.innerText = allPosts.length;

    allPosts.forEach(post => {
        // कमेंट्स की लिस्ट HTML बनाएं
        const commentsHTML = (post.comments || []).map((c, index) => `
            <div class="comment-item">
                <span><strong>${c.user}</strong> ${c.text}</span>
                <button class="delete-btn" onclick="deleteComment(${post.id}, ${index})">Delete</button>
            </div>
        `).join("");

        // 1. Feed Card बनाएं
        const card = document.createElement("div");
        card.className = "post-card";
        card.innerHTML = `
            <div class="post-header">
                <div class="post-user-info">
                    <img src="${userProfile.dp}" alt="Profile" class="profile-pic">
                    <span class="username">${userProfile.username}</span>
                </div>
                <button class="delete-post-btn" onclick="deletePost(${post.id})" title="Delete Post">🗑️ Delete</button>
            </div>
            <div class="image-container" ondblclick="doubleClickLike(${post.id}, this)">
                <img src="${post.image}" alt="Post Image" class="post-image">
                <span class="big-heart">❤️</span>
            </div>
            <div class="post-footer">
                <div class="post-actions">
                    <button class="like-btn" onclick="toggleLike(${post.id})" style="color: ${post.isLiked ? 'red' : 'black'}">
                        ${post.isLiked ? '❤️ Liked' : '🤍 Like'}
                    </button>
                    <button class="save-btn" onclick="toggleSavePost(${post.id})" style="color: ${post.isSaved ? '#0095f6' : 'black'}">
                        ${post.isSaved ? '✅ Saved' : '🔖 Save'}
                    </button>
                </div>
                <p class="likes-count">${post.likes} likes</p>
                <p class="caption"><strong>${userProfile.username}</strong> ${post.caption}</p>
            </div>
            <div class="comments-section">
                <div class="comments-list">${commentsHTML}</div>
                <div class="comment-input-container">
                    <input type="text" id="comment-input-${post.id}" placeholder="Add a comment..." onkeydown="if(event.key==='Enter') addComment(${post.id})" />
                    <button onclick="addComment(${post.id})">Post</button>
                </div>
            </div>
        `;
        feedContainer.appendChild(card);

        // 2. Profile Posts Grid में जोड़ें
        const gridItem = `
            <div class="grid-item" onclick="alert('${post.caption}')">
                <img src="${post.image}" alt="Post">
            </div>
        `;
        postsGrid.innerHTML += gridItem;

        // 3. Saved Grid में जोड़ें
        if (post.isSaved) {
            savedGrid.innerHTML += gridItem;
        }
    });

    if (allPosts.length === 0) {
        postsGrid.innerHTML = '<p style="grid-column: span 3; text-align: center; color: #8e8e8e; padding: 30px;">No posts yet.</p>';
    }

    if (savedGrid.innerHTML === "") {
        savedGrid.innerHTML = '<p style="grid-column: span 3; text-align: center; color: #8e8e8e; padding: 30px;">No saved posts yet.</p>';
    }
}

// ===== 3. LIKE, BOOKMARK & DELETE POST =====
function toggleLike(postId) {
    const post = allPosts.find(p => p.id === postId);
    if (!post) return;
    post.isLiked = !post.isLiked;
    post.likes += post.isLiked ? 1 : -1;
    saveToStorage();
    renderAll();
}

function doubleClickLike(postId, container) {
    const post = allPosts.find(p => p.id === postId);
    if (post && !post.isLiked) {
        post.isLiked = true;
        post.likes++;
        saveToStorage();
        renderAll();
    }
    const heart = container.querySelector(".big-heart");
    if (heart) {
        heart.classList.add("show");
        setTimeout(() => heart.classList.remove("show"), 800);
    }
}

function toggleSavePost(postId) {
    const post = allPosts.find(p => p.id === postId);
    if (!post) return;
    post.isSaved = !post.isSaved;
    saveToStorage();
    renderAll();
}

function deletePost(postId) {
    if (!confirm("क्या आप वाकई इस पोस्ट को डिलीट करना चाहते हैं?")) return;
    allPosts = allPosts.filter(p => p.id !== postId);
    saveToStorage();
    renderAll();
}

// ===== 4. COMMENTS (WITH LOCALSTORAGE) =====
function addComment(postId) {
    const input = document.getElementById(`comment-input-${postId}`);
    const text = input.value.trim();
    if (!text) return;

    const post = allPosts.find(p => p.id === postId);
    if (!post) return;

    if (!post.comments) post.comments = [];
    post.comments.push({ user: userProfile.username, text: text });

    saveToStorage();
    renderAll();
}

function deleteComment(postId, commentIndex) {
    const post = allPosts.find(p => p.id === postId);
    if (!post || !post.comments) return;
    post.comments.splice(commentIndex, 1);
    saveToStorage();
    renderAll();
}

// ===== 5. PROFILE TABS SWITCH =====
function switchTab(tabName) {
    const postsGrid = document.getElementById("posts-grid-container");
    const savedGrid = document.getElementById("saved-grid-container");
    const tabPosts = document.getElementById("tab-posts");
    const tabSaved = document.getElementById("tab-saved");

    if (tabName === "posts") {
        postsGrid.style.display = "grid";
        savedGrid.style.display = "none";
        tabPosts.classList.add("active");
        tabSaved.classList.remove("active");
    } else {
        postsGrid.style.display = "none";
        savedGrid.style.display = "grid";
        tabSaved.classList.add("active");
        tabPosts.classList.remove("active");
    }
}

// ===== 6. CREATE NEW POST MODAL =====
let selectedPostImage = "";

function openCreateModal() {
    document.getElementById("create-post-modal").style.display = "flex";
}

function closeCreateModal() {
    document.getElementById("create-post-modal").style.display = "none";
    document.getElementById("post-image-input").value = "";
    document.getElementById("post-caption-input").value = "";
    document.getElementById("new-post-preview").style.display = "none";
    document.getElementById("upload-placeholder").style.display = "block";
    selectedPostImage = "";
}

function previewNewPostImage(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
        selectedPostImage = e.target.result;
        const preview = document.getElementById("new-post-preview");
        preview.src = selectedPostImage;
        preview.style.display = "block";
        document.getElementById("upload-placeholder").style.display = "none";
    };
    reader.readAsDataURL(file);
}

function publishPost() {
    if (!selectedPostImage) {
        alert("कृपया पहले कोई फोटो चुनें!");
        return;
    }
    const caption = document.getElementById("post-caption-input").value.trim() || "New post ✨";

    const newPost = {
        id: Date.now(),
        username: userProfile.username,
        userDp: userProfile.dp,
        image: selectedPostImage,
        caption: caption,
        likes: 0,
        isLiked: false,
        isSaved: false,
        comments: []
    };

    allPosts.unshift(newPost);
    saveToStorage();
    renderAll();
    closeCreateModal();
}
// ===== 7. EDIT PROFILE MODAL (FIXED) =====
let newDpDataUrl = "";

// बटन पर सीधे क्लिक जोड़ें
const openEditBtn = document.getElementById("open-edit-modal");
const closeEditBtn = document.getElementById("close-edit-modal");
const saveEditBtn = document.getElementById("save-profile-btn");
const editModal = document.getElementById("edit-profile-modal");

if (openEditBtn && editModal) {
    openEditBtn.onclick = function () {
        editModal.style.display = "flex";
    };
}

if (closeEditBtn && editModal) {
    closeEditBtn.onclick = function () {
        editModal.style.display = "none";
    };
}

const dpFileInput = document.getElementById("input-dp-file");
if (dpFileInput) {
    dpFileInput.onchange = function () {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function (e) {
                newDpDataUrl = e.target.result;
                document.getElementById("edit-dp-preview").src = newDpDataUrl;
            };
            reader.readAsDataURL(file);
        }
    };
}

if (saveEditBtn) {
    saveEditBtn.onclick = function () {
        const updatedUser = document.getElementById("input-username").value.trim();
        const updatedNick = document.getElementById("input-nickname").value.trim();
        const updatedBio = document.getElementById("input-bio").value.trim();

        if (newDpDataUrl) userProfile.dp = newDpDataUrl;
        if (updatedUser) userProfile.username = updatedUser;
        if (updatedNick) userProfile.nickname = updatedNick;
        userProfile.bio = updatedBio;

        saveToStorage();
        renderProfile();
        renderAll();
        editModal.style.display = "none";
    };
}
// ===== SETTINGS BUTTON =====
document.getElementById("open-settings").onclick = function () {
    if (confirm("Settings: क्या आप सारा डेटा रीसेट (Reset) करके डिफ़ॉल्ट पर लाना चाहते हैं?")) {
        localStorage.clear();
        location.reload();
    }
};
// ===== SETTINGS MODAL & DARK MODE (APPEND AT BOTTOM) =====
(function setupSettingsAndDarkMode() {
    // 1. पहले से सेव Dark Mode चेक करें
    if (localStorage.getItem("insta_dark_mode") === "true") {
        document.body.classList.add("dark-mode");
    }

    // 2. JavaScript से Settings Modal बनाएं (ताकि HTML न बदलना पड़े)
    const settingsModal = document.createElement("div");
    settingsModal.className = "modal-overlay";
    settingsModal.id = "dynamic-settings-modal";
    settingsModal.style.display = "none";
    settingsModal.innerHTML = `
        <div class="modal-box">
            <div class="modal-header">
                <button class="close-btn" id="close-dynamic-settings">✕</button>
                <span>Settings & Activity</span>
                <span style="width: 16px;"></span>
            </div>
            <div class="modal-body">
                <button class="settings-option-btn" id="toggle-dark-mode-btn">🌙 Switch Appearance (Dark / Light)</button>
                <button class="settings-option-btn" id="view-saved-shortcut-btn">🔖 View Saved Posts</button>
                <button class="settings-option-btn" id="reset-all-data-btn" style="color: #ed4956;">⚠️ Reset All App Data</button>
            </div>
        </div>
    `;
    document.body.appendChild(settingsModal);

    // 3. ऊपर की 3 लाइन्स (☰) पर क्लिक करने से यह नया Settings पॉप-अप खोलें
    const threeLinesBtn = document.getElementById("open-settings");
    if (threeLinesBtn) {
        threeLinesBtn.onclick = function () {
            settingsModal.style.display = "flex";
        };
    }

    // 4. मोडल बंद करने का लॉजिक
    document.getElementById("close-dynamic-settings").onclick = function () {
        settingsModal.style.display = "none";
    };
    settingsModal.onclick = function (e) {
        if (e.target === settingsModal) settingsModal.style.display = "none";
    };

    // 5. Dark Mode टॉगल बटन
    document.getElementById("toggle-dark-mode-btn").onclick = function () {
        document.body.classList.toggle("dark-mode");
        const isDark = document.body.classList.contains("dark-mode");
        localStorage.setItem("insta_dark_mode", isDark);
    };

    // 6. Saved Posts शॉर्टकट बटन
    document.getElementById("view-saved-shortcut-btn").onclick = function () {
        if (typeof switchTab === "function") switchTab("saved");
        settingsModal.style.display = "none";
    };

    // 7. Reset Data बटन
    document.getElementById("reset-all-data-btn").onclick = function () {
        if (confirm("क्या आप वाकई सारा डेटा (Posts, Profile, Highlights) रीसेट करना चाहते हैं?")) {
            localStorage.clear();
            location.reload();
        }
    };
})();
// ===== POST DETAIL POPUP MODAL (APPEND AT BOTTOM) =====
(function setupPostDetailModal() {
    // 1. JavaScript से Post Detail Modal बनाएं
    const detailModal = document.createElement("div");
    detailModal.className = "modal-overlay";
    detailModal.id = "post-detail-modal";
    detailModal.style.display = "none";
    detailModal.innerHTML = `
        <div class="detail-modal-box" onclick="event.stopPropagation()">
            <div class="modal-header">
                <div class="post-user-info">
                    <img id="detail-user-dp" src="" alt="DP" class="profile-pic">
                    <span id="detail-username" class="username"></span>
                </div>
                <button class="close-btn" id="close-detail-modal">✕</button>
            </div>
            <img id="detail-post-img" src="" alt="Post" class="detail-modal-img">
            <div class="detail-modal-body">
                <div class="post-actions">
                    <button class="like-btn" id="detail-like-btn">🤍 Like</button>
                    <button class="save-btn" id="detail-save-btn">🔖 Save</button>
                </div>
                <p class="likes-count" id="detail-likes-count">0 likes</p>
                <p class="caption" id="detail-caption"></p>
            </div>
        </div>
    `;
    document.body.appendChild(detailModal);

    let activePostId = null;

    // 2. पॉप-अप का डेटा अपडेट करने का फंक्शन
    function updateDetailModalContent(postId) {
        const post = allPosts.find(p => p.id === postId);
        if (!post) {
            detailModal.style.display = "none";
            return;
        }
        activePostId = postId;
        document.getElementById("detail-user-dp").src = userProfile.dp;
        document.getElementById("detail-username").innerText = userProfile.username;
        document.getElementById("detail-post-img").src = post.image;
        document.getElementById("detail-likes-count").innerText = post.likes + " likes";
        document.getElementById("detail-caption").innerHTML = `<strong>${userProfile.username}</strong> ${post.caption}`;

        const likeBtn = document.getElementById("detail-like-btn");
        likeBtn.innerText = post.isLiked ? "❤️ Liked" : "🤍 Like";
        likeBtn.style.color = post.isLiked ? "red" : (document.body.classList.contains("dark-mode") ? "#f5f5f5" : "black");

        const saveBtn = document.getElementById("detail-save-btn");
        saveBtn.innerText = post.isSaved ? "✅ Saved" : "🔖 Save";
        saveBtn.style.color = post.isSaved ? "#0095f6" : (document.body.classList.contains("dark-mode") ? "#f5f5f5" : "black");
    }

    // 3. पॉप-अप के अंदर Like और Save बटन का लॉजिक
    document.getElementById("detail-like-btn").onclick = function () {
        if (activePostId !== null) {
            toggleLike(activePostId);
            updateDetailModalContent(activePostId);
        }
    };

    document.getElementById("detail-save-btn").onclick = function () {
        if (activePostId !== null) {
            toggleSavePost(activePostId);
            updateDetailModalContent(activePostId);
        }
    };

    // 4. पॉप-अप बंद करने का लॉजिक
    document.getElementById("close-detail-modal").onclick = function () {
        detailModal.style.display = "none";
    };
    detailModal.onclick = function () {
        detailModal.style.display = "none";
    };

    // 5. ग्रिड की फोटो पर क्लिक को पकड़ें (पुराने alert() को रोककर यह पॉप-अप खोलें)
    document.addEventListener("click", function (e) {
        const gridItem = e.target.closest(".grid-item");
        if (gridItem) {
            e.stopPropagation();
            const clickedImgSrc = gridItem.querySelector("img").getAttribute("src");
            const matchedPost = allPosts.find(p => p.image === clickedImgSrc);
            if (matchedPost) {
                updateDetailModalContent(matchedPost.id);
                detailModal.style.display = "flex";
            }
        }
    }, true);
})();
// ===== BOTTOM NAVIGATION BAR (APPEND AT BOTTOM) =====
(function setupBottomNav() {
    const profileSection = document.querySelector(".profile-container");
    const feedSection = document.getElementById("feed-container");

    if (!profileSection || !feedSection) return;

    // 1. Bottom Navigation Bar बनाएं
    const navBar = document.createElement("div");
    navBar.className = "bottom-nav-bar";
    navBar.innerHTML = `
        <button class="nav-item-btn" id="nav-home-btn" title="Home Feed">🏠</button>
        <button class="nav-item-btn nav-add-btn" id="nav-create-btn" title="New Post">➕</button>
        <button class="nav-item-btn active" id="nav-profile-btn" title="Profile">👤</button>
    `;
    document.body.appendChild(navBar);

    const homeBtn = document.getElementById("nav-home-btn");
    const createBtn = document.getElementById("nav-create-btn");
    const profileBtn = document.getElementById("nav-profile-btn");

    // 2. Home (Feed) और Profile टैब स्विच करने का लॉजिक
    function showView(viewName) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        if (viewName === "home") {
            profileSection.style.display = "none";
            feedSection.style.display = "flex";
            homeBtn.classList.add("active");
            profileBtn.classList.remove("active");
        } else {
            profileSection.style.display = "block";
            feedSection.style.display = "none";
            profileBtn.classList.add("active");
            homeBtn.classList.remove("active");
        }
    }

    homeBtn.onclick = function () {
        showView("home");
    };

    profileBtn.onclick = function () {
        showView("profile");
    };

    createBtn.onclick = function () {
        if (typeof openCreateModal === "function") {
            openCreateModal();
        }
    };

    // डिफ़ॉल्ट रूप से Profile पेज दिखाएं
    showView("profile");
})();
// ===== SEARCH & EXPLORE PAGE (APPEND AT BOTTOM) =====
(function setupSearchAndExplore() {
    const profileSection = document.querySelector(".profile-container");
    const feedSection = document.getElementById("feed-container");
    const navBar = document.querySelector(".bottom-nav-bar");

    if (!profileSection || !feedSection || !navBar) return;

    // 1. Explore Section बनाएं और पेज में जोड़ें
    const exploreSection = document.createElement("div");
    exploreSection.className = "explore-container";
    exploreSection.id = "explore-container";
    exploreSection.innerHTML = `
        <input type="text" id="explore-search-input" class="explore-search-box" placeholder="🔍 Search posts by caption or username..." />
        <div class="posts-grid" id="explore-grid-container"></div>
    `;
    profileSection.parentNode.insertBefore(exploreSection, feedSection);

    // 2. नीचे वाले Navigation Bar में Search (🔍) बटन जोड़ें
    const searchBtn = document.createElement("button");
    searchBtn.className = "nav-item-btn";
    searchBtn.id = "nav-search-btn";
    searchBtn.title = "Search & Explore";
    searchBtn.innerText = "🔍";

    const createBtn = document.getElementById("nav-create-btn");
    navBar.insertBefore(searchBtn, createBtn);

    const homeBtn = document.getElementById("nav-home-btn");
    const profileBtn = document.getElementById("nav-profile-btn");
    const searchInput = document.getElementById("explore-search-input");
    const exploreGrid = document.getElementById("explore-grid-container");

    // 3. पोस्ट फ़िल्टर और रेंडर करने का फंक्शन
    function renderExploreGrid(query = "") {
        const cleanQuery = query.toLowerCase().trim();
        exploreGrid.innerHTML = "";

        const filteredPosts = allPosts.filter(post => {
            const matchCaption = (post.caption || "").toLowerCase().includes(cleanQuery);
            const matchUser = (userProfile.username || "").toLowerCase().includes(cleanQuery);
            return matchCaption || matchUser;
        });

        if (filteredPosts.length === 0) {
            exploreGrid.innerHTML = '<p style="grid-column: span 3; text-align: center; color: #8e8e8e; padding: 30px;">No matching posts found.</p>';
            return;
        }

        filteredPosts.forEach(post => {
            exploreGrid.innerHTML += `
                <div class="grid-item">
                    <img src="${post.image}" alt="Explore Post">
                </div>
            `;
        });
    }

    // 4. टाइप करते ही लाइव सर्च चलाएं
    searchInput.oninput = function () {
        renderExploreGrid(this.value);
    };

    // 5. Explore व्यू खोलने का फंक्शन
    searchBtn.onclick = function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
        profileSection.style.display = "none";
        feedSection.style.display = "none";
        exploreSection.style.display = "block";

        homeBtn.classList.remove("active");
        profileBtn.classList.remove("active");
        searchBtn.classList.add("active");

        renderExploreGrid(searchInput.value);
    };

    // Home या Profile दबाने पर Explore पेज को छुपाएं
    const origHomeClick = homeBtn.onclick;
    homeBtn.onclick = function () {
        exploreSection.style.display = "none";
        searchBtn.classList.remove("active");
        if (origHomeClick) origHomeClick();
    };

    const origProfileClick = profileBtn.onclick;
    profileBtn.onclick = function () {
        exploreSection.style.display = "none";
        searchBtn.classList.remove("active");
        if (origProfileClick) origProfileClick();
    };
})();
// ===== ACTIVITY / NOTIFICATIONS TAB (APPEND AT BOTTOM) =====
(function setupActivityTab() {
    const profileSection = document.querySelector(".profile-container");
    const feedSection = document.getElementById("feed-container");
    const exploreSection = document.getElementById("explore-container");
    const navBar = document.querySelector(".bottom-nav-bar");

    if (!profileSection || !feedSection || !navBar) return;

    // 1. Activity Section बनाएं और पेज में जोड़ें
    const activitySection = document.createElement("div");
    activitySection.className = "activity-container";
    activitySection.id = "activity-container";
    activitySection.innerHTML = `
        <h3 class="activity-header-title">❤️ Activity & Notifications</h3>
        <div id="activity-list"></div>
    `;
    profileSection.parentNode.insertBefore(activitySection, feedSection);

    // 2. Bottom Navigation Bar में Heart (❤️) बटन जोड़ें
    const activityBtn = document.createElement("button");
    activityBtn.className = "nav-item-btn";
    activityBtn.id = "nav-activity-btn";
    activityBtn.title = "Activity";
    activityBtn.innerText = "❤️";

    const profileBtn = document.getElementById("nav-profile-btn");
    navBar.insertBefore(activityBtn, profileBtn);

    const homeBtn = document.getElementById("nav-home-btn");
    const searchBtn = document.getElementById("nav-search-btn");
    const activityList = document.getElementById("activity-list");

    // 3. Likes और Comments से Activity लिस्ट जनरेट करें
    function renderActivity() {
        activityList.innerHTML = "";
        let count = 0;

        allPosts.forEach(post => {
            if (post.isLiked) {
                count++;
                activityList.innerHTML += `
                    <div class="activity-item">
                        <div class="activity-text">❤️ <strong>You</strong> liked a post: "${post.caption}"</div>
                        <img src="${post.image}" alt="Post" class="activity-thumb">
                    </div>
                `;
            }

            (post.comments || []).forEach(c => {
                count++;
                activityList.innerHTML += `
                    <div class="activity-item">
                        <div class="activity-text">💬 <strong>${c.user}</strong> commented: "${c.text}"</div>
                        <img src="${post.image}" alt="Post" class="activity-thumb">
                    </div>
                `;
            });
        });

        if (count === 0) {
            activityList.innerHTML = '<p style="text-align: center; color: #8e8e8e; padding: 25px;">No recent activity yet. Like or comment on a post!</p>';
        }
    }

    // 4. Activity टैब खोलने का लॉजिक
    activityBtn.onclick = function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
        profileSection.style.display = "none";
        feedSection.style.display = "none";
        if (exploreSection) exploreSection.style.display = "none";
        activitySection.style.display = "block";

        homeBtn.classList.remove("active");
        profileBtn.classList.remove("active");
        if (searchBtn) searchBtn.classList.remove("active");
        activityBtn.classList.add("active");

        renderActivity();
    };

    // बाकी टैब्स दबाने पर Activity सेक्शन को छुपाएं
    [homeBtn, searchBtn, profileBtn].forEach(btn => {
        if (!btn) return;
        const prevClick = btn.onclick;
        btn.onclick = function () {
            activitySection.style.display = "none";
            activityBtn.classList.remove("active");
            if (prevClick) prevClick();
        };
    });
})();
// ===== SHARE PROFILE BUTTON & HOME STORIES BAR (APPEND AT BOTTOM) =====
(function setupShareAndHomeStories() {
    // 1. Edit Profile के बगल में Share Profile बटन जोड़ें
    const editBtn = document.getElementById("open-edit-modal");
    if (editBtn && editBtn.parentNode) {
        const btnWrapper = document.createElement("div");
        btnWrapper.className = "profile-action-buttons";
        editBtn.parentNode.insertBefore(btnWrapper, editBtn);
        btnWrapper.appendChild(editBtn);

        const shareBtn = document.createElement("button");
        shareBtn.className = "share-profile-btn";
        shareBtn.innerText = "Share profile";
        shareBtn.onclick = function () {
            const pageUrl = window.location.href;
            if (navigator.clipboard) {
                navigator.clipboard.writeText(pageUrl);
                alert("🔗 Profile link copied! अब आप इसे कहीं भी पेस्ट करके शेयर कर सकते हैं:\n" + pageUrl);
            } else {
                prompt("Copy this profile link:", pageUrl);
            }
        };
        btnWrapper.appendChild(shareBtn);
    }

    // 2. Home Feed के सबसे ऊपर Friends Stories Bar जोड़ें
    const feedContainer = document.getElementById("feed-container");
    if (!feedContainer) return;

    const demoFriendStories = [
        { title: "rahul_dev", avatar: "https://picsum.photos", storyImg: "https://picsum.photos" },
        { title: "priya_ui", avatar: "https://picsum.photos", storyImg: "https://picsum.photos" },
        { title: "tech_arjun", avatar: "https://picsum.photos", storyImg: "https://picsum.photos" },
        { title: "neha_clicks", avatar: "https://picsum.photos", storyImg: "https://picsum.photos" },
        { title: "rohan_js", avatar: "https://picsum.photos", storyImg: "https://picsum.photos" }
    ];

    const storiesBar = document.createElement("div");
    storiesBar.className = "home-stories-bar";
    storiesBar.id = "home-stories-bar";
    storiesBar.style.display = "none"; // सिर्फ़ Home व्यू में दिखेगा

    demoFriendStories.forEach(friend => {
        const item = document.createElement("div");
        item.className = "highlight-item";
        item.onclick = function () {
            if (typeof openStoryViewer === "function") {
                openStoryViewer({ title: friend.title, image: friend.storyImg });
            }
        };
        item.innerHTML = `
            <div class="story-ring-gradient">
                <img src="${friend.avatar}" alt="${friend.title}">
            </div>
            <p class="highlight-title">${friend.title}</p>
        `;
        storiesBar.appendChild(item);
    });

    feedContainer.parentNode.insertBefore(storiesBar, feedContainer);

    // 3. Home और बाकी टैब्स के साथ Stories Bar को सिंक करें
    const homeBtn = document.getElementById("nav-home-btn");
    const searchBtn = document.getElementById("nav-search-btn");
    const activityBtn = document.getElementById("nav-activity-btn");
    const profileBtn = document.getElementById("nav-profile-btn");

    if (homeBtn) {
        const prevHomeClick = homeBtn.onclick;
        homeBtn.onclick = function () {
            if (prevHomeClick) prevHomeClick();
            storiesBar.style.display = "flex";
        };
    }

    [searchBtn, activityBtn, profileBtn].forEach(btn => {
        if (!btn) return;
        const prevClick = btn.onclick;
        btn.onclick = function () {
            storiesBar.style.display = "none";
            if (prevClick) prevClick();
        };
    });
})();
// ===== STORY TEXT OVERLAY & COMMENT EDIT FEATURE (APPEND AT BOTTOM) =====
(function setupStoryTextAndCommentEdit() {
    // 1. Story Viewer में टेक्स्ट कैप्शन बॉक्स जोड़ें
    const storyBox = document.querySelector(".story-viewer-box");
    if (storyBox) {
        const captionOverlay = document.createElement("div");
        captionOverlay.className = "story-text-overlay";
        captionOverlay.id = "story-caption-overlay";
        captionOverlay.style.display = "none";
        storyBox.appendChild(captionOverlay);

        // पुराने openStoryViewer फंक्शन को अपग्रेड करें ताकि टेक्स्ट भी दिखे
        if (typeof openStoryViewer === "function") {
            const origOpenStory = openStoryViewer;
            window.openStoryViewer = function (item) {
                origOpenStory(item);
                const overlay = document.getElementById("story-caption-overlay");
                if (item.storyText && item.storyText.trim() !== "") {
                    overlay.innerText = item.storyText;
                    overlay.style.display = "block";
                } else {
                    overlay.style.display = "none";
                }
            };
        }
    }

    // 2. नई Highlight बनाते समय फोटो के ऊपर लिखने के लिए टेक्स्ट भी पूछें
    if (typeof saveNewHighlight === "function") {
        window.saveNewHighlight = function (event) {
            const file = event.target.files[0];
            if (!file) return;
            const title = prompt("Highlight का नाम लिखें:", "Memories") || "Story";
            const storyText = prompt("Story फोटो के ऊपर क्या टेक्स्ट लिखना चाहते हैं? (खाली भी छोड़ सकते हैं):", "Best moment ✨") || "";

            const reader = new FileReader();
            reader.onload = function (e) {
                highlights.push({
                    id: Date.now(),
                    title: title,
                    image: e.target.result,
                    storyText: storyText
                });
                if (typeof saveToStorage === "function") saveToStorage();
                if (typeof renderHighlights === "function") renderHighlights();
            };
            reader.readAsDataURL(file);
        };
    }

    // 3. हर Comment के साथ Edit बटन जोड़ने का लॉजिक
    window.editExistingComment = function (postId, commentIndex) {
        const post = allPosts.find(p => p.id === postId);
        if (!post || !post.comments || !post.comments[commentIndex]) return;

        const oldText = post.comments[commentIndex].text;
        const updatedText = prompt("अपना कमेंट एडिट करें:", oldText);

        if (updatedText !== null && updatedText.trim() !== "") {
            post.comments[commentIndex].text = updatedText.trim();
            if (typeof saveToStorage === "function") saveToStorage();
            if (typeof renderAll === "function") renderAll();
        }
    };

    // renderAll को अपग्रेड करें ताकि हर कमेंट के बगल में Edit बटन अपने आप आ जाए
    if (typeof renderAll === "function") {
        const origRenderAll = renderAll;
        window.renderAll = function () {
            origRenderAll();
            allPosts.forEach(post => {
                const cards = document.querySelectorAll(".post-card");
                cards.forEach(card => {
                    const inputEl = card.querySelector(`#comment-input-${post.id}`);
                    if (!inputEl) return;
                    const commentItems = card.querySelectorAll(".comment-item");
                    commentItems.forEach((itemDiv, idx) => {
                        const delBtn = itemDiv.querySelector(".delete-btn");
                        if (delBtn && !itemDiv.querySelector(".edit-comment-btn")) {
                            const wrapper = document.createElement("div");
                            wrapper.className = "comment-actions-group";

                            const editBtn = document.createElement("button");
                            editBtn.className = "edit-comment-btn";
                            editBtn.innerText = "Edit";
                            editBtn.onclick = () => window.editExistingComment(post.id, idx);

                            delBtn.parentNode.insertBefore(wrapper, delBtn);
                            wrapper.appendChild(editBtn);
                            wrapper.appendChild(delBtn);
                        }
                    });
                });
            });
        };
        // पेज पर मौजूदा कमेंट्स को तुरंत अपडेट करें
        window.renderAll();
    }
})();
// ===== REELS FEATURE (APPEND AT BOTTOM) =====
(function setupReelsSection() {
    const profileSection = document.querySelector(".profile-container");
    const feedSection = document.getElementById("feed-container");
    const exploreSection = document.getElementById("explore-container");
    const activitySection = document.getElementById("activity-container");
    const storiesBar = document.getElementById("home-stories-bar");
    const navBar = document.querySelector(".bottom-nav-bar");

    if (!profileSection || !feedSection || !navBar) return;

    // 1. सैंपल Reels वीडियो डेटा
    const demoReels = [
        {
            id: 101,
            user: "nature_vibes",
            avatar: "https://picsum.photos",
            videoUrl: "https://mixkit.co",
            caption: "समुद्र की लहरें और सुकून 🌊✨ #nature #reels",
            likes: 840,
            isLiked: false
        },
        {
            id: 102,
            user: "coding_life",
            avatar: "https://picsum.photos",
            videoUrl: "https://mixkit.co",
            caption: "Late night coding session 💻🚀 #webdev #javascript",
            likes: 512,
            isLiked: false
        },
        {
            id: 103,
            user: "city_nights",
            avatar: "https://picsum.photos",
            videoUrl: "https://mixkit.co",
            caption: "Night city lights 🌃✨ #travel #vibes",
            likes: 920,
            isLiked: false
        }
    ];

    // 2. Reels Container बनाएं
    const reelsSection = document.createElement("div");
    reelsSection.className = "reels-container";
    reelsSection.id = "reels-container";
    profileSection.parentNode.insertBefore(reelsSection, feedSection);

    // 3. Bottom Navigation Bar में Reels (🎬) बटन जोड़ें
    const reelsBtn = document.createElement("button");
    reelsBtn.className = "nav-item-btn";
    reelsBtn.id = "nav-reels-btn";
    reelsBtn.title = "Reels";
    reelsBtn.innerText = "🎬";

    const activityBtn = document.getElementById("nav-activity-btn");
    if (activityBtn) {
        navBar.insertBefore(reelsBtn, activityBtn);
    } else {
        navBar.appendChild(reelsBtn);
    }

    const homeBtn = document.getElementById("nav-home-btn");
    const searchBtn = document.getElementById("nav-search-btn");
    const profileBtn = document.getElementById("nav-profile-btn");

    // 4. Reels को रेंडर करने का फंक्शन
    function renderReels() {
        reelsSection.innerHTML = "";
        demoReels.forEach(reel => {
            const card = document.createElement("div");
            card.className = "reel-card";
            card.innerHTML = `
                <video class="reel-video" src="${reel.videoUrl}" loop muted playsinline></video>
                <div class="reel-overlay-info">
                    <div class="reel-user">
                        <img src="${reel.avatar}" alt="${reel.user}">
                        <span>${reel.user}</span>
                    </div>
                    <p class="reel-caption">${reel.caption}</p>
                </div>
                <div class="reel-side-actions">
                    <div style="text-align: center;">
                        <button class="reel-action-btn reel-like-trigger">${reel.isLiked ? "❤️" : "🤍"}</button>
                        <div class="reel-like-count">${reel.likes}</div>
                    </div>
                    <button class="reel-action-btn reel-mute-trigger" title="Mute/Unmute">🔇</button>
                </div>
            `;

            const videoEl = card.querySelector(".reel-video");
            const likeTrigger = card.querySelector(".reel-like-trigger");
            const likeCountEl = card.querySelector(".reel-like-count");
            const muteTrigger = card.querySelector(".reel-mute-trigger");

            // वीडियो पर क्लिक करने से Play / Pause
            videoEl.onclick = function () {
                if (videoEl.paused) {
                    videoEl.play();
                } else {
                    videoEl.pause();
                }
            };

            // Like बटन लॉजिक
            likeTrigger.onclick = function () {
                reel.isLiked = !reel.isLiked;
                reel.likes += reel.isLiked ? 1 : -1;
                likeTrigger.innerText = reel.isLiked ? "❤️" : "🤍";
                likeCountEl.innerText = reel.likes;
            };

            // Mute / Unmute बटन लॉजिक
            muteTrigger.onclick = function () {
                videoEl.muted = !videoEl.muted;
                muteTrigger.innerText = videoEl.muted ? "🔇" : "🔊";
            };

            reelsSection.appendChild(card);
        });
    }

    renderReels();

    // 5. Reels टैब खोलने का लॉजिक
    reelsBtn.onclick = function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
        profileSection.style.display = "none";
        feedSection.style.display = "none";
        if (exploreSection) exploreSection.style.display = "none";
        if (activitySection) activitySection.style.display = "none";
        if (storiesBar) storiesBar.style.display = "none";
        reelsSection.style.display = "block";

        [homeBtn, searchBtn, activityBtn, profileBtn].forEach(b => b && b.classList.remove("active"));
        reelsBtn.classList.add("active");

        // सभी रील्स वीडियो चलाएं
        reelsSection.querySelectorAll("video").forEach(v => v.play().catch(() => {}));
    };

    // बाकी टैब्स पर जाने पर Reels को छुपाएं और वीडियो रोकें
    [homeBtn, searchBtn, activityBtn, profileBtn].forEach(btn => {
        if (!btn) return;
        const prevClick = btn.onclick;
        btn.onclick = function () {
            reelsSection.style.display = "none";
            reelsBtn.classList.remove("active");
            reelsSection.querySelectorAll("video").forEach(v => v.pause());
            if (prevClick) prevClick();
        };
    });
})();
// ===== UNIFIED CREATE MENU: POST, REEL & STORY (APPEND AT BOTTOM) =====
(function setupUnifiedCreateMenu() {
    // 1. Create Choice Menu Modal (Post / Reel / Story चुनने के लिए)
    const choiceModal = document.createElement("div");
    choiceModal.className = "modal-overlay";
    choiceModal.id = "create-choice-modal";
    choiceModal.style.display = "none";
    choiceModal.innerHTML = `
        <div class="modal-box" onclick="event.stopPropagation()">
            <div class="modal-header">
                <button class="close-btn" id="close-choice-modal">✕</button>
                <span>Create</span>
                <span style="width: 16px;"></span>
            </div>
            <div class="modal-body">
                <button class="create-choice-btn" id="choice-post-btn">📸 Create Post</button>
                <button class="create-choice-btn" id="choice-reel-btn">🎬 Create Reel</button>
                <button class="create-choice-btn" id="choice-story-btn">✨ Post Story</button>
            </div>
        </div>
    `;
    document.body.appendChild(choiceModal);

    // 2. Post Story Modal (नई स्टोरी अपलोड करने के लिए)
    const storyModal = document.createElement("div");
    storyModal.className = "modal-overlay";
    storyModal.id = "create-story-modal";
    storyModal.style.display = "none";
    storyModal.innerHTML = `
        <div class="modal-box" onclick="event.stopPropagation()">
            <div class="modal-header">
                <button class="close-btn" id="close-story-modal">✕</button>
                <h3>Post Story ✨</h3>
                <button class="share-btn" id="publish-story-btn">Share</button>
            </div>
            <div class="modal-body">
                <div class="image-upload-area">
                    <input type="file" id="story-image-input" accept="image/*" hidden>
                    <label for="story-image-input" class="upload-label" id="story-upload-placeholder">
                        <span>🖼️ Select story photo from device</span>
                    </label>
                    <img id="new-story-preview" src="" alt="Story Preview" style="display: none;">
                </div>
                <input type="text" id="story-caption-input" placeholder="Add text on your story... ✨" />
            </div>
        </div>
    `;
    document.body.appendChild(storyModal);

    // 3. नीचे वाले ➕ बटन को इस नए Create Menu से जोड़ें
    const navCreateBtn = document.getElementById("nav-create-btn");
    if (navCreateBtn) {
        navCreateBtn.onclick = function () {
            choiceModal.style.display = "flex";
        };
    }

    document.getElementById("close-choice-modal").onclick = () => (choiceModal.style.display = "none");
    choiceModal.onclick = () => (choiceModal.style.display = "none");

    // विकल्प A: Create Post खोलें
    document.getElementById("choice-post-btn").onclick = function () {
        choiceModal.style.display = "none";
        if (typeof openCreateModal === "function") openCreateModal();
    };

    // विकल्प B: Create Reel खोलें
    document.getElementById("choice-reel-btn").onclick = function () {
        choiceModal.style.display = "none";
        const reelModal = document.getElementById("create-reel-modal");
        if (reelModal) {
            reelModal.style.display = "flex";
        } else {
            const topReelBtn = document.getElementById("open-create-reel-btn");
            if (topReelBtn) topReelBtn.click();
        }
    };

    // विकल्प C: Post Story खोलें
    document.getElementById("choice-story-btn").onclick = function () {
        choiceModal.style.display = "none";
        storyModal.style.display = "flex";
    };

    // 4. Story फोटो चुनने और Share करने का लॉजिक
    let selectedStoryImg = "";
    const storyInput = document.getElementById("story-image-input");
    const storyPreview = document.getElementById("new-story-preview");
    const storyPlaceholder = document.getElementById("story-upload-placeholder");

    storyInput.onchange = function (e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (ev) {
            selectedStoryImg = ev.target.result;
            storyPreview.src = selectedStoryImg;
            storyPreview.style.display = "block";
            storyPlaceholder.style.display = "none";
        };
        reader.readAsDataURL(file);
    };

    function closeStoryModal() {
        storyModal.style.display = "none";
        storyInput.value = "";
        document.getElementById("story-caption-input").value = "";
        storyPreview.style.display = "none";
        storyPlaceholder.style.display = "block";
        selectedStoryImg = "";
    }

    document.getElementById("close-story-modal").onclick = closeStoryModal;
    storyModal.onclick = closeStoryModal;

    // 5. Home Feed के सबसे ऊपर "Your Story" रिंग जोड़ें
    function renderUserOwnStory() {
        const savedStory = JSON.parse(localStorage.getItem("insta_user_active_story"));
        const storiesBar = document.getElementById("home-stories-bar");
        if (!savedStory || !storiesBar) return;

        let myStoryEl = document.getElementById("my-active-story-item");
        if (!myStoryEl) {
            myStoryEl = document.createElement("div");
            myStoryEl.className = "highlight-item";
            myStoryEl.id = "my-active-story-item";
            storiesBar.insertBefore(myStoryEl, storiesBar.firstChild);
        }

        const currentDp = (typeof userProfile !== "undefined" && userProfile.dp) ? userProfile.dp : "https://picsum.photos";
        myStoryEl.innerHTML = `
            <div class="story-ring-gradient">
                <img src="${currentDp}" alt="Your Story">
            </div>
            <p class="highlight-title">Your Story</p>
        `;

        myStoryEl.onclick = function () {
            if (typeof openStoryViewer === "function") {
                openStoryViewer({
                    title: "Your Story",
                    image: savedStory.image,
                    storyText: savedStory.storyText
                });
            }
        };
    }

    document.getElementById("publish-story-btn").onclick = function () {
        if (!selectedStoryImg) {
            alert("कृपया पहले स्टोरी के लिए कोई फोटो चुनें!");
            return;
        }
        const captionText = document.getElementById("story-caption-input").value.trim();
        const storyObj = {
            image: selectedStoryImg,
            storyText: captionText
        };

        localStorage.setItem("insta_user_active_story", JSON.stringify(storyObj));
        renderUserOwnStory();
        closeStoryModal();

        // यूज़र को तुरंत Home Feed पर ले जाएं ताकि "Your Story" दिखे
        const homeBtn = document.getElementById("nav-home-btn");
        if (homeBtn) homeBtn.click();
    };

    // पेज लोड होने पर पुरानी सेव की हुई "Your Story" दिखाएं
    renderUserOwnStory();
})();
// ===== FIX CREATE REEL BUTTON & MODAL (APPEND AT BOTTOM) =====
(function fixCreateReelFeature() {
    // 1. अगर पुराना reel modal नहीं बना है तो अभी नया बनाएं
    let reelModal = document.getElementById("create-reel-modal");
    if (!reelModal) {
        reelModal = document.createElement("div");
        reelModal.className = "modal-overlay";
        reelModal.id = "create-reel-modal";
        reelModal.style.display = "none";
        reelModal.innerHTML = `
            <div class="modal-box" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <button class="close-btn" id="close-reel-modal-fix">✕</button>
                    <h3>Create New Reel 🎬</h3>
                    <button class="share-btn" id="publish-reel-btn-fix">Share</button>
                </div>
                <div class="modal-body">
                    <div class="image-upload-area">
                        <input type="file" id="reel-video-input-fix" accept="video/*" hidden>
                        <label for="reel-video-input-fix" class="upload-label" id="reel-upload-placeholder-fix">
                            <span>🎥 Select video from device</span>
                        </label>
                        <video id="new-reel-video-preview-fix" controls style="display: none; width: 100%; max-height: 240px; background: #000;"></video>
                    </div>
                    <textarea id="reel-caption-input-fix" placeholder="Write a reel caption... ✨" rows="3"></textarea>
                </div>
            </div>
        `;
        document.body.appendChild(reelModal);

        let selectedVideoUrl = "";
        const videoInput = document.getElementById("reel-video-input-fix");
        const videoPreview = document.getElementById("new-reel-video-preview-fix");
        const placeholder = document.getElementById("reel-upload-placeholder-fix");

        videoInput.onchange = function (e) {
            const file = e.target.files[0];
            if (!file) return;
            selectedVideoUrl = URL.createObjectURL(file);
            videoPreview.src = selectedVideoUrl;
            videoPreview.style.display = "block";
            placeholder.style.display = "none";
        };

        function closeFixModal() {
            reelModal.style.display = "none";
            videoInput.value = "";
            document.getElementById("reel-caption-input-fix").value = "";
            videoPreview.pause();
            videoPreview.style.display = "none";
            placeholder.style.display = "block";
            selectedVideoUrl = "";
        }

        document.getElementById("close-reel-modal-fix").onclick = closeFixModal;
        reelModal.onclick = closeFixModal;

        document.getElementById("publish-reel-btn-fix").onclick = function () {
            if (!selectedVideoUrl) {
                alert("कृपया पहले अपनी गैलरी से कोई वीडियो चुनें!");
                return;
            }
            const reelsSection = document.getElementById("reels-container");
            if (!reelsSection) {
                alert("Reels सेक्शन नहीं मिला!");
                return;
            }
            const caption = document.getElementById("reel-caption-input-fix").value.trim() || "My new reel 🎬✨";
            const currentUser = (typeof userProfile !== "undefined" && userProfile.username) ? userProfile.username : "aniket_lodhi";
            const currentDp = (typeof userProfile !== "undefined" && userProfile.dp) ? userProfile.dp : "https://picsum.photos";

            const newCard = document.createElement("div");
            newCard.className = "reel-card";
            let likes = 0;
            let isLiked = false;

            newCard.innerHTML = `
                <video class="reel-video" src="${selectedVideoUrl}" loop muted playsinline autoplay></video>
                <div class="reel-overlay-info">
                    <div class="reel-user">
                        <img src="${currentDp}" alt="${currentUser}">
                        <span>${currentUser}</span>
                    </div>
                    <p class="reel-caption">${caption}</p>
                </div>
                <div class="reel-side-actions">
                    <div style="text-align: center;">
                        <button class="reel-action-btn reel-like-trigger">🤍</button>
                        <div class="reel-like-count">0</div>
                    </div>
                    <button class="reel-action-btn reel-mute-trigger">🔇</button>
                </div>
            `;

            const vid = newCard.querySelector(".reel-video");
            const likeBtn = newCard.querySelector(".reel-like-trigger");
            const countEl = newCard.querySelector(".reel-like-count");
            const muteBtn = newCard.querySelector(".reel-mute-trigger");

            vid.onclick = () => (vid.paused ? vid.play() : vid.pause());
            likeBtn.onclick = () => {
                isLiked = !isLiked;
                likes += isLiked ? 1 : -1;
                likeBtn.innerText = isLiked ? "❤️" : "🤍";
                countEl.innerText = likes;
            };
            muteBtn.onclick = () => {
                vid.muted = !vid.muted;
                muteBtn.innerText = vid.muted ? "🔇" : "🔊";
            };

            reelsSection.insertBefore(newCard, reelsSection.firstChild);
            closeFixModal();

            // सीधा Reels टैब खोलकर नई Reel चलाएं
            const navReelsBtn = document.getElementById("nav-reels-btn");
            if (navReelsBtn) navReelsBtn.click();
            reelsSection.scrollTo({ top: 0, behavior: "smooth" });
            vid.play().catch(() => {});
        };
    }

    // 2. Choice Menu के "Create Reel" बटन को पक्के तौर पर इस मोडल से जोड़ें
    const choiceReelBtn = document.getElementById("choice-reel-btn");
    if (choiceReelBtn) {
        choiceReelBtn.onclick = function () {
            const choiceModal = document.getElementById("create-choice-modal");
            if (choiceModal) choiceModal.style.display = "none";
            reelModal.style.display = "flex";
            reelModal.style.zIndex = "2000";
        };
    }
})();
// ===== DIRECT MESSAGES (DM) FEATURE (APPEND AT BOTTOM) =====
(function setupDirectMessages() {
    const profileTopBar = document.querySelector(".profile-top-bar");
    const settingsBtn = document.getElementById("open-settings");
    const profileSection = document.querySelector(".profile-container");
    const feedSection = document.getElementById("feed-container");

    if (!profileTopBar || !settingsBtn || !profileSection) return;

    // 1. Top Bar में Settings (☰) के बगल में Message (💬) बटन जोड़ें
    const actionsWrapper = document.createElement("div");
    actionsWrapper.className = "top-bar-actions";
    profileTopBar.insertBefore(actionsWrapper, settingsBtn);

    const dmBtn = document.createElement("button");
    dmBtn.className = "dm-open-btn";
    dmBtn.id = "open-dm-btn";
    dmBtn.title = "Direct Messages";
    dmBtn.innerText = "💬";

    actionsWrapper.appendChild(dmBtn);
    actionsWrapper.appendChild(settingsBtn);

    // 2. सैंपल दोस्तों और चैट का डेटा (localStorage के साथ)
    const defaultChats = {
        "rahul_dev": {
            name: "Rahul Sharma",
            avatar: "https://picsum.photos",
            messages: [
                { sender: "them", text: "भाई, तुम्हारी नई Instagram Clone वेबसाइट कमाल की लग रही है! 🔥" }
            ]
        },
        "priya_ui": {
            name: "Priya Verma",
            avatar: "https://picsum.photos",
            messages: [
                { sender: "them", text: "Hey! Dark mode और Reels फीचर बहुत स्मूद चल रहे हैं ✨" }
            ]
        },
        "tech_arjun": {
            name: "Arjun Singh",
            avatar: "https://picsum.photos",
            messages: [
                { sender: "them", text: "GitHub पर लाइव लिंक शेयर करना भाई, मुझे भी देखना है 💻" }
            ]
        }
    };

    let chatData = JSON.parse(localStorage.getItem("insta_dm_chats")) || defaultChats;
    function saveChats() {
        localStorage.setItem("insta_dm_chats", JSON.stringify(chatData));
    }

    // 3. DM Container बनाएं
    const dmContainer = document.createElement("div");
    dmContainer.className = "dm-container";
    dmContainer.id = "dm-container";
    dmContainer.innerHTML = `
        <!-- स्क्रीन 1: दोस्तों की लिस्ट -->
        <div id="dm-inbox-view" style="display: flex; flex-direction: column; height: 100%;">
            <div class="dm-header">
                <button class="dm-back-btn" id="close-dm-btn">←</button>
                <span>Direct Messages</span>
                <span style="width: 18px;"></span>
            </div>
            <div class="dm-users-list" id="dm-users-list"></div>
        </div>

        <!-- स्क्रीन 2: एक्टिव चैट बॉक्स -->
        <div class="dm-chat-screen" id="dm-chat-view">
            <div class="dm-header">
                <button class="dm-back-btn" id="back-to-inbox-btn">←</button>
                <span id="active-chat-username">Username</span>
                <span style="width: 18px;"></span>
            </div>
            <div class="dm-messages-area" id="dm-messages-area"></div>
            <div class="dm-input-bar">
                <input type="text" id="dm-msg-input" placeholder="Message..." />
                <button id="dm-send-btn">Send</button>
            </div>
        </div>
    `;
    profileSection.parentNode.insertBefore(dmContainer, feedSection);

    let currentChatUser = null;
    const inboxView = document.getElementById("dm-inbox-view");
    const chatView = document.getElementById("dm-chat-view");
    const usersListEl = document.getElementById("dm-users-list");
    const messagesAreaEl = document.getElementById("dm-messages-area");
    const msgInputEl = document.getElementById("dm-msg-input");

    // 4. Inbox लिस्ट रेंडर करें
    function renderInbox() {
        usersListEl.innerHTML = "";
        Object.keys(chatData).forEach(username => {
            const userObj = chatData[username];
            const lastMsgObj = userObj.messages[userObj.messages.length - 1];
            const lastText = lastMsgObj ? (lastMsgObj.sender === "me" ? "You: " + lastMsgObj.text : lastMsgObj.text) : "Tap to chat";

            const row = document.createElement("div");
            row.className = "dm-user-row";
            row.innerHTML = `
                <img src="${userObj.avatar}" alt="${username}">
                <div class="dm-user-info">
                    <p class="dm-user-name">${username}</p>
                    <p class="dm-last-msg">${lastText}</p>
                </div>
            `;
            row.onclick = () => openUserChat(username);
            usersListEl.appendChild(row);
        });
    }

    // 5. किसी दोस्त की चैट खोलें
    function openUserChat(username) {
        currentChatUser = username;
        document.getElementById("active-chat-username").innerText = username;
        inboxView.style.display = "none";
        chatView.style.display = "flex";
        renderMessages();
    }

    function renderMessages() {
        if (!currentChatUser) return;
        messagesAreaEl.innerHTML = "";
        chatData[currentChatUser].messages.forEach(m => {
            const bubble = document.createElement("div");
            bubble.className = "msg-bubble " + (m.sender === "me" ? "msg-sent" : "msg-received");
            bubble.innerText = m.text;
            messagesAreaEl.appendChild(bubble);
        });
        messagesAreaEl.scrollTop = messagesAreaEl.scrollHeight;
    }

    // 6. मैसेज भेजने और ऑटो-रिप्लाई का लॉजिक
    function sendDirectMessage() {
        const text = msgInputEl.value.trim();
        if (!text || !currentChatUser) return;

        chatData[currentChatUser].messages.push({ sender: "me", text: text });
        msgInputEl.value = "";
        saveChats();
        renderMessages();

        // 1 सेकंड बाद सामने वाले दोस्त का ऑटो-रिप्लाई
        const targetUser = currentChatUser;
        setTimeout(() => {
            const replies = [
                "बिल्कुल सही कहा भाई! 👍",
                "हाँ, ये फीचर बहुत मस्त काम कर रहा है 😄",
                "Nice! कोड बहुत क्लीन लिखा है तुमने 🚀",
                "चलो बढ़िया है, आगे और नए फीचर्स जोड़ते हैं ✨"
            ];
            const randomReply = replies[Math.floor(Math.random() * replies.length)];
            chatData[targetUser].messages.push({ sender: "them", text: randomReply });
            saveChats();
            if (currentChatUser === targetUser) renderMessages();
            renderInbox();
        }, 1000);
    }

    document.getElementById("dm-send-btn").onclick = sendDirectMessage;
    msgInputEl.onkeydown = (e) => {
        if (e.key === "Enter") sendDirectMessage();
    };

    document.getElementById("back-to-inbox-btn").onclick = function () {
        currentChatUser = null;
        chatView.style.display = "none";
        inboxView.style.display = "flex";
        renderInbox();
    };

    // 7. DM स्क्रीन खोलने और बंद करने का लॉजिक
    dmBtn.onclick = function () {
        profileSection.style.display = "none";
        feedSection.style.display = "none";
        const exploreSec = document.getElementById("explore-container");
        const reelsSec = document.getElementById("reels-container");
        const activitySec = document.getElementById("activity-container");
        const storiesSec = document.getElementById("home-stories-bar");

        if (exploreSec) exploreSec.style.display = "none";
        if (reelsSec) reelsSec.style.display = "none";
        if (activitySec) activitySec.style.display = "none";
        if (storiesSec) storiesSec.style.display = "none";

        dmContainer.style.display = "flex";
        inboxView.style.display = "flex";
        chatView.style.display = "none";
        renderInbox();
    };

    document.getElementById("close-dm-btn").onclick = function () {
        dmContainer.style.display = "none";
        const profileBtn = document.getElementById("nav-profile-btn");
        if (profileBtn) profileBtn.click();
    };

    // नीचे के किसी भी टैब पर क्लिक करने से DM स्क्रीन बंद करें
    ["nav-home-btn", "nav-search-btn", "nav-reels-btn", "nav-activity-btn", "nav-profile-btn"].forEach(id => {
        const navEl = document.getElementById(id);
        if (!navEl) return;
        const prev = navEl.onclick;
        navEl.onclick = function () {
            dmContainer.style.display = "none";
            if (prev) prev();
        };
    });
})();
// ===== CHAT PHOTO, EMOJI & STICKERS ADD-ON (APPEND AT BOTTOM) =====
(function setupChatRichMedia() {
    const chatView = document.getElementById("dm-chat-view");
    const inputBar = chatView ? chatView.querySelector(".dm-input-bar") : null;
    const msgInput = document.getElementById("dm-msg-input");
    const messagesArea = document.getElementById("dm-messages-area");
    const activeUserHeader = document.getElementById("active-chat-username");

    if (!chatView || !inputBar || !msgInput || !messagesArea) return;

    // 1. Emojis और Stickers की लिस्ट
    const emojisList = ["😀", "😂", "🥰", "😎", "🔥", "❤️", "🙌", "👏", "🎉", "😢", "😮", "💯", "✨", "🚀", "🤝", "👍"];
    const stickersList = ["🦁", "🐼", "🚀", "🏆", "💖", "🥳", "🤖", "👻", "🍕", "🎸", "🌈", "⚡"];

    // 2. Media Toolbar और Picker Drawer बनाएं
    const pickerDrawer = document.createElement("div");
    pickerDrawer.className = "dm-picker-drawer";
    pickerDrawer.id = "dm-picker-drawer";

    const toolbar = document.createElement("div");
    toolbar.className = "dm-media-toolbar";
    toolbar.innerHTML = `
        <button class="dm-tool-btn" id="dm-emoji-toggle" title="Emojis">😊</button>
        <button class="dm-tool-btn" id="dm-sticker-toggle" title="Stickers">🎭</button>
        <button class="dm-tool-btn" id="dm-photo-toggle" title="Send Photo">📷</button>
        <input type="file" id="dm-photo-input" accept="image/*" hidden>
    `;

    chatView.insertBefore(pickerDrawer, inputBar);
    chatView.insertBefore(toolbar, inputBar);

    let activeDrawerMode = ""; // 'emoji' या 'sticker'

    // 3. Emoji ड्रॉअर खोलने का लॉजिक
    document.getElementById("dm-emoji-toggle").onclick = function () {
        if (activeDrawerMode === "emoji") {
            pickerDrawer.style.display = "none";
            activeDrawerMode = "";
            return;
        }
        activeDrawerMode = "emoji";
        pickerDrawer.innerHTML = "";
        emojisList.forEach(em => {
            const span = document.createElement("span");
            span.className = "dm-emoji-item";
            span.innerText = em;
            span.onclick = function () {
                msgInput.value += em;
                msgInput.focus();
            };
            pickerDrawer.appendChild(span);
        });
        pickerDrawer.style.display = "flex";
    };

    // 4. Sticker ड्रॉअर खोलने का लॉजिक (स्टिकर पर क्लिक करते ही सीधा सेंड होगा)
    document.getElementById("dm-sticker-toggle").onclick = function () {
        if (activeDrawerMode === "sticker") {
            pickerDrawer.style.display = "none";
            activeDrawerMode = "";
            return;
        }
        activeDrawerMode = "sticker";
        pickerDrawer.innerHTML = "";
        stickersList.forEach(st => {
            const span = document.createElement("span");
            span.className = "dm-sticker-item";
            span.innerText = st;
            span.onclick = function () {
                sendSpecialChatItem("sticker", st);
                pickerDrawer.style.display = "none";
                activeDrawerMode = "";
            };
            pickerDrawer.appendChild(span);
        });
        pickerDrawer.style.display = "flex";
    };

    // 5. Photo भेजने का लॉजिक
    const photoInput = document.getElementById("dm-photo-input");
    document.getElementById("dm-photo-toggle").onclick = function () {
        photoInput.click();
    };

    photoInput.onchange = function (e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (ev) {
            sendSpecialChatItem("photo", ev.target.result);
            photoInput.value = "";
        };
        reader.readAsDataURL(file);
    };

    // 6. Photo या Sticker को localStorage में सेव करके स्क्रीन पर दिखाने का फंक्शन
    function sendSpecialChatItem(type, content) {
        const username = activeUserHeader ? activeUserHeader.innerText : null;
        if (!username) return;

        let chats = JSON.parse(localStorage.getItem("insta_dm_chats")) || {};
        if (!chats[username]) return;

        chats[username].messages.push({
            sender: "me",
            type: type,
            text: type === "photo" ? "📷 Photo" : content,
            media: content
        });

        localStorage.setItem("insta_dm_chats", JSON.stringify(chats));
        renderEnhancedMessages(username);

        // ऑटो-रिप्लाई
        setTimeout(() => {
            let latestChats = JSON.parse(localStorage.getItem("insta_dm_chats")) || {};
            if (!latestChats[username]) return;
            const replyText = type === "photo" ? "वाह, क्या मस्त फोटो भेजी है भाई! 📸🔥" : "हाहा, जबरदस्त स्टिकर! 😄🙌";
            latestChats[username].messages.push({ sender: "them", text: replyText });
            localStorage.setItem("insta_dm_chats", JSON.stringify(latestChats));
            if (activeUserHeader.innerText === username) {
                renderEnhancedMessages(username);
            }
        }, 1000);
    }

    // 7. चैट स्क्रीन को अपग्रेड करें ताकि फोटो और बड़े स्टिकर सही से दिखें
    function renderEnhancedMessages(username) {
        const chats = JSON.parse(localStorage.getItem("insta_dm_chats")) || {};
        if (!chats[username]) return;

        messagesArea.innerHTML = "";
        chats[username].messages.forEach(m => {
            const bubble = document.createElement("div");
            bubble.className = "msg-bubble " + (m.sender === "me" ? "msg-sent" : "msg-received");

            if (m.type === "photo" && m.media) {
                bubble.classList.add("msg-photo-bubble");
                bubble.innerHTML = `<img src="${m.media}" alt="Sent Photo">`;
            } else if (m.type === "sticker") {
                bubble.classList.add("msg-sticker-bubble");
                bubble.innerText = m.media || m.text;
            } else {
                bubble.innerText = m.text;
            }

            messagesArea.appendChild(bubble);
        });
        messagesArea.scrollTop = messagesArea.scrollHeight;
    }

    // चैट खुलने पर या नया मैसेज आने पर मीडिया रेंडरिंग सिंक रखें
    const observer = new MutationObserver(() => {
        const user = activeUserHeader.innerText;
        const hasPlainMediaTag = Array.from(messagesArea.querySelectorAll(".msg-bubble")).some(
            el => el.innerText === "📷 Photo" && !el.querySelector("img")
        );
        if (hasPlainMediaTag && user) {
            renderEnhancedMessages(user);
        }
    });
    observer.observe(messagesArea, { childList: true });

    // किसी दोस्त की चैट पर क्लिक करते ही पुरानी भेजी गई फोटो/स्टिकर्स भी सही से लोड करें
    document.getElementById("dm-users-list").addEventListener("click", () => {
        setTimeout(() => {
            const user = activeUserHeader.innerText;
            if (user) renderEnhancedMessages(user);
        }, 20);
    });
})();
// ===== MOVE MEDIA ICONS NEXT TO SEND BUTTON (APPEND AT BOTTOM) =====
(function moveIconsNextToSend() {
    const inputBar = document.querySelector(".dm-input-bar");
    const sendBtn = document.getElementById("dm-send-btn");
    const emojiBtn = document.getElementById("dm-emoji-toggle");
    const stickerBtn = document.getElementById("dm-sticker-toggle");
    const photoBtn = document.getElementById("dm-photo-toggle");

    if (!inputBar || !sendBtn || !emojiBtn || !stickerBtn || !photoBtn) return;

    // तीनों आइकन्स के लिए एक कॉम्पैक्ट ग्रुप बनाएं
    const inlineGroup = document.createElement("div");
    inlineGroup.className = "dm-inline-icons";

    inlineGroup.appendChild(emojiBtn);
    inlineGroup.appendChild(stickerBtn);
    inlineGroup.appendChild(photoBtn);

    // इन्हें सीधे Send बटन के ठीक बगल में रखें
    inputBar.insertBefore(inlineGroup, sendBtn);
})();
// ===== CHAT HEADER THREE-LINES MENU & OPTIONS (APPEND AT BOTTOM) =====
(function setupChatHeaderMenu() {
    const chatView = document.getElementById("dm-chat-view");
    if (!chatView) return;

    const chatHeader = chatView.querySelector(".dm-header");
    const activeUserEl = document.getElementById("active-chat-username");
    const messagesArea = document.getElementById("dm-messages-area");
    const msgInput = document.getElementById("dm-msg-input");
    const sendBtn = document.getElementById("dm-send-btn");

    if (!chatHeader || !activeUserEl || !messagesArea) return;

    // 1. चैट हेडर के दाईं तरफ खाली स्पैन को बदलकर ☰ बटन लगाएं
    const rightPlaceholder = chatHeader.lastElementChild;
    const chatMenuBtn = document.createElement("button");
    chatMenuBtn.className = "dm-chat-menu-btn";
    chatMenuBtn.id = "open-chat-menu-btn";
    chatMenuBtn.title = "Chat Options";
    chatMenuBtn.innerText = "☰";
    chatHeader.replaceChild(chatMenuBtn, rightPlaceholder);

    // 2. Chat Options Modal बनाएं
    const chatMenuModal = document.createElement("div");
    chatMenuModal.className = "modal-overlay";
    chatMenuModal.id = "dm-chat-options-modal";
    chatMenuModal.style.cssText = "display: none; z-index: 3500;";
    chatMenuModal.innerHTML = `
        <div class="modal-box" onclick="event.stopPropagation()">
            <div class="modal-header">
                <button class="close-btn" id="close-chat-menu-modal">✕</button>
                <span>Chat Settings</span>
                <span style="width: 16px;"></span>
            </div>
            <div class="modal-body">
                <button class="chat-menu-option" id="chat-opt-theme">🎨 Change Chat Background</button>
                <button class="chat-menu-option" id="chat-opt-search">🔍 Search in Conversation</button>
                <button class="chat-menu-option" id="chat-opt-block">🚫 Block / Unblock User</button>
                <button class="chat-menu-option" id="chat-opt-clear" style="color: #ed4956;">🗑️ Clear Chat History</button>
            </div>
        </div>
    `;
    document.body.appendChild(chatMenuModal);

    // 3. मोडल खोलने और बंद करने का लॉजिक
    chatMenuBtn.onclick = function () {
        const user = activeUserEl.innerText;
        const blockedList = JSON.parse(localStorage.getItem("insta_blocked_users")) || [];
        const isBlocked = blockedList.includes(user);
        document.getElementById("chat-opt-block").innerText = isBlocked ? "✅ Unblock User" : "🚫 Block User";
        chatMenuModal.style.display = "flex";
    };

    document.getElementById("close-chat-menu-modal").onclick = () => (chatMenuModal.style.display = "none");
    chatMenuModal.onclick = () => (chatMenuModal.style.display = "none");

    // विकल्प 1: चैट बैकग्राउंड थीम बदलें
    const themes = ["", "linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%)", "linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)", "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)", "#1a1a2e"];
    let themeIdx = 0;
    document.getElementById("chat-opt-theme").onclick = function () {
        themeIdx = (themeIdx + 1) % themes.length;
        messagesArea.style.background = themes[themeIdx];
        chatMenuModal.style.display = "none";
    };

    // विकल्प 2: चैट में शब्द खोजें
    document.getElementById("chat-opt-search").onclick = function () {
        chatMenuModal.style.display = "none";
        const query = prompt("चैट में कौन सा शब्द खोजना है?");
        if (!query) return;
        const bubbles = messagesArea.querySelectorAll(".msg-bubble");
        let found = 0;
        bubbles.forEach(b => {
            if (b.innerText.toLowerCase().includes(query.toLowerCase())) {
                b.style.outline = "2px solid #ff9800";
                b.scrollIntoView({ behavior: "smooth", block: "center" });
                found++;
            } else {
                b.style.outline = "none";
            }
        });
        if (found === 0) alert("कोई मिलता-जुलता मैसेज नहीं मिला।");
    };

    // विकल्प 3: यूज़र को ब्लॉक / अनब्लॉक करें
    function applyBlockState() {
        const user = activeUserEl.innerText;
        const blockedList = JSON.parse(localStorage.getItem("insta_blocked_users")) || [];
        const isBlocked = blockedList.includes(user);
        if (msgInput && sendBtn) {
            msgInput.disabled = isBlocked;
            sendBtn.disabled = isBlocked;
            msgInput.placeholder = isBlocked ? "You blocked this user" : "Message...";
        }
    }

    document.getElementById("chat-opt-block").onclick = function () {
        const user = activeUserEl.innerText;
        let blockedList = JSON.parse(localStorage.getItem("insta_blocked_users")) || [];
        if (blockedList.includes(user)) {
            blockedList = blockedList.filter(u => u !== user);
        } else {
            blockedList.push(user);
        }
        localStorage.setItem("insta_blocked_users", JSON.stringify(blockedList));
        applyBlockState();
        chatMenuModal.style.display = "none";
    };

    // विकल्प 4: पूरी चैट हिस्ट्री साफ़ करें
    document.getElementById("chat-opt-clear").onclick = function () {
        const user = activeUserEl.innerText;
        if (!confirm(`क्या आप ${user} की पूरी चैट डिलीट करना चाहते हैं?`)) return;

        let chats = JSON.parse(localStorage.getItem("insta_dm_chats")) || {};
        if (chats[user]) {
            chats[user].messages = [];
            localStorage.setItem("insta_dm_chats", JSON.stringify(chats));
        }
        messagesArea.innerHTML = "";
        chatMenuModal.style.display = "none";
    };

    // किसी भी चैट में जाते ही ब्लॉक स्टेटस चेक करें
    const usersList = document.getElementById("dm-users-list");
    if (usersList) {
        usersList.addEventListener("click", () => setTimeout(applyBlockState, 30));
    }
})();
// ===== TOP POP-UP NOTIFICATION BANNER (APPEND AT BOTTOM) =====
(function setupTopNotificationBanner() {
    // 1. स्क्रीन के ऊपर Notification Banner एलिमेंट बनाएं
    const banner = document.createElement("div");
    banner.className = "top-toast-banner";
    banner.id = "top-toast-banner";
    banner.innerHTML = `
        <span class="toast-icon" id="toast-icon">🔔</span>
        <div class="toast-content">
            <span class="toast-title" id="toast-title">Instagram</span>
            <span id="toast-message">New notification</span>
        </div>
    `;
    document.body.appendChild(banner);

    let hideTimer = null;

    // 2. नोटिफिकेशन दिखाने का ग्लोबल फंक्शन
    window.showTopNotification = function (icon, title, message, onClickAction = null) {
        document.getElementById("toast-icon").innerText = icon;
        document.getElementById("toast-title").innerText = title;
        document.getElementById("toast-message").innerText = message;

        banner.onclick = function () {
            banner.classList.remove("show");
            if (typeof onClickAction === "function") onClickAction();
        };

        banner.classList.add("show");
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => {
            banner.classList.remove("show");
        }, 3200);
    };

    // 3. Like और Save होने पर नोटिफिकेशन दिखाएं
    if (typeof toggleLike === "function") {
        const origLike = toggleLike;
        window.toggleLike = function (postId) {
            origLike(postId);
            const post = allPosts.find(p => p.id === postId);
            if (post && post.isLiked) {
                window.showTopNotification("❤️", "Activity", "You liked a post!");
            }
        };
    }

    if (typeof toggleSavePost === "function") {
        const origSave = toggleSavePost;
        window.toggleSavePost = function (postId) {
            origSave(postId);
            const post = allPosts.find(p => p.id === postId);
            if (post && post.isSaved) {
                window.showTopNotification("🔖", "Saved", "Post saved to your collection!");
            }
        };
    }

    // 4. चैट (DM) में नया मैसेज या ऑटो-रिप्लाई आने पर नोटिफिकेशन दिखाएं
    const messagesArea = document.getElementById("dm-messages-area");
    if (messagesArea) {
        const chatObserver = new MutationObserver((mutations) => {
            mutations.forEach((m) => {
                m.addedNodes.forEach((node) => {
                    if (node.classList && node.classList.contains("msg-received")) {
                        const senderName = document.getElementById("active-chat-username")?.innerText || "Friend";
                        const msgText = node.innerText || "Sent you a message";
                        window.showTopNotification("💬", senderName, msgText, () => {
                            const dmBtn = document.getElementById("open-dm-btn");
                            if (dmBtn) dmBtn.click();
                        });
                    }
                });
            });
        });
        chatObserver.observe(messagesArea, { childList: true });
    }
})();
// ===== SWAP ACTIVITY (❤️) AND MESSAGES (💬) ICONS (APPEND AT BOTTOM) =====
(function swapActivityAndChatIcons() {
    const bottomActivityBtn = document.getElementById("nav-activity-btn");
    const topDmBtn = document.getElementById("open-dm-btn");

    if (!bottomActivityBtn || !topDmBtn) return;

    // 1. दोनों बटनों के आइकन और टाइटल आपस में बदलें
    bottomActivityBtn.innerText = "💬";
    bottomActivityBtn.title = "Direct Messages";

    topDmBtn.innerText = "❤️";
    topDmBtn.title = "Activity & Notifications";

    // 2. दोनों के क्लिक फंक्शन (Actions) भी आपस में बदलें
    const openActivityFn = bottomActivityBtn.onclick;
    const openDmFn = topDmBtn.onclick;

    bottomActivityBtn.onclick = function (e) {
        if (openDmFn) openDmFn.call(this, e);
        // नीचे वाले बार में 💬 बटन को Active हाइलाइट करें
        document.querySelectorAll(".nav-item-btn").forEach(btn => btn.classList.remove("active"));
        bottomActivityBtn.classList.add("active");
    };

    topDmBtn.onclick = function (e) {
        if (openActivityFn) openActivityFn.call(this, e);
    };
})();
// ===== ADD BACK BUTTON INSIDE ACTIVITY & NOTIFICATIONS (APPEND AT BOTTOM) =====
(function addActivityBackButton() {
    const activityContainer = document.getElementById("activity-container");
    const headerTitle = activityContainer ? activityContainer.querySelector(".activity-header-title") : null;

    if (!activityContainer || !headerTitle) return;

    // अगर पहले से बैक बटन नहीं लगा है तो नया बनाएं
    if (document.getElementById("close-activity-back-btn")) return;

    const headerBar = document.createElement("div");
    headerBar.style.cssText = "display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; margin-bottom: 12px; border-bottom: 1px solid #efefef;";

    const backBtn = document.createElement("button");
    backBtn.id = "close-activity-back-btn";
    backBtn.className = "dm-back-btn";
    backBtn.title = "Back to Profile";
    backBtn.innerText = "←";

    // बैक बटन दबाने पर Activity बंद करके वापस Profile दिखाएं
    backBtn.onclick = function () {
        activityContainer.style.display = "none";
        const profileBtn = document.getElementById("nav-profile-btn");
        if (profileBtn) profileBtn.click();
    };

    headerTitle.style.cssText = "margin: 0; padding: 0; border: none; font-size: 16px; font-weight: bold;";

    const rightSpacer = document.createElement("span");
    rightSpacer.style.width = "18px";

    activityContainer.insertBefore(headerBar, headerTitle);
    headerBar.appendChild(backBtn);
    headerBar.appendChild(headerTitle);
    headerBar.appendChild(rightSpacer);
})();
// ===== INSTAGRAM LOGIN / ACCOUNT SETUP & LOGOUT (APPEND AT BOTTOM) =====
(function setupUserAuthentication() {
    // 1. Login / Welcome स्क्रीन बनाएं
    const authOverlay = document.createElement("div");
    authOverlay.className = "auth-screen-overlay";
    authOverlay.id = "insta-auth-overlay";
    authOverlay.style.display = "none";
    authOverlay.innerHTML = `
        <div class="auth-card-box">
            <h1 class="auth-logo-title">Instagram</h1>
            <p class="auth-subtitle">अपना खुद का अकाउंट बनाएं और दोस्तों के साथ फोटो, रील्स और स्टोरी शेयर करें ✨</p>
            <input type="text" id="auth-username-input" class="auth-input-field" placeholder="Username (e.g. rohit_sharma)" />
            <input type="text" id="auth-nickname-input" class="auth-input-field" placeholder="Full Name (e.g. Rohit Sharma)" />
            <input type="text" id="auth-bio-input" class="auth-input-field" placeholder="Bio (Optional, e.g. Explorer 🌍)" />
            <button id="auth-login-submit-btn" class="auth-submit-btn">Continue to App 🚀</button>
        </div>
    `;
    document.body.appendChild(authOverlay);

    // 2. चेक करें कि क्या इस ब्राउज़र पर यूज़र पहले से लॉगिन है
    const isLoggedIn = localStorage.getItem("insta_is_logged_in") === "true";
    if (!isLoggedIn) {
        authOverlay.style.display = "flex";
    }

    // 3. Continue दबाने पर यूज़र की खुद की प्रोफ़ाइल सेट करें
    document.getElementById("auth-login-submit-btn").onclick = function () {
        const rawUser = document.getElementById("auth-username-input").value.trim();
        const rawNick = document.getElementById("auth-nickname-input").value.trim();
        const rawBio = document.getElementById("auth-bio-input").value.trim();

        if (!rawUser || !rawNick) {
            alert("कृपया अपना Username और Full Name ज़रूर लिखें!");
            return;
        }

        const cleanUsername = rawUser.toLowerCase().replace(/\s+/g, "_");
        const randomAvatar = `https://picsum.photos{encodeURIComponent(cleanUsername)}/200`;

        // यूज़र प्रोफ़ाइल अपडेट करें
        if (typeof userProfile !== "undefined") {
            userProfile.username = cleanUsername;
            userProfile.nickname = rawNick;
            userProfile.bio = rawBio || `Hello! I'm ${rawNick} ✨`;
            userProfile.dp = randomAvatar;
        }

        // डिफ़ॉल्ट पहली पोस्ट भी नए यूज़र के नाम से कर दें ताकि किसी और की ID न दिखे
        if (typeof allPosts !== "undefined" && allPosts.length > 0) {
            allPosts[0].username = cleanUsername;
            allPosts[0].userDp = randomAvatar;
            allPosts[0].caption = `मेरी पहली पोस्ट! 🎉✨`;
        }

        localStorage.setItem("insta_is_logged_in", "true");
        if (typeof saveToStorage === "function") saveToStorage();
        if (typeof renderProfile === "function") renderProfile();
        if (typeof renderAll === "function") renderAll();

        authOverlay.style.display = "none";
        if (typeof window.showTopNotification === "function") {
            window.showTopNotification("🎉", "Welcome!", `Logged in as @${cleanUsername}`);
        }
    };

    // 4. Settings Modal (☰) में "Log Out / Switch Account" बटन जोड़ें
    const settingsModalBody = document.querySelector("#dynamic-settings-modal .modal-body");
    if (settingsModalBody && !document.getElementById("logout-account-btn")) {
        const logoutBtn = document.createElement("button");
        logoutBtn.className = "settings-option-btn";
        logoutBtn.id = "logout-account-btn";
        logoutBtn.style.color = "#ed4956";
        logoutBtn.innerText = "🚪 Log Out / Switch Account";

        logoutBtn.onclick = function () {
            if (confirm("क्या आप Log Out करके नया अकाउंट बनाना चाहते हैं?")) {
                localStorage.removeItem("insta_is_logged_in");
                document.getElementById("dynamic-settings-modal").style.display = "none";
                document.getElementById("auth-username-input").value = "";
                document.getElementById("auth-nickname-input").value = "";
                document.getElementById("auth-bio-input").value = "";
                authOverlay.style.display = "flex";
            }
        };

        // Reset बटन से ठीक ऊपर Log Out बटन लगाएं
        const resetBtn = document.getElementById("reset-all-data-btn");
        if (resetBtn) {
            settingsModalBody.insertBefore(logoutBtn, resetBtn);
        } else {
            settingsModalBody.appendChild(logoutBtn);
        }
    }
})();
// ===== DYNAMIC FOLLOWERS & FOLLOWING SYSTEM (APPEND AT BOTTOM) =====
(function setupDynamicFollowSystem() {
    const statBoxes = document.querySelectorAll(".profile-stats .stat-box");
    if (statBoxes.length < 3) return;

    const followersBox = statBoxes[1];
    const followingBox = statBoxes[2];
    const followersNumEl = followersBox.querySelector(".stat-num");
    const followingNumEl = followingBox.querySelector(".stat-num");

    // 1. सैंपल यूज़र्स की लिस्ट जिन्हें Follow / Unfollow किया जा सके
    const defaultNetwork = [
        { username: "rahul_dev", name: "Rahul Sharma", avatar: "https://picsum.photos", isFollowing: true, isFollower: true },
        { username: "priya_ui", name: "Priya Verma", avatar: "https://picsum.photos", isFollowing: true, isFollower: true },
        { username: "tech_arjun", name: "Arjun Singh", avatar: "https://picsum.photos", isFollowing: false, isFollower: true },
        { username: "neha_clicks", name: "Neha Gupta", avatar: "https://picsum.photos", isFollowing: false, isFollower: false },
        { username: "rohan_js", name: "Rohan Das", avatar: "https://picsum.photos", isFollowing: false, isFollower: true }
    ];

    let networkData = JSON.parse(localStorage.getItem("insta_network_data")) || defaultNetwork;

    function saveNetwork() {
        localStorage.setItem("insta_network_data", JSON.stringify(networkData));
    }

    // 2. प्रोफ़ाइल पर सही Followers और Following गिनती अपडेट करें
    function updateFollowCounts() {
        const followersCount = networkData.filter(u => u.isFollower).length;
        const followingCount = networkData.filter(u => u.isFollowing).length;

        if (followersNumEl) followersNumEl.innerText = followersCount;
        if (followingNumEl) followingNumEl.innerText = followingCount;
    }

    // 3. Followers / Following लिस्ट दिखाने के लिए पॉप-अप मोडल बनाएं
    const followModal = document.createElement("div");
    followModal.className = "modal-overlay";
    followModal.id = "follow-list-modal";
    followModal.style.cssText = "display: none; z-index: 4000;";
    followModal.innerHTML = `
        <div class="modal-box" onclick="event.stopPropagation()">
            <div class="modal-header">
                <button class="close-btn" id="close-follow-modal">✕</button>
                <span id="follow-modal-title">Connections</span>
                <span style="width: 16px;"></span>
            </div>
            <div class="modal-body" id="follow-modal-list" style="max-height: 320px; overflow-y: auto;"></div>
        </div>
    `;
    document.body.appendChild(followModal);

    function openFollowModal(mode) {
        const titleEl = document.getElementById("follow-modal-title");
        const listEl = document.getElementById("follow-modal-list");
        titleEl.innerText = mode === "followers" ? "Followers" : "Following & Suggested";
        listEl.innerHTML = "";

        // Followers टैब में सिर्फ़ फॉलोअर्स दिखाएं, Following टैब में सभी यूज़र्स दिखाएं ताकि नए लोगों को फॉलो कर सकें
        const usersToShow = mode === "followers"
            ? networkData.filter(u => u.isFollower)
            : networkData;

        if (usersToShow.length === 0) {
            listEl.innerHTML = '<p style="text-align: center; color: #8e8e8e; padding: 20px;">No users found.</p>';
        }

        usersToShow.forEach(user => {
            const row = document.createElement("div");
            row.className = "follow-user-row";
            row.innerHTML = `
                <div class="follow-user-left">
                    <img src="${user.avatar}" alt="${user.username}">
                    <div>
                        <div style="font-weight: bold; font-size: 13px;">${user.username}</div>
                        <div style="font-size: 12px; color: #8e8e8e;">${user.name}</div>
                    </div>
                </div>
                <button class="follow-toggle-btn ${user.isFollowing ? "following" : ""}">
                    ${user.isFollowing ? "Following" : "Follow"}
                </button>
            `;

            const btn = row.querySelector(".follow-toggle-btn");
            btn.onclick = function () {
                user.isFollowing = !user.isFollowing;
                saveNetwork();
                updateFollowCounts();
                btn.className = "follow-toggle-btn " + (user.isFollowing ? "following" : "");
                btn.innerText = user.isFollowing ? "Following" : "Follow";
            };

            listEl.appendChild(row);
        });

        followModal.style.display = "flex";
    }

    followersBox.onclick = () => openFollowModal("followers");
    followingBox.onclick = () => openFollowModal("following");

    document.getElementById("close-follow-modal").onclick = () => (followModal.style.display = "none");
    followModal.onclick = () => (followModal.style.display = "none");

    // पेज लोड होते ही सही काउंट दिखाएं
    updateFollowCounts();
})();
// ===== REMOVE BOT FOLLOWERS & REAL ACCOUNTS ONLY (APPEND AT BOTTOM) =====
(function enableRealUsersOnlyFollowSystem() {
    const statBoxes = document.querySelectorAll(".profile-stats .stat-box");
    if (statBoxes.length < 3) return;

    const followersBox = statBoxes[1];
    const followingBox = statBoxes[2];
    const followersNumEl = followersBox.querySelector(".stat-num");
    const followingNumEl = followingBox.querySelector(".stat-num");

    // 1. पहले से सेव किए गए नकली बॉट डेटा को साफ़ करें और सिर्फ़ असली यूज़र्स की लिस्ट रखें
    let realUsersRegistry = JSON.parse(localStorage.getItem("insta_real_registered_users")) || [];
    let myFollowingList = JSON.parse(localStorage.getItem("insta_real_following")) || [];
    let myFollowersList = JSON.parse(localStorage.getItem("insta_real_followers")) || [];

    // अगर अभी का लॉगिन यूज़र रजिस्टर नहीं है तो उसे असली यूज़र्स की लिस्ट में जोड़ें
    if (typeof userProfile !== "undefined" && userProfile.username) {
        const exists = realUsersRegistry.some(u => u.username === userProfile.username);
        if (!exists) {
            realUsersRegistry.push({
                username: userProfile.username,
                name: userProfile.nickname || userProfile.username,
                avatar: userProfile.dp || "https://picsum.photos"
            });
            localStorage.setItem("insta_real_registered_users", JSON.stringify(realUsersRegistry));
        }
    }

    // जब कोई नया व्यक्ति Login/Create Account करेगा तो उसे भी असली यूज़र्स में सेव करें
    const authSubmitBtn = document.getElementById("auth-login-submit-btn");
    if (authSubmitBtn) {
        const origAuthClick = authSubmitBtn.onclick;
        authSubmitBtn.onclick = function (e) {
            if (origAuthClick) origAuthClick.call(this, e);
            if (typeof userProfile !== "undefined" && userProfile.username) {
                let reg = JSON.parse(localStorage.getItem("insta_real_registered_users")) || [];
                if (!reg.some(u => u.username === userProfile.username)) {
                    reg.push({
                        username: userProfile.username,
                        name: userProfile.nickname || userProfile.username,
                        avatar: userProfile.dp || "https://picsum.photos"
                    });
                    localStorage.setItem("insta_real_registered_users", JSON.stringify(reg));
                }
            }
            updateRealFollowUI();
        };
    }

    // 2. प्रोफ़ाइल पर असली गिनती (शुरुआत में 0) दिखाएं
    function updateRealFollowUI() {
        const currentUsername = (typeof userProfile !== "undefined") ? userProfile.username : "";
        const validFollowers = myFollowersList.filter(u => u !== currentUsername);
        const validFollowing = myFollowingList.filter(u => u !== currentUsername);

        if (followersNumEl) followersNumEl.innerText = validFollowers.length;
        if (followingNumEl) followingNumEl.innerText = validFollowing.length;
    }

    // 3. Followers और Following पॉप-अप को सिर्फ़ असली यूज़र्स के लिए अपडेट करें
    function openRealFollowModal(mode) {
        const followModal = document.getElementById("follow-list-modal");
        const titleEl = document.getElementById("follow-modal-title");
        const listEl = document.getElementById("follow-modal-list");
        if (!followModal || !titleEl || !listEl) return;

        const currentUsername = (typeof userProfile !== "undefined") ? userProfile.username : "";
        realUsersRegistry = JSON.parse(localStorage.getItem("insta_real_registered_users")) || [];

        titleEl.innerText = mode === "followers" ? "Followers" : "Following";
        listEl.innerHTML = "";

        // खुद को छोड़कर बाकी असली रजिस्टर्ड यूज़र्स निकालें
        const otherRealUsers = realUsersRegistry.filter(u => u.username !== currentUsername);
        const listToDisplay = mode === "followers"
            ? otherRealUsers.filter(u => myFollowersList.includes(u.username))
            : otherRealUsers;

        if (listToDisplay.length === 0) {
            listEl.innerHTML = mode === "followers"
                ? '<p style="text-align: center; color: #8e8e8e; padding: 25px;">No followers yet. (0 Followers)</p>'
                : '<p style="text-align: center; color: #8e8e8e; padding: 25px;">No other real accounts found yet. Share your link with friends to connect!</p>';
        }

        listToDisplay.forEach(user => {
            const isFollowing = myFollowingList.includes(user.username);
            const row = document.createElement("div");
            row.className = "follow-user-row";
            row.innerHTML = `
                <div class="follow-user-left">
                    <img src="${user.avatar}" alt="${user.username}">
                    <div>
                        <div style="font-weight: bold; font-size: 13px;">${user.username}</div>
                        <div style="font-size: 12px; color: #8e8e8e;">${user.name}</div>
                    </div>
                </div>
                <button class="follow-toggle-btn ${isFollowing ? "following" : ""}">
                    ${isFollowing ? "Following" : "Follow"}
                </button>
            `;

            const btn = row.querySelector(".follow-toggle-btn");
            btn.onclick = function () {
                if (myFollowingList.includes(user.username)) {
                    myFollowingList = myFollowingList.filter(name => name !== user.username);
                } else {
                    myFollowingList.push(user.username);
                }
                localStorage.setItem("insta_real_following", JSON.stringify(myFollowingList));
                updateRealFollowUI();

                const nowFollowing = myFollowingList.includes(user.username);
                btn.className = "follow-toggle-btn " + (nowFollowing ? "following" : "");
                btn.innerText = nowFollowing ? "Following" : "Follow";
            };

            listEl.appendChild(row);
        });

        followModal.style.display = "flex";
    }

    followersBox.onclick = () => openRealFollowModal("followers");
    followingBox.onclick = () => openRealFollowModal("following");

    // तुरंत बॉट नंबर हटाकर असली काउंट (0) सेट करें
    updateRealFollowUI();
})();
// ===== FIREBASE CLOUD LIVE MULTI-USER SYNC (APPEND AT BOTTOM) =====
(function setupFirebaseLiveSync() {
    // 1. यहाँ अपने Firebase प्रोजेक्ट का असली Config पेस्ट करें:
    const firebaseConfig = {
        apiKey: "YOUR_API_KEY",
        authDomain: "YOUR_PROJECT_://firebaseapp.com",
        projectId: "YOUR_PROJECT_ID",
        storageBucket: "YOUR_PROJECT_://appspot.com",
        messagingSenderId: "YOUR_SENDER_ID",
        appId: "YOUR_APP_ID"
    };

    // चेक करें कि SDK लोड हुआ है और Config भरा गया है या नहीं
    if (typeof firebase === "undefined") {
        console.warn("Firebase SDK not loaded in index.html");
        return;
    }
    if (firebaseConfig.apiKey === "YOUR_API_KEY") {
        console.warn("कृपया script.js में अपना असली firebaseConfig डालें!");
        return;
    }

    // 2. Firebase चालू करें
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    const db = firebase.firestore();

    // 3. असली यूज़र को Cloud (Firestore) पर रजिस्टर करें ताकि Followers/Following में असली लोग दिखें
    async function syncUserToCloud() {
        if (typeof userProfile === "undefined" || !userProfile.username) return;
        try {
            await db.collection("users").doc(userProfile.username).set({
                username: userProfile.username,
                name: userProfile.nickname || userProfile.username,
                bio: userProfile.bio || "",
                avatar: userProfile.dp || "https://picsum.photos",
                updatedAt: Date.now()
            }, { merge: true });
        } catch (err) {
            console.error("User cloud sync error:", err);
        }
    }

    // 4. Cloud से सभी असली यूज़र्स को लाइव सुनें (Real-time Users List)
    db.collection("users").onSnapshot((snapshot) => {
        const cloudUsers = [];
        snapshot.forEach((doc) => cloudUsers.push(doc.data()));
        localStorage.setItem("insta_real_registered_users", JSON.stringify(cloudUsers));
    });

    // 5. Cloud से सभी दोस्तों की लाइव पोस्ट्स सुनें (Real-time Feed)
    db.collection("posts").orderBy("id", "desc").onSnapshot((snapshot) => {
        const cloudPosts = [];
        snapshot.forEach((doc) => cloudPosts.push(doc.data()));

        if (cloudPosts.length > 0 && typeof allPosts !== "undefined") {
            allPosts = cloudPosts;
            if (typeof saveToStorage === "function") saveToStorage();
            if (typeof renderAll === "function") renderAll();
        }
    });

    // 6. जब आप नई पोस्ट डालें, तो उसे सीधे Cloud पर भेजें
    if (typeof publishPost === "function") {
        const origPublish = publishPost;
        window.publishPost = async function () {
            origPublish();
            if (typeof allPosts !== "undefined" && allPosts.length > 0) {
                const latestPost = allPosts[0];
                try {
                    await db.collection("posts").doc(String(latestPost.id)).set(latestPost);
                    if (typeof window.showTopNotification === "function") {
                        window.showTopNotification("☁️", "Cloud Synced", "आपकी पोस्ट अब सबके फ़ोन पर लाइव है!");
                    }
                } catch (err) {
                    alert("Cloud upload error (चेक करें कि फोटो 1MB से छोटी हो): " + err.message);
                }
            }
        };
    }

    // 7. Like, Save या Comment करने पर Cloud पर भी अपडेट करें
    if (typeof toggleLike === "function") {
        const origLike = toggleLike;
        window.toggleLike = async function (postId) {
            origLike(postId);
            const post = allPosts.find(p => p.id === postId);
            if (post) {
                await db.collection("posts").doc(String(postId)).set(post, { merge: true }).catch(() => {});
            }
        };
    }

    if (typeof addComment === "function") {
        const origComment = addComment;
        window.addComment = async function (postId) {
            origComment(postId);
            const post = allPosts.find(p => p.id === postId);
            if (post) {
                await db.collection("posts").doc(String(postId)).set(post, { merge: true }).catch(() => {});
            }
        };
    }

    // लॉगिन होते ही यूज़र को क्लाउड पर सेव करें
    const authBtn = document.getElementById("auth-login-submit-btn");
    if (authBtn) {
        const prevAuth = authBtn.onclick;
        authBtn.onclick = function (e) {
            if (prevAuth) prevAuth.call(this, e);
            syncUserToCloud();
        };
    }

    syncUserToCloud();
})();
// ===== FIREBASE LIVE MULTI-USER SYNC (CONFIGURED FOR my-instagram-clone-eec08) =====
(function setupFirebaseLiveSync() {
    const firebaseConfig = {
        apiKey: "AIzaSyCOEiV96CmvhfHMxdqgr1UpirZCpiCSKqI",
        authDomain: "my-instagram-clone-eec08.firebaseapp.com",
        projectId: "my-instagram-clone-eec08",
        storageBucket: "my-instagram-clone-eec08.firebasestorage.app",
        messagingSenderId: "1089478971312",
        appId: "1:1089478971312:web:70da4e5fd81915b4901075",
        measurementId: "G-E2VRZDJRXE"
    };

    if (typeof firebase === "undefined") {
        console.warn("Firebase SDK लोड नहीं हुआ है—कृपया index.html में दोनों script टैग चेक करें।");
        return;
    }

    // 1. Firebase चालू करें
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    const db = firebase.firestore();

    // 2. असली यूज़र को Cloud (Firestore) पर सेव करें
    async function syncUserToCloud() {
        if (typeof userProfile === "undefined" || !userProfile.username) return;
        try {
            await db.collection("users").doc(userProfile.username).set({
                username: userProfile.username,
                name: userProfile.nickname || userProfile.username,
                bio: userProfile.bio || "",
                avatar: userProfile.dp || "https://picsum.photos",
                updatedAt: Date.now()
            }, { merge: true });
        } catch (err) {
            console.error("User cloud sync error:", err);
        }
    }

    // 3. Cloud से सभी असली यूज़र्स को लाइव सुनें (Followers / Following के लिए)
    db.collection("users").onSnapshot((snapshot) => {
        const cloudUsers = [];
        snapshot.forEach((doc) => cloudUsers.push(doc.data()));
        localStorage.setItem("insta_real_registered_users", JSON.stringify(cloudUsers));
    });

    // 4. Cloud से सभी दोस्तों की लाइव पोस्ट्स सुनें (Real-time Feed)
    db.collection("posts").orderBy("id", "desc").onSnapshot((snapshot) => {
        const cloudPosts = [];
        snapshot.forEach((doc) => cloudPosts.push(doc.data()));

        if (cloudPosts.length > 0 && typeof allPosts !== "undefined") {
            allPosts = cloudPosts;
            if (typeof saveToStorage === "function") saveToStorage();
            if (typeof renderAll === "function") renderAll();
        }
    });

    // 5. नई पोस्ट डालने पर उसे सीधे Cloud पर अपलोड करें
    if (typeof publishPost === "function") {
        const origPublish = publishPost;
        window.publishPost = async function () {
            origPublish();
            if (typeof allPosts !== "undefined" && allPosts.length > 0) {
                const latestPost = allPosts[0];
                try {
                    await db.collection("posts").doc(String(latestPost.id)).set(latestPost);
                    if (typeof window.showTopNotification === "function") {
                        window.showTopNotification("☁️", "Cloud Synced!", "आपकी पोस्ट अब सबके फ़ोन पर लाइव है!");
                    }
                } catch (err) {
                    alert("Cloud upload error (ध्यान दें: फोटो 1MB से छोटी होनी चाहिए): " + err.message);
                }
            }
        };
    }

    // 6. Like और Comment को Cloud पर सिंक करें
    if (typeof toggleLike === "function") {
        const origLike = toggleLike;
        window.toggleLike = async function (postId) {
            origLike(postId);
            const post = allPosts.find(p => p.id === postId);
            if (post) {
                await db.collection("posts").doc(String(postId)).set(post, { merge: true }).catch(() => {});
            }
        };
    }

    if (typeof addComment === "function") {
        const origComment = addComment;
        window.addComment = async function (postId) {
            origComment(postId);
            const post = allPosts.find(p => p.id === postId);
            if (post) {
                await db.collection("posts").doc(String(postId)).set(post, { merge: true }).catch(() => {});
            }
        };
    }

    // लॉगिन होते ही यूज़र को क्लाउड पर सेव करें
    const authBtn = document.getElementById("auth-login-submit-btn");
    if (authBtn) {
        const prevAuth = authBtn.onclick;
        authBtn.onclick = function (e) {
            if (prevAuth) prevAuth.call(this, e);
            syncUserToCloud();
        };
    }

    syncUserToCloud();
})();

