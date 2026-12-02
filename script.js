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


