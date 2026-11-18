// ===== 1. LIKE & DOUBLE-CLICK LOGIC =====
const likeBtn = document.querySelector(".like-btn");
const likesCount = document.querySelector(".likes-count");
const postImage = document.querySelector(".post-image");
const bigHeart = document.querySelector(".big-heart");

let likes = 120;
let isLiked = false;

function toggleLike() {
    if (!isLiked) {
        likes++;
        isLiked = true;
        likeBtn.innerText = "❤️ Liked";
        likeBtn.style.color = "red";
    } else {
        likes--;
        isLiked = false;
        likeBtn.innerText = "🤍 Like";
        likeBtn.style.color = "black";
    }
    likesCount.innerText = likes + " likes";
}

likeBtn.addEventListener("click", toggleLike);

postImage.addEventListener("dblclick", function () {
    if (!isLiked) toggleLike();
    bigHeart.classList.add("show");
    setTimeout(() => bigHeart.classList.remove("show"), 800);
});

// ===== 2. BOOKMARK (SAVE POST) LOGIC =====
const postSaveBtn = document.querySelector(".post-actions .save-btn");
let isSaved = localStorage.getItem("postSaved") === "true";

function updateBookmarkUI() {
    if (isSaved) {
        postSaveBtn.innerText = "✅ Saved";
        postSaveBtn.style.color = "#0095f6";
    } else {
        postSaveBtn.innerText = "🔖 Save";
        postSaveBtn.style.color = "black";
    }
}

updateBookmarkUI();

postSaveBtn.addEventListener("click", function () {
    isSaved = !isSaved;
    localStorage.setItem("postSaved", isSaved);
    updateBookmarkUI();
});

// ===== 3. COMMENT BOX LOGIC =====
const commentInput = document.getElementById("comment-input");
const commentBtn = document.getElementById("comment-btn");
const commentsList = document.getElementById("comments-list");

function addComment() {
    const text = commentInput.value.trim();
    if (text === "") return;

    const commentDiv = document.createElement("div");
    commentDiv.classList.add("comment-item");

    const currentUser = document.getElementById("display-username").innerText;
    const textSpan = document.createElement("span");
    textSpan.innerHTML = `<strong>${currentUser}</strong> ${text}`;

    const deleteBtn = document.createElement("button");
    deleteBtn.innerText = "Delete";
    deleteBtn.classList.add("delete-btn");
    deleteBtn.addEventListener("click", () => commentDiv.remove());

    commentDiv.appendChild(textSpan);
    commentDiv.appendChild(deleteBtn);
    commentsList.appendChild(commentDiv);
    commentInput.value = "";
}

commentBtn.addEventListener("click", addComment);
commentInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addComment();
});

// ===== 4. EDIT PROFILE & DP CHANGE LOGIC =====
const openEditModalBtn = document.getElementById("open-edit-modal");
const editProfileModal = document.getElementById("edit-profile-modal");
const closeEditModalBtn = document.getElementById("close-edit-modal");
const saveProfileBtn = document.getElementById("save-profile-btn");

const inputDpFile = document.getElementById("input-dp-file");
const editDpPreview = document.getElementById("edit-dp-preview");
const mainProfileDp = document.querySelector(".profile-dp");

const inputUsername = document.getElementById("input-username");
const inputNickname = document.getElementById("input-nickname");
const inputBio = document.getElementById("input-bio");

const displayUsername = document.getElementById("display-username");
const displayNickname = document.getElementById("display-nickname");
const displayBio = document.getElementById("display-bio");

let newDpDataUrl = "";

openEditModalBtn.addEventListener("click", () => {
    editProfileModal.style.display = "flex";
});

closeEditModalBtn.addEventListener("click", () => {
    editProfileModal.style.display = "none";
});

// गैलरी से नई DP चुनना
inputDpFile.addEventListener("change", function () {
    const file = this.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            newDpDataUrl = e.target.result;
            editDpPreview.src = newDpDataUrl;
        };
        reader.readAsDataURL(file);
    }
});

// Done दबाने पर सभी बदलाव लागू करना
saveProfileBtn.addEventListener("click", () => {
    if (newDpDataUrl !== "") {
        mainProfileDp.src = newDpDataUrl;
        document.querySelectorAll(".profile-pic").forEach(pic => {
            pic.src = newDpDataUrl;
        });
    }

    if (inputUsername.value.trim() !== "") {
        const updatedUser = inputUsername.value.trim();
        displayUsername.innerText = updatedUser;
        document.querySelector(".post-header .username").innerText = updatedUser;
    }

    if (inputNickname.value.trim() !== "") {
        displayNickname.innerText = inputNickname.value.trim();
    }

    displayBio.innerText = inputBio.value.trim();
    editProfileModal.style.display = "none";
});

