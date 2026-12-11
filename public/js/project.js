const objetivesContainer = document.getElementById("objectivesContainer"); // select the objetives container
const addObjetiveBtn = document.getElementById("addObjectiveBtn"); // add button

const taskForm = document.getElementById("taskForm"); // Select the task form
const ideaForm = document.getElementById("ideaForm"); // form to add an idea

const projectName = document.getElementById("projectName"); // to display project name

// select cards containers
const ideasCards = document.getElementById("ideasCards");
const todoCards = document.getElementById("todoCards");
const doingCards = document.getElementById("doingCards");
const doneCards = document.getElementById("doneCards");

// selectors for the cards details modal and container
const cardDetailsModalElement = document.getElementById("cardDetailsModal");
const cardDetailsModal = new bootstrap.Modal(cardDetailsModalElement); // so we can open the boostrap modal from js
const detailCardTitle = document.getElementById("detailCardTitle");
const detailCardDescription = document.getElementById("detailCardDescription");
const detailCardObjectives = document.getElementById("detailCardObjectives");

// objectives section container so we can hide all section when there is no objectives
const detailObjectivesSection = document.getElementById(
  "detailObjectivesSection",
);

// collaborator section selectors
const detailCardCollaborators = document.getElementById(
  "detailCardCollaborators",
); // collaborators container
const collaboratorCount = document.getElementById("collaboratorCount"); // stats: how many collaborator
const addCollaboratorForm = document.getElementById("addCollaboratorForm"); // form
const collaboratorEmail = document.getElementById("collaboratorEmail"); // email input
const collaboratorMessage = document.getElementById("collaboratorMessage"); // status message
const collaboratorBtn = document.getElementById("collaboratorBtn");

// add event listener to the task form
taskForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  // get data from the inputs
  const title = document.getElementById("taskTitle").value.trim();
  const description = document.getElementById("taskDescription").value.trim();

  // get all objetives from the inputs in the objetive container
  const objetiveInputs = document.querySelectorAll(
    '#objectivesContainer input[name="objectives"]',
  );

  // we take the objetiveInputs and turn them into js array and filter empty inputs
  const objectives = Array.from(objetiveInputs)
    .map((input) => input.value.trim())
    .filter((value) => value !== "");

  // data we send the api
  const taskData = {
    title,
    description,
    objectives,
    column: "To do",
  };

  // we need the project ID to send to the api
  const projectId = Number(window.location.pathname.split("/").pop());

  // we send this task data to the api endpoint
  try {
    const response = await fetch(`/projects/${projectId}/cards`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(taskData),
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Could not create task.");
    }

    taskForm.reset(); // reset the form

    // hide the modal
    const taskModalElement = document.getElementById("taskModal");
    const taskModal = bootstrap.Modal.getOrCreateInstance(taskModalElement);

    // hide
    taskModal.hide();
    loadCards(); // we load cards from db
    objetivesContainer.innerHTML = "";
  } catch (error) {
    console.error("Error creating task: ", error);
  }
});

// event listener in the idea form so we can add a card in the ideas container
ideaForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  // retrive the data of the idea
  const title = document.getElementById("ideaTitle").value.trim();
  const description = document.getElementById("ideaDescription").value.trim();

  // project id
  const projectId = Number(window.location.pathname.split("/").pop());

  // structure the data
  const ideaData = {
    title,
    description,
    column: "Ideas",
  };

  // send data to the api endpoint
  try {
    const response = await fetch(`/projects/${projectId}/cards`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(ideaData),
    });

    const resutl = await response.json();

    if (!response.ok) {
      throw new Error(resutl.message || "Could not create idea.");
    }

    ideaForm.reset(); // reset the form

    // hide the modal after adding an idea
    const ideaModalElement = document.getElementById("ideaModal"); // select idea modal
    const ideaModal = bootstrap.Modal.getOrCreateInstance(ideaModalElement);

    ideaModal.hide();

    loadCards(); // load cards
  } catch (error) {
    console.error("Error creating idea:", error);
  }
});

// a helper function to add a new objetive input
function addObjetive() {
  const input = document.createElement("input"); // we create an input element

  input.type = "text";
  input.className = "form-control mb-2";
  input.name = "objectives";
  input.placeholder = "Describe an objetive...";

  objetivesContainer.append(input); // append the input inside the container
}

