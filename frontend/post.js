const params = new URLSearchParams(window.location.search);
const postId = parseInt(params.get("id"));

// Initial Load
document.addEventListener("DOMContentLoaded", () => {
    setupNavbar();
    if (!postId) {
        alert("Invalid Post ID");
        window.location.href = "index.html";
        return;
    }
    loadPost();
    setupCommentForm();
    loadComments();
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
    window.location.reload();
}

// Fetch single post and populate HTML
async function loadPost() {
    try {
        const response = await fetch("http://localhost:5000/posts");
        const posts = await response.json();
        const post = posts.find(p => p.id === postId);

        if (post) {
            document.getElementById("postTitle").innerText = post.title;
            document.getElementById("postContent").innerText = post.content;
            document.getElementById("postCategory").innerText = post.category || "General";
            document.getElementById("postDate").innerText = post.date;
            document.getElementById("postAuthor").innerText = post.author || "Anonymous";
            
            const likesCountSpan = document.getElementById("postLikesCount");
            likesCountSpan.innerText = post.likes || 0;

            // Setup liking
            const likedPosts = JSON.parse(localStorage.getItem("likedPosts") || "[]");
            const likeBtn = document.getElementById("detailLikeButton");
            
            if (likedPosts.includes(postId)) {
                likeBtn.classList.add("liked");
            }

            likeBtn.onclick = () => handleLike(likeBtn);
        } else {
            document.getElementById("postContent").innerHTML = `
                <p class="text-danger fs-5">Post not found.</p>
            `;
        }
    } catch (error) {
        console.error("Error loading post:", error);
    }
}

// Handle post liking from details page
async function handleLike(likeBtn) {
    if (!localStorage.getItem("user")) {
        alert("Please log in to like posts.");
        window.location.href = "login.html";
        return;
    }

    let likedPosts = JSON.parse(localStorage.getItem("likedPosts") || "[]");
    if (likedPosts.includes(postId)) {
        alert("You have already liked this post!");
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/posts/${postId}/like`, {
            method: "POST"
        });

        if (response.ok) {
            const data = await response.json();
            document.getElementById("postLikesCount").innerText = data.likes;
            
            likedPosts.push(postId);
            localStorage.setItem("likedPosts", JSON.stringify(likedPosts));
            likeBtn.classList.add("liked");
        }
    } catch (error) {
        console.error("Error liking post:", error);
    }
}

// Show comment input if user is logged in
function setupCommentForm() {
    const container = document.getElementById("commentBoxContainer");
    const userJson = localStorage.getItem("user");

    if (userJson) {
        container.innerHTML = `
            <div class="mb-3">
                <textarea id="commentText" class="form-control" rows="4" placeholder="Write a constructive comment..."></textarea>
            </div>
            <button class="btn btn-primary" onclick="addComment()">
                Post Comment
            </button>
        `;
    } else {
        container.innerHTML = `
            <div class="card p-4 text-center border-secondary-subtle" style="border-color: var(--border-color) !important; background: rgba(255, 255, 255, 0.01);">
                <p class="text-secondary mb-3">Join the conversation. Share your thoughts on this article.</p>
                <a href="login.html" class="btn btn-primary btn-sm mx-auto" style="max-width: 150px;">Log In to Comment</a>
            </div>
        `;
    }
}

// Fetch comments and populate HTML
async function loadComments() {
    try {
        const response = await fetch(`http://localhost:5000/comments/${postId}`);
        const comments = await response.json();
        const commentList = document.getElementById("commentList");
        commentList.innerHTML = "";

        if (comments.length === 0) {
            commentList.innerHTML = `
                <p class="text-secondary text-center py-3">No comments yet. Start the discussion!</p>
            `;
            return;
        }

        // Sort comments descending by date/ID
        comments.sort((a, b) => b.id - a.id);

        comments.forEach(comment => {
            commentList.innerHTML += `
                <div class="comment-card">
                    <div class="comment-header">
                        <span class="comment-author">${comment.author || "Anonymous"}</span>
                        <span class="comment-date">${comment.date || "Just now"}</span>
                    </div>
                    <div class="comment-text">${comment.text}</div>
                </div>
            `;
        });
    } catch (error) {
        console.error("Error loading comments:", error);
    }
}

// Add comment
async function addComment() {
    const commentText = document.getElementById("commentText").value.trim();
    if (!commentText) {
        alert("Please write a comment first.");
        return;
    }

    const user = JSON.parse(localStorage.getItem("user"));

    const comment = {
        id: Date.now(),
        postId: postId,
        author: user ? user.name : "Anonymous",
        text: commentText,
        date: new Date().toLocaleDateString()
    };

    try {
        const response = await fetch("http://localhost:5000/comments", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(comment)
        });

        if (response.ok) {
            document.getElementById("commentText").value = "";
            loadComments();
        } else {
            alert("Failed to submit comment.");
        }
    } catch (error) {
        console.error("Error posting comment:", error);
    }
}