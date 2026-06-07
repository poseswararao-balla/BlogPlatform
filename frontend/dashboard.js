let currentUser = null;
let userPosts = [];
let editModalObj = null;

// Initial Load & Auth Check
document.addEventListener("DOMContentLoaded", () => {
    const userJson = localStorage.getItem("user");
    if (!userJson) {
        alert("Please log in to access your dashboard.");
        window.location.href = "login.html";
        return;
    }
    currentUser = JSON.parse(userJson);
    setupProfile();
    loadPosts();
});

// Configure Sidebar Profile Details
function setupProfile() {
    document.getElementById("profileName").innerText = currentUser.name;
    document.getElementById("profileEmail").innerText = currentUser.email;
    
    // Get initials for profile picture
    const names = currentUser.name.split(" ");
    const initials = names.map(n => n[0]).slice(0, 2).join("").toUpperCase();
    document.getElementById("userInitials").innerText = initials;
}

function logout() {
    localStorage.removeItem("user");
    window.location.href = "index.html";
}

// Fetch all posts, filter user's posts, calculate stats, and render cards
async function loadPosts() {
    try {
        const response = await fetch("http://localhost:5000/posts");
        const allPosts = await response.json();
        
        // Filter posts owned by the current logged-in user
        userPosts = allPosts.filter(post => post.userId === currentUser.email);
        
        // Sort descending by ID (newest first)
        userPosts.sort((a, b) => b.id - a.id);

        // Update stats
        document.getElementById("statPostsCount").innerText = userPosts.length;
        
        const totalLikes = userPosts.reduce((sum, post) => sum + (post.likes || 0), 0);
        document.getElementById("statLikesCount").innerText = totalLikes;

        renderUserPosts();
    } catch (error) {
        console.error("Error loading user posts:", error);
    }
}

// Render user posts in the dashboard
function renderUserPosts() {
    const list = document.getElementById("myPostList");
    list.innerHTML = "";

    if (userPosts.length === 0) {
        list.innerHTML = `
            <div class="col-12 text-center py-5">
                <p class="text-secondary fs-5">You haven't published any articles yet. Draft your first post using the form on the left!</p>
            </div>
        `;
        return;
    }

    userPosts.forEach(post => {
        const category = post.category || "General";
        const excerpt = post.content.length > 120 ? post.content.substring(0, 120) + "..." : post.content;

        list.innerHTML += `
            <div class="col-12">
                <div class="card p-4">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <span class="badge-category">${category}</span>
                        <div class="d-flex align-items-center gap-1 text-secondary small">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                            <span>${post.likes || 0} Likes</span>
                            <span class="mx-1">•</span>
                            <span>${post.date}</span>
                        </div>
                    </div>

                    <h4 class="fw-bold text-white mb-2">
                        <a href="post.html?id=${post.id}" style="text-decoration: none; color: var(--text-primary);">
                            ${post.title}
                        </a>
                    </h4>
                    
                    <p class="text-secondary mb-4">${excerpt}</p>
                    
                    <div class="d-flex gap-2 justify-content-end pt-3 border-top border-secondary-subtle" style="border-color: var(--border-color) !important;">
                        <button class="btn btn-warning btn-sm" onclick="editPost(${post.id})">
                            Edit
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="deletePost(${post.id})">
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
}

// Add/Publish Post
async function addPost() {
    const title = document.getElementById("title").value.trim();
    const category = document.getElementById("category").value;
    const content = document.getElementById("content").value.trim();

    if (!title || !content) {
        alert("Title and content cannot be empty.");
        return;
    }

    const post = {
        id: Date.now(),
        title: title,
        category: category,
        content: content,
        author: currentUser.name,
        userId: currentUser.email,
        date: new Date().toLocaleDateString(),
        likes: 0
    };

    try {
        const response = await fetch("http://localhost:5000/posts", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(post)
        });

        if (response.ok) {
            alert("Post Published!");
            document.getElementById("title").value = "";
            document.getElementById("content").value = "";
            loadPosts();
        } else {
            alert("Failed to publish post.");
        }
    } catch (error) {
        console.error("Error publishing post:", error);
    }
}

// Edit Post - Populate Modal
function editPost(id) {
    const post = userPosts.find(p => p.id === id);
    if (!post) return;

    document.getElementById("editPostId").value = post.id;
    document.getElementById("editTitle").value = post.title;
    document.getElementById("editCategory").value = post.category || "Tech";
    document.getElementById("editContent").value = post.content;

    // Show bootstrap modal
    const modalElement = document.getElementById("editPostModal");
    editModalObj = new bootstrap.Modal(modalElement);
    editModalObj.show();
}

// Submit Edited Post
async function submitEditPost() {
    const id = document.getElementById("editPostId").value;
    const title = document.getElementById("editTitle").value.trim();
    const category = document.getElementById("editCategory").value;
    const content = document.getElementById("editContent").value.trim();

    if (!title || !content) {
        alert("Title and content cannot be empty.");
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/posts/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: title,
                category: category,
                content: content
            })
        });

        if (response.ok) {
            alert("Post Updated!");
            
            // Hide modal programmatically
            if (editModalObj) {
                editModalObj.hide();
            } else {
                // Fallback close
                const modalEl = document.getElementById("editPostModal");
                const instance = bootstrap.Modal.getInstance(modalEl);
                if (instance) instance.hide();
            }
            
            loadPosts();
        } else {
            alert("Failed to update post.");
        }
    } catch (error) {
        console.error("Error updating post:", error);
    }
}

// Delete Post
async function deletePost(id) {
    if (!confirm("Are you sure you want to delete this publication? This action cannot be undone.")) {
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/posts/${id}`, {
            method: "DELETE"
        });

        if (response.ok) {
            alert("Post Deleted Successfully");
            loadPosts();
        } else {
            alert("Failed to delete post.");
        }
    } catch (error) {
        console.error("Error deleting post:", error);
    }
}