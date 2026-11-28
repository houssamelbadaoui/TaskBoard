const loginForm = document.getElementById("loginForm"); // select the form
const message = document.getElementById("message"); // select the display message container

// event listener
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // prevent the default reload when a form is submitted

  const formData = new FormData(loginForm); // submited data

  // send data to the api endpoint
  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(Object.fromEntries(formData)),
    });

    // turn the response into json
    const result = await response.json();

    // validate
    if (!response.ok) {
      message.textContent = result.message || "Login failed";
      return;
    }

    window.location.href = "/dashboard"; // redirect to dashboard
  } catch (error) {
    console.error(error);
    message.textContent = "Something went wrong, Please try again.";
  }
});