// Listen to the click of add objetive button
addObjetiveBtn.addEventListener("click", addObjetive);

// helper function to send request to project api and get project details
async function loadProject() {
  const projectId = window.location.pathname.split("/").pop(); // project id from the url

  try {
    const response = await fetch(`/projects/${projectId}/details`);

    if (!response.ok) {
      throw new Error("Could not load project.");
    }

    const project = await response.json();

    projectName.textContent = project.name;
  } catch (error) {
    console.error(error);
    projectName.textContent = "Project not found";
  }
}

// helper function that take card details and build a card
function createCardElement(card) {
  const cardElement = document.createElement("div"); // container

  cardElement.style.cursor = "pointer";
  cardElement.addEventListener("click", () => {
    openCardDetails(card.id);
  });

  cardElement.className = "card mb-3"; // bootstrap card componenet

  // we make a card draggable
  cardElement.draggable = card.column.name !== "Ideas"; // if column name is Ideas then draggable = false
  cardElement.dataset.cardId = card.id;

  // add event listener to card element, when drag start we add a class and set dataTranfer
  cardElement.addEventListener("dragstart", (event) => {
    event.dataTransfer.setData("text/plain", String(card.id));
    event.dataTransfer.effectAllowed = "move";

    cardElement.classList.add("dragging");
  });

  // another event listener when dragend we remove class
  cardElement.addEventListener("dragend", () => {
    cardElement.classList.remove("dragging");
  });

  const cardBody = document.createElement("div");
  cardBody.className = "card-body";

  const cardHeader = document.createElement("div"); // a containter for the header ( title and delete icon)
  cardHeader.className =
    "d-flex justify-content-between align-items-center mb-2 ";

  const cardTitle = document.createElement("h5"); // the title
  cardTitle.className = "card-title";
  cardTitle.textContent = card.title;

  // delete btn
  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "btn btn-sm btn-outline-danger";
  deleteBtn.setAttribute("aria-label", "Delete card");
  deleteBtn.innerHTML = '<i class="bi bi-trash"></i>';

  // add event listener when the delete button is clicked we call deletecard function that get cards id
  deleteBtn.addEventListener("click", (event) => {
    event.stopPropagation(); // to stop the click from bublling up to the parent card
    deleteCard(card.id);
  });

  const cardDescr = document.createElement("p");
  cardDescr.className = "card-text text-secondary";
  cardDescr.textContent = card.description || "";

  // add a creation date of a card
  const cardDate = document.createElement("small");
  cardDate.className = "text-secondary d-flex align-items-center gap-1 mt-3";

  // bootsrap date icon
  const calendarIcon = document.createElement("i");
  calendarIcon.className = "bi bi-calendar3";

  const formattedDate = new Date(card.createdAt).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  cardDate.append(calendarIcon, document.createTextNode(formattedDate));

  cardHeader.append(cardTitle, deleteBtn); // append title and button inisde header
  cardBody.append(cardHeader, cardDescr, cardDate); // append the header and description to the body container
  cardElement.append(cardBody);

  return cardElement;
}

// helper function that get cards and display each card or the right column where card belong to
function displayCards(cards) {
  // we empty the containers
  ideasCards.innerHTML = "";
  todoCards.innerHTML = "";
  doingCards.innerHTML = "";
  doneCards.innerHTML = "";

  // loop through cards
  cards.forEach((card) => {
    // create a boostrap card element for each card
    const cardElement = createCardElement(card);

    // we use a switch to display a card inisde the right column depending of the column each card belongs to
    switch (card.column.name) {
      case "Ideas":
        ideasCards.append(cardElement);
        break;
      case "To do":
        todoCards.append(cardElement);
        break;
      case "Doing":
        doingCards.append(cardElement);
        break;
      case "Done":
        doneCards.append(cardElement);
        break;
    }
  });
}

// Fetch cards and display them
async function loadCards() {
  // project ID
  const projectId = Number(window.location.pathname.split("/").pop());
  try {
    // send request to the api endpoint and the project id
    const response = await fetch(`/projects/${projectId}/cards`);
    if (!response.ok) {
      throw new Error("Could not load cards");
    }

    const cards = await response.json();

    // call display cards function
    displayCards(cards);
  } catch (error) {
    console.error("Error loading cards:", error);
  }
}

