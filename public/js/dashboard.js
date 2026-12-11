const projectsContainer = document.getElementById("projectsContainer"); // select the projects container

const createProjectForm = document.getElementById("createProjectForm");
const projectMessage = document.getElementById("projectMessage");

// selector for confirmation modal
const deleteProjectModalElement = document.getElementById("deleteProjectModal");
const deleteProjectModal = new bootstrap.Modal(deleteProjectModalElement);
const confirmDeleteProjectBtn = document.getElementById(
  "confirmDeleteProjectBtn",
);

// variable where we save project id
let projectIdToDelete = null;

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

      // card header: title and delete icon
      const cardHeader = document.createElement("div");
      cardHeader.className =
        "d-flex justify-content-between align-items-center mb-3";
      // card title
      const title = document.createElement("h3");
      title.className = "card-title h5 mb-0";
      title.textContent = project.name;

      // delete icon
      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-sm btn-outline-danger";
      deleteBtn.setAttribute("aria-label", `Delete ${project.name}`);
      deleteBtn.title = "Delete project";

      const trashIcon = document.createElement("i");
      trashIcon.className = "bi bi-trash";

      deleteBtn.appendChild(trashIcon);

      // we add event listener to that buton to delete the ptoject
      deleteBtn.addEventListener("click", () => {
        projectIdToDelete = project.id; // save project id
        deleteProjectModal.show(); // show the confirmation modal
      });

      cardHeader.append(title, deleteBtn);

      // card description
      const description = document.createElement("p");
      description.className = "card-text text-secondary";
      description.textContent = project.description || "";

      // link to open project page
      const link = document.createElement("a");
      link.className = "btn btn-outline-primary btn-sm";
      link.href = `/projects/${project.id}`;
      link.textContent = "Open project";

      cardBody.append(cardHeader, description, link);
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

// listen for the confirmation btn to delete a project
confirmDeleteProjectBtn.addEventListener("click", async () => {
  if (projectIdToDelete === null) return;

  try {
    await deleteProject(projectIdToDelete); // we call function to delete project

    deleteProjectModal.hide();
    projectIdToDelete = null;
  } catch (error) {
    console.error("Error deleting project:", error);
  }
});

// delete function
async function deleteProject(projectId) {
  const response = await fetch(`/api/projects/${projectId}`, {
    method: "DELETE",
    credentials: "same-origin",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to delete project.");
  }

  await loadProjects();
}
loadProjects();
