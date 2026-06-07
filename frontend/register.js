async function register() {
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!name || !email || !password) {
        alert("Please fill in all fields.");
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, email, password })
        });

        if (response.ok) {
            alert("Registration Successful! Please log in.");
            window.location.href = "login.html";
        } else {
            const data = await response.json();
            alert(data.message || "Registration failed.");
        }
    } catch (error) {
        console.error("Error registering user:", error);
        alert("Server error. Please try again later.");
    }
}