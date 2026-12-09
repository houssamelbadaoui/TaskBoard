const logoutBtn = document.getElementById("logoutButton"); // select the logout button

// add event listener to send a post request to the api endpoint to destory the session
logoutBtn.addEventListener("click", async () => {
  try {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Logout failed.");
    }

    // we redirect the user to index.html
    window.location.href = "/";
  } catch (error) {
    console.error("Error logging out:", error);
  }
});
