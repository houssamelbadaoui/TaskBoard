const projectsContainer = document.getElementById("projectsContainer"); // select the projects container
const collaboratingCardsContainer = document.getElementById(
  "collaboratingCardsContainer",
);

const createProjectForm = document.getElementById("createProjectForm");
const projectMessage = document.getElementById("projectMessage");

// helper function to fetch from API
async function fetchData(url) {
  const response = await fetch(url, {
    method: "GET",
    credentials: "same-origin",
  });

  // json
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Something went wrong");
  }

  return result;
}

// helper function to display a message inside a container
function displayMessage(container, message) {
  const p = document.createElement("p");

  p.className = "text-secondary"; // add a class
  p.textContent = message;

  container.replaceChildren(p); // display message inside container
}

// function to Load and display projects
async function loadProjects() {
  try {
    const result = await fetchData("/api/projects");

    const projects = result.projects;

    projectsContainer.replaceChildren(); // empty the container

    if (projects.length === 0) {
      displayMessage(
        projectsContainer,
        "You dont have any projects yet. Create your first project!",
      );
      return;
    }

    projects.forEach((project) => {
      // create a container for the porject
      const column = document.createElement("div");
      column.className = "col-md-6 col-lg-4";

      // bootstrap card
      const card = document.createElement("div");
      card.className = "card h-100";

      const cardBody = document.createElement("div");
      cardBody.className = "card-body";

      // card title
      const title = document.createElement("h3");
      title.className = "card-title h5";
      title.textContent = project.name;

      // card description
      const description = document.createElement("p");
      description.className = "card-text text-secondary";
      description.textContent = project.description || "";

      // link to open project page
      const link = document.createElement("a");
      link.className = "btn btn-outline-primary btn-sm";
      link.href = `/projects/${project.id}`;
      link.textContent = "Open project";

      cardBody.append(title, description, link);
      card.appendChild(cardBody);
      column.appendChild(card);

      projectsContainer.appendChild(column);
    });
  } catch (error) {
    console.Error("Error loading projects: ", error);

    displayMessage(
      projectsContainer,
      "Unable to load your projects. Please try again.",
    );
  }
}

// function to load and display cards the user is collaborating on and working on
async function loadCollaboratingCards() {
  try {
    const result = await fetchData("/api/cards/collaborating"); // call the api to get the cards

    const cards = result.cards; // save cards in cards

    collaboratingCardsContainer.replaceChildren(); // empty the container

    // if cards is empty we display a message
    if (cards.length === 0) {
      displayMessage(
        collaboratingCardsContainer,
        "You aren't collaborating on any cards yet.",
      );

      return;
    }

    // for each card we create a container card using bootstrap and display inisde the container
    cards.forEach((item) => {
      const column = document.createElement("div");
      column.className = "col-md-6 col-lg-4";

      const card = document.createElement("div");
      card.className = "card h-100";

      const cardBody = document.createElement("div");
      cardBody.className = "card-body";

      const title = document.createElement("h3");
      title.className = "card-title h5";
      title.textContent = item.title;

      const description = document.createElement("p");
      description.className = "card-text text-secondary";
      description.textContent = item.description || "No description provided.";

      const project = document.createElement("p");
      project.className = "small mb-1";
      project.textContent = `Project: ${item.projectName}`;

      const status = document.createElement("span");
      status.className = "badge text-bg-primary";
      status.textContent = item.columnName;

      cardBody.append(title, description, project, status);
      card.appendChild(cardBody);
      column.appendChild(card);

      collaboratingCardsContainer.appendChild(column);
    });
  } catch (error) {
    console.error("Error loading collaborating cards:", error);

    displayMessage(
      collaboratingCardsContainer,
      "Unable to load your collaborating cards. Please try again.",
    );
  }
}

// event listener to the form, send api post request to save a new project
createProjectForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  // clear any previous message
  projectMessage.textContent = "";
  projectMessage.className = "";

  // form values
  const formData = new FormData(createProjectForm);

  try {
    // send data to the backend
    const response = await fetch("/api/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "same-origin",
      body: JSON.stringify(Object.fromEntries(formData.entries())),
    });

    const result = await response.json();

    // validate and display a message
    if (!response.ok) {
      projectMessage.textContent =
        result.message || "Unable to create project.";
      projectMessage.className = "text-danger small";
      return;
    }

    // clear the form
    createProjectForm.reset();

    // Close the Bootstrap modal
    const modalElement = document.getElementById("createProjectModal");
    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

    modal.hide();

    // Reload projects so the new project appears
    await loadProjects();
  } catch (error) {
    console.error("Error creating project:", error);

    projectMessage.textContent = "Something went wrong. Please try again.";
    projectMessage.className = "text-danger small";
  }
});

loadProjects();
loadCollaboratingCards();
