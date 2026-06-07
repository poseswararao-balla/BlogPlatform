async function login() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
        alert("Please enter both email and password.");
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (data.success) {
            // Save user details to localStorage
            localStorage.setItem("user", JSON.stringify(data.user));
            alert("Welcome back, " + data.user.name + "!");
            window.location.href = "dashboard.html";
        } else {
            alert("Invalid Credentials. Please try again.");
        }
    } catch (error) {
        console.error("Error logging in:", error);
        alert("Server error. Please try again later.");
    }
}