// helper function that delete a card, it gets card id, send delete request to the backend and delete
async function deleteCard(cardId) {
  // project id
  const projectId = Number(window.location.pathname.split("/").pop());

  try {
    const response = await fetch(`/projects/${projectId}/cards/${cardId}`, {
      method: "DELETE",
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Could not delete card");
    }

    await loadCards();
  } catch (error) {
    console.error("Error deleting card:", error);
  }
}

// we add a list that will have columns where we can drag and drop
const dropZone = [
  { element: todoCards, column: "To do" },
  { element: doingCards, column: "Doing" },
  { element: doneCards, column: "Done" },
];

// loop through the zones and we add event listener dragover and drop
dropZone.forEach((zone) => {
  // dragover
  zone.element.addEventListener("dragover", (event) => {
    event.preventDefault();

    zone.element.classList.add("drop-zone-active"); // add class
  });

  zone.element.addEventListener("dragleave", () => {
    zone.element.classList.remove("drop-zone-active");
  });

  // handle the drop
  zone.element.addEventListener("drop", async (event) => {
    event.preventDefault();

    zone.element.classList.remove("drop-zone-active");
    const cardId = Number(event.dataTransfer.getData("text/plain")); // we get the card id from data transfer

    // call move card function that communicate the change to the api
    await moveCard(cardId, zone.column);
  });
});

// function that receive the card id and zone where card move, and we send it to the backend that will change card column name
async function moveCard(cardId, newColumn) {
  // project id
  const projectId = Number(window.location.pathname.split("/").pop());

  try {
    const response = await fetch(
      `/projects/${projectId}/cards/${cardId}/move`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ column: newColumn }),
      },
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Could not move card.");
    }

    await loadCards();
  } catch (error) {
    console.error("Error moving card:", error);
    await loadCards();
  }
}

/**
 * a function that called when a card is clicked
 * call api endpoint that gets cards details and open a modal and display card details
 */

async function openCardDetails(cardId) {
  const projectId = Number(window.location.pathname.split("/").pop());

  // when a card modal is open, we store the card id in the collaborator form
  addCollaboratorForm.dataset.cardId = cardId;

  try {
    const response = await fetch(`/projects/${projectId}/cards/${cardId}`); // get the cards

    const card = await response.json(); // parse the answer into json

    if (!response.ok) {
      throw new Error(card.message || "Could not load card.");
    }

    // display card title
    detailCardTitle.textContent = card.title;

    // description
    detailCardDescription.textContent =
      card.description || "No description provided.";

    detailCardObjectives.innerHTML = "";

    // Objectives
    if (card.objectives.length === 0) {
      detailObjectivesSection.style.display = "None"; // hide objectives section
    } else {
      detailObjectivesSection.style.display = "block";

      card.objectives.forEach((obj) => {
        const objectiveElement = document.createElement("div");
        objectiveElement.className = "form-check mb-2";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "form-check-input";
        checkbox.checked = obj.isCompleted;

        // event listener to the checkbox
        checkbox.addEventListener("change", () => {
          updateObjectiveStatus(obj.id, cardId, checkbox);
        });

        const label = document.createElement("label");
        label.className = "form-check-label";
        label.textContent = obj.description;

        objectiveElement.append(checkbox, label);

        detailCardObjectives.append(objectiveElement);
      });

      // call get collaborators function
      await loadCollaborators(cardId);
    }
    // open the modal
    cardDetailsModal.show();
  } catch (error) {
    console.error("Error opening card:", error);
  }
}

/**
 * function that update the status of task objectives, checking and unchecking the box will call this function
 */