// Settings (3 लाइन्स ☰) बटन
const openSettingsBtn = document.getElementById("open-settings");
openSettingsBtn.addEventListener("click", () => {
    alert("Settings Menu: यहाँ आप Account Privacy, Saved Posts और Help जोड़ सकते हैं!");
});
// उदाहरण डेटा (आप इसे अपने मौजूदा पोस्ट डेटा से बदल सकते हैं)
let allPosts = [
    { id: 1, image: "https://placeholder.com", isSaved: false },
    { id: 2, image: "https://placeholder.com/ff7f7f", isSaved: true },
    { id: 3, image: "https://placeholder.com/7fbfff", isSaved: false }
];

// 1. ग्रिड रेंडर (दिखाने) करने का फंक्शन
function renderGrids() {
    const postsContainer = document.getElementById('posts-grid-container');
    const savedContainer = document.getElementById('saved-grid-container');

    postsContainer.innerHTML = '';
    savedContainer.innerHTML = '';

    // सभी पोस्ट्स को Posts Grid में डालें
    allPosts.forEach(post => {
        const postHTML = `
            <div class="grid-item" onclick="openPostDetail(${post.id})">
                <img src="${post.image}" alt="Post">
            </div>
        `;
        postsContainer.innerHTML += postHTML;

        // अगर पोस्ट Saved है, तो उसे Saved Grid में भी डालें
        if (post.isSaved) {
            savedContainer.innerHTML += postHTML;
        }
    });

    // अगर Saved में कोई पोस्ट न हो तो मैसेज दिखाएं
    if (savedContainer.innerHTML === '') {
        savedContainer.innerHTML = '<p style="grid-column: span 3; text-align: center; color: #8e8e8e; padding: 30px;">No saved posts yet.</p>';
    }
}

// 2. टैब बदलने (Posts <-> Saved) का फंक्शन
function switchTab(tabName) {
    const postsGrid = document.getElementById('posts-grid-container');
    const savedGrid = document.getElementById('saved-grid-container');
    const tabPosts = document.getElementById('tab-posts');
    const tabSaved = document.getElementById('tab-saved');

    if (tabName === 'posts') {
        postsGrid.style.display = 'grid';
        savedGrid.style.display = 'none';
        tabPosts.classList.add('active');
        tabSaved.classList.remove('active');
    } else {
        postsGrid.style.display = 'none';
        savedGrid.style.display = 'grid';
        tabSaved.classList.add('active');
        tabPosts.classList.remove('active');
    }
}

// 3. अपने मौजूदा Bookmark बटन के क्लिक पर इस फंक्शन को कॉल करें
function toggleSavePost(postId) {
    const post = allPosts.find(p => p.id === postId);
    if (post) {
        post.isSaved = !post.isSaved; // true को false और false को true करें
        renderGrids(); // ग्रिड को तुरंत अपडेट करें
    }
}

// 4. ग्रिड की फोटो पर क्लिक करने पर (इसे हम अगले स्टेप में पूरा करेंगे)
function openPostDetail(postId) {
    alert("Post ID " + postId + " पर क्लिक किया गया!");
}

// पेज लोड होने पर ग्रिड दिखाएं
renderGrids();
let selectedImageBase64 = ""; // चुनी हुई फोटो को स्टोर करने के लिए

// 1. Modal खोलने का फंक्शन
function openCreateModal() {
    document.getElementById('create-post-modal').style.display = 'flex';
}

// 2. Modal बंद करने और फॉर्म रीसेट करने का फंक्शन
function closeCreateModal() {
    document.getElementById('create-post-modal').style.display = 'none';
    document.getElementById('post-image-input').value = '';
    document.getElementById('post-caption-input').value = '';
    document.getElementById('new-post-preview').style.display = 'none';
    document.getElementById('upload-placeholder').style.display = 'block';
    selectedImageBase64 = "";
}

// 3. डिवाइस से फोटो चुनने पर उसका प्रीव्यू दिखाना
function previewNewPostImage(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            selectedImageBase64 = e.target.result; // फोटो का डेटा सेव करें
            const previewImg = document.getElementById('new-post-preview');
            previewImg.src = selectedImageBase64;
            previewImg.style.display = 'block';
            document.getElementById('upload-placeholder').style.display = 'none';
        };
        reader.readAsDataURL(file);
    }
}

