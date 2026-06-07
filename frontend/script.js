let allPosts = [];
let selectedCategory = "All";

// Initial Setup
document.addEventListener("DOMContentLoaded", () => {
    setupNavbar();
    loadPosts();
});

// Configure Navbar Based on Auth State
function setupNavbar() {
    const authNavLinks = document.getElementById("authNavLinks");
    const userJson = localStorage.getItem("user");

    if (userJson) {
        const user = JSON.parse(userJson);
        authNavLinks.innerHTML = `
            <span class="text-secondary me-3 d-none d-md-inline">Hello, <strong class="text-white">${user.name}</strong></span>
            <a href="dashboard.html" class="nav-link me-3 text-secondary">Dashboard</a>
            <button onclick="logout()" class="btn btn-danger btn-sm">Logout</button>
        `;
    } else {
        authNavLinks.innerHTML = `
            <a href="login.html" class="nav-link me-3 text-secondary">Login</a>
            <a href="register.html" class="btn btn-primary">Register</a>
        `;
    }
}

function logout() {
    localStorage.removeItem("user");
    setupNavbar();
    window.location.reload();
}

// Fetch Posts from Backend
async function loadPosts() {
    try {
        const response = await fetch("http://localhost:5000/posts");
        allPosts = await response.json();
        
        // Sort posts descending by date/ID so newest show first
        allPosts.sort((a, b) => b.id - a.id);
        
        filterPosts();
    } catch (error) {
        console.error("Error loading posts:", error);
        document.getElementById("postList").innerHTML = `
            <div class="col-12 text-center py-5">
                <p class="text-danger">Failed to load posts. Is the backend server running?</p>
            </div>
        `;
    }
}

// Select category filter
function selectCategory(category) {
    selectedCategory = category;
    
    // Update active tab styling
    const filterButtons = document.querySelectorAll("#categoryFilters .filter-btn");
    filterButtons.forEach(btn => {
        if (btn.innerText.includes(category)) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });

    filterPosts();
}

// Filters and Renders posts based on search and category
function filterPosts() {
    const searchQuery = document.getElementById("searchInput").value.toLowerCase().trim();
    
    const filtered = allPosts.filter(post => {
        const matchesCategory = (selectedCategory === "All" || post.category.toLowerCase() === selectedCategory.toLowerCase());
        
        const matchesSearch = !searchQuery || 
            post.title.toLowerCase().includes(searchQuery) ||
            post.content.toLowerCase().includes(searchQuery) ||
            (post.category && post.category.toLowerCase().includes(searchQuery)) ||
            (post.author && post.author.toLowerCase().includes(searchQuery));

        return matchesCategory && matchesSearch;
    });

    renderPosts(filtered);
}

// Render filtered posts in DOM
function renderPosts(posts) {
    const postList = document.getElementById("postList");
    postList.innerHTML = "";

    if (posts.length === 0) {
        postList.innerHTML = `
            <div class="col-12 text-center py-5">
                <p class="text-secondary fs-5">No posts found matching the criteria.</p>
            </div>
        `;
        return;
    }

    // Load liked posts tracking from localStorage
    const likedPosts = JSON.parse(localStorage.getItem("likedPosts") || "[]");

    posts.forEach(post => {
        const isLiked = likedPosts.includes(post.id);
        const excerpt = post.content.length > 150 ? post.content.substring(0, 150) + "..." : post.content;
        
        // Default category badge if empty
        const category = post.category || "General";
        
        postList.innerHTML += `
            <div class="col-md-6">
                <div class="card h-100 p-4 d-flex flex-column justify-content-between">
                    <div>
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <span class="badge-category">${category}</span>
                            <small class="text-muted">${post.date}</small>
                        </div>
                        <h4 class="card-title mb-3 fw-bold">
                            <a href="post.html?id=${post.id}" style="text-decoration: none;">
                                ${post.title}
                            </a>
                        </h4>
                        <p class="text-secondary mb-4">${excerpt}</p>
                    </div>
                    
                    <div class="d-flex justify-content-between align-items-center pt-3 border-top border-secondary-subtle" style="border-color: var(--border-color) !important;">
                        <span class="text-secondary small">By <strong class="text-white">${post.author || "Anonymous"}</strong></span>
                        
                        <div class="likes-container ${isLiked ? 'liked' : ''}" onclick="likePost(${post.id}, event)">
                            <svg viewBox="0 0 24 24">
                                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                            </svg>
                            <span id="likes-count-${post.id}">${post.likes || 0}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
}

// Like Post
async function likePost(id, event) {
    event.stopPropagation(); // Avoid triggering card links
    
    // Check if user is logged in (Real-world check: only logged in users can like)
    if (!localStorage.getItem("user")) {
        alert("Please log in to like posts.");
        window.location.href = "login.html";
        return;
    }

    let likedPosts = JSON.parse(localStorage.getItem("likedPosts") || "[]");
    
    // Double click to unlike or just block multiple likes? Let's implement block/unlock
    if (likedPosts.includes(id)) {
        alert("You have already liked this post!");
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/posts/${id}/like`, {
            method: "POST"
        });

        if (response.ok) {
            const data = await response.json();
            
            // Update UI count
            const countSpan = document.getElementById(`likes-count-${id}`);
            if (countSpan) countSpan.innerText = data.likes;
            
            // Add to localStorage
            likedPosts.push(id);
            localStorage.setItem("likedPosts", JSON.stringify(likedPosts));

            // Add class for active style
            const container = event.currentTarget;
            if (container) container.classList.add("liked");

            // Update local posts cache
            const postObj = allPosts.find(p => p.id === id);
            if (postObj) postObj.likes = data.likes;
        }
    } catch (error) {
        console.error("Error liking post:", error);
    }
}