async function updateObjectiveStatus(objectiveId, cardId, checkbox) {
  const projectId = Number(window.location.pathname.split("/").pop());

  // we store the previous state of the checkbox so in catch we can return it to it previous state
  const previousState = !checkbox.checked;
  const isCompleted = checkbox.checked; // if checkbox is checked thats its true if not: false

  checkbox.disabled = true;

  // call the api endpoint
  try {
    const response = await fetch(
      `/projects/${projectId}/cards/${cardId}/objectives/${objectiveId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isCompleted }),
      },
    );

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Could not update objective.");
    }
  } catch (error) {
    console.error("Error updating objective:", error);
    checkbox.checked = previousState;
  } finally {
    checkbox.disabled = false;
  }
}

/**
 * function that gets cardId and send Get request to the backend, get list of collaborators
 * and list them inside the collaborators container
 */

async function loadCollaborators(cardId) {
  const projectId = Number(window.location.pathname.split("/").pop());

  // show a loading message while getting collaborators
  detailCardCollaborators.textContent = "Loading collaborators...";
  detailCardCollaborators.className = "text-secondary small mb-3";

  try {
    const response = await fetch(
      `/api/projects/${projectId}/cards/${cardId}/collaborators`,
    );

    const collaborators = await response.json();

    if (!response.ok) {
      throw new Error(collaborators.message || "Could not load collaborators.");
    }

    // update count
    collaboratorCount.textContent = collaborators.length;

    // clear the loading message
    detailCardCollaborators.innerHTML = "";

    // in case that there is no collaborators we display a message
    if (collaborators.length === 0) {
      detailCardCollaborators.textContent = "There is no collaborators yet.";
      detailCardCollaborators.className = "text-secondary small mb-3";

      return;
    }

    // else we display each collaborator in a card
    collaborators.forEach((collaborator) => {
      // container
      const container = document.createElement("div");

      container.className =
        "d-flex justify-content-between align-items-center mb-2";

      const userInfo = document.createElement("div");

      const userName = document.createElement("div");
      userName.className = "fw-medium";
      userName.textContent = collaborator.user.name;

      const userEmail = document.createElement("small");
      userEmail.className = "text-secondary";
      userEmail.textContent = collaborator.user.email;

      userInfo.append(userName, userEmail);

      // delete button
      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-sm btn-outline-danger";
      deleteBtn.title = "Remove Collaborator";

      const trashIcon = document.createElement("i");
      trashIcon.className = "bi bi-trash";

      deleteBtn.appendChild(trashIcon);

      // add event listener to the button to delete a collaborator
      deleteBtn.addEventListener("click", () => {
        removeCollaborator(collaborator.user.id, cardId);
      });

      container.append(userInfo, deleteBtn);

      detailCardCollaborators.append(container);
    });
  } catch (error) {
    console.error("Error loading collaborators:", error);

    detailCardCollaborators.textContent = "Could not load collaborators.";

    detailCardCollaborators.className = "text-danger small mb-3";
  }
}

/**
 * thr submit of the add collaborator form send api POST request to save that user as collaborator
 */

addCollaboratorForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const projectId = Number(window.location.pathname.split("/").pop());
  const cardId = Number(addCollaboratorForm.dataset.cardId);
  const email = collaboratorEmail.value.trim();

  collaboratorMessage.textContent = "";
  collaboratorMessage.className = "small mt-2";

  collaboratorBtn.disabled = true; // disble the btn to not send more than one request

  try {
    const response = await fetch(
      `/api/projects/${projectId}/cards/${cardId}/collaborators`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      },
    );

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "could not add collaborator.");
    }

    // display success message
    collaboratorMessage.textContent = result.message;
    collaboratorMessage.classList.add("text-success");

    // clear thr emai input
    collaboratorEmail.value = "";

    // call the function that load collaborator
    await loadCollaborators(cardId);

    // Restore the success message after refreshing
    collaboratorMessage.textContent = result.message;
    collaboratorMessage.className = "small mt-2 text-success";
  } catch (error) {
    collaboratorMessage.textContent = error.message;
    collaboratorMessage.className = "small mt-2 text-danger";
  } finally {
    collaboratorBtn.disabled = false;
  }
});

/**
 * function that gets collaborator id and card id, send api delete request to the backend
 * to remove that collaborator
 */

async function removeCollaborator(collaboratorId, cardId) {
  try {
    const response = await fetch(
      `/api/${cardId}/collaborators/${collaboratorId}`,
      {
        method: "DELETE",
        credentials: "same-origin",
      },
    );

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Unable to remove collaborator.");
    }

    // load card details again
    await openCardDetails(cardId);
  } catch (error) {
    console.error("Error removing collaborator:", error);
  }
}
loadProject();
loadCards();