// 4. नई पोस्ट को पब्लिश करना
function publishPost() {
    if (!selectedImageBase64) {
        alert("कृपया पहले कोई फोटो चुनें!");
        return;
    }

    const captionText = document.getElementById('post-caption-input').value;

    // नई पोस्ट का ऑब्जेक्ट बनाएं
    const newPost = {
        id: Date.now(), // यूनिक ID
        image: selectedImageBase64,
        caption: captionText,
        likes: 0,
        isSaved: false
    };

    // नई पोस्ट को सबसे आगे (Top पर) जोड़ें
    allPosts.unshift(newPost);

    // ग्रिड को दोबारा रेंडर करें (स्टेप 1 का फंक्शन)
    renderGrids();

    // (वैकल्पिक) अगर आपके HTML में पोस्ट काउंट की कोई ID है (जैसे id="post-count"), तो उसे अपडेट करें:
    const postCountEl = document.getElementById('post-count');
    if (postCountEl) {
        postCountEl.innerText = allPosts.length;
    }

    // Modal बंद करें
    closeCreateModal();
}
// उदाहरण हाइलाइट्स डेटा
let userHighlights = [
    { id: 101, title: "Travel ✈️", image: "https://placeholder.com" },
    { id: 102, title: "Coding 💻", image: "https://placeholder.com" }
];

let storyTimer = null; // ऑटो-क्लोज टाइमर स्टोर करने के लिए

// 1. हाइलाइट्स को स्क्रीन पर दिखाने का फंक्शन
function renderHighlights() {
    const container = document.getElementById('highlights-container');
    
    // पहले से मौजूद डायनामिक हाइलाइट्स हटाएं (ताकि '+ New' बटन बचा रहे)
    const existingItems = container.querySelectorAll('.dynamic-highlight');
    existingItems.forEach(item => item.remove());

    // हर हाइलाइट के लिए गोल आइकन बनाएं
    userHighlights.forEach(item => {
        const div = document.createElement('div');
        div.className = 'highlight-item dynamic-highlight';
        div.onclick = () => openStoryViewer(item);
        div.innerHTML = `
            <div class="highlight-circle">
                <img src="${item.image}" alt="${item.title}">
            </div>
            <p class="highlight-title">${item.title}</p>
        `;
        container.appendChild(div);
    });
}

// 2. '+ New' बटन पर क्लिक करने पर फाइल चुनने का बॉक्स खोलें
function addNewHighlight() {
    document.getElementById('highlight-image-input').click();
}

// 3. फोटो चुनने के बाद नाम पूछें और हाइलाइट जोड़ें
function saveNewHighlight(event) {
    const file = event.target.files[0];
    if (!file) return;

    const title = prompt("इस Highlight का नाम लिखें (जैसे: Memories, Food):", "Highlight");
    if (title === null) return; // अगर यूज़र Cancel दबा दे

    const reader = new FileReader();
    reader.onload = function(e) {
        const newHighlight = {
            id: Date.now(),
            title: title.trim() || "Highlight",
            image: e.target.result
        };
        userHighlights.push(newHighlight);
        renderHighlights();
    };
    reader.readAsDataURL(file);
    event.target.value = ''; // इनपुट रीसेट करें
}

// 4. स्टोरी व्यूअर खोलने और 3 सेकंड का टाइमर चलाने का फंक्शन
function openStoryViewer(highlight) {
    const viewer = document.getElementById('story-viewer');
    const img = document.getElementById('story-viewer-img');
    const title = document.getElementById('story-viewer-title');
    const progress = document.getElementById('story-progress');

    img.src = highlight.image;
    title.innerText = highlight.title;
    viewer.style.display = 'flex';

    // प्रोग्रेस बार को रीसेट करके 3 सेकंड में 100% तक चलाएं
    progress.style.transition = 'none';
    progress.style.width = '0%';
    
    setTimeout(() => {
        progress.style.transition = 'width 3s linear';
        progress.style.width = '100%';
    }, 50);

    // 3 सेकंड बाद स्टोरी अपने आप बंद हो जाए
    clearTimeout(storyTimer);
    storyTimer = setTimeout(() => {
        closeStoryViewer();
    }, 3000);
}

// 5. स्टोरी व्यूअर बंद करने का फंक्शन
function closeStoryViewer() {
    clearTimeout(storyTimer);
    document.getElementById('story-viewer').style.display = 'none';
}