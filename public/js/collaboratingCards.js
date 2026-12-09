const collaboratingCardsContainer = document.getElementById(
  "collaboratingCardsContainer",
); // select collaborating crads container

// select card modal selectors

const collaboratingCardModalElement = document.getElementById(
  "collaboratingCardModal",
);

const collaboratingCardModal = new bootstrap.Modal(
  collaboratingCardModalElement,
);

const collaboratingCardTitle = document.getElementById(
  "collaboratingCardTitle",
);

const collaboratingCardDescription = document.getElementById(
  "collaboratingCardDescription",
);

const collaboratingCardProject = document.getElementById(
  "collaboratingCardProject",
);

const collaboratingCardColumn = document.getElementById(
  "collaboratingCardColumn",
);

const collaboratingCardOwner = document.getElementById(
  "collaboratingCardOwner",
);

const collaboratingCardObjectives = document.getElementById(
  "collaboratingCardObjectives",
);

const collaboratingCardCollaborators = document.getElementById(
  "collaboratingCardCollaborators",
);

const collaboratingCardCount = document.getElementById(
  "collaboratingCardCount",
);

/**
 * function that call api and get cards the logged in user is collaborating on
 */

async function loadCollaboratingCards() {
  collaboratingCardsContainer.innerHTML = `
    <p class="text-secondary">Loading collaborating cards...</p>
  `;

  try {
    const response = await fetch("/api/dashboard/collaborating-cards");

    const cards = await response.json();
    if (!response.ok) {
      throw new Error(cards.message || "Could not load collaborating cards.");
    }

    // clear the container
    collaboratingCardsContainer.innerHTML = "";

    // display a message if the user has no collaborating cards
    if (cards.length === 0) {
      collaboratingCardsContainer.innerHTML = `
        <p class="text-secondary">
          You are not collaborating on any cards yet.
        </p>
      `;
      return;
    }

    // display cards
    createCardElement(cards);
  } catch (error) {
    console.error("Error loading collaborating cards:", error);

    collaboratingCardsContainer.innerHTML = `
      <p class="text-danger">
        Could not load collaborating cards. Please try again.
      </p>
    `;
  }
}

// function that gets cards and create cards and display them inisde cards container
function createCardElement(cards) {
  cards.forEach((card) => {
    const column = document.createElement("div");
    column.className = "col-12 col-md-6 col-lg-4";

    const cardElement = document.createElement("div");
    cardElement.className = "card h-100 shadow-sm";

    cardElement.style.cursor = "pointer";

    /**
     * add event listener to each card element created
     * when clicked it will call funtion that get as params project.id and card.id
     * and open card modal
     */
    const projectId = card.column.project.id;
    cardElement.addEventListener("click", () => {
      openCardModal(projectId, card.id);
    });

    const cardBody = document.createElement("div");
    cardBody.className = "card-body";

    // Project name
    const projectName = document.createElement("small");
    projectName.className = "text-secondary";
    projectName.textContent = card.column.project.name;

    // Card title
    const title = document.createElement("h5");
    title.className = "card-title mt-2";
    title.textContent = card.title;

    // Card description
    const description = document.createElement("p");
    description.className = "card-text text-secondary";
    description.textContent = card.description || "No description provided.";

    // Column name
    const columnName = document.createElement("span");
    columnName.className = "badge text-bg-light";
    columnName.textContent = card.column.name;

    // Card owner
    const owner = document.createElement("small");
    owner.className = "d-block text-secondary mt-3";
    owner.textContent = `Owned by ${card.owner.name}`;

    cardBody.append(projectName, title, description, columnName, owner);

    cardElement.append(cardBody);
    column.append(cardElement);

    collaboratingCardsContainer.append(column);
  });
}

// async funtion that calls api endpoint and get card details and display them inside modal
async function openCardModal(projectID, cardId) {
  try {
    const response = await fetch(`/projects/${projectID}/cards/${cardId}`);

    const card = await response.json();

    if (!response.ok) {
      throw new Error(card.message || "Could not load card.");
    }

    // now we fill the containers with cards details
    collaboratingCardTitle.textContent = card.title; // title

    collaboratingCardDescription.textContent =
      card.description || "No description provided."; // if description exist we display it if not we let the user know that the description was not provided

    collaboratingCardProject.textContent = card.column.project.name; // project

    collaboratingCardColumn.textContent = card.column.name; // card's column

    collaboratingCardOwner.textContent = `${card.owner.name} (${card.owner.email})`; // cards owner

    renderCollaboratingObjectives(card.objectives, cardId, projectID); // render objectives

    renderCollaboratingUsers(card.collaborators); // collaborators

    // open modal
    collaboratingCardModal.show();
  } catch (error) {
    console.error("Error opening card:", error);
  }
}

// function that take objectives and display them inisde card modal
function renderCollaboratingObjectives(objectives, cardId, projectId) {
  collaboratingCardObjectives.innerHTML = "";

  if (objectives.length === 0) {
    collaboratingCardObjectives.textContent = "No objectives for this card.";
    return;
  }

  objectives.forEach((objective) => {
    const objectiveElement = document.createElement("div");
    objectiveElement.className = "form-check mb-2";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "form-check-input";
    checkbox.checked = objective.isCompleted;

    // we add event listener to each checkbox
    checkbox.addEventListener("change", () => {
      updateObjective(objective.id, cardId, projectId, checkbox);
    });

    const label = document.createElement("label");
    label.className = "form-check-label";
    label.textContent = objective.description;

    objectiveElement.append(checkbox, label);

    if (objective.completedBy) {
      const completedBy = document.createElement("small");
      completedBy.className = "d-block text-secondary ms-4";

      completedBy.textContent = `Completed by ${objective.completedBy.name}`;

      objectiveElement.append(completedBy);
    }

    collaboratingCardObjectives.append(objectiveElement);
  });
}

// function that users and display them inisde collaborators container inisde the card modal
function renderCollaboratingUsers(collaborators) {
  collaboratingCardCollaborators.innerHTML = "";

  collaboratingCardCount.textContent = collaborators.length;

  if (collaborators.length === 0) {
    collaboratingCardCollaborators.textContent = "No collaborators.";
    return;
  }

  collaborators.forEach((collaborator) => {
    const collaboratorElement = document.createElement("div");
    collaboratorElement.className = "mb-2";

    const name = document.createElement("div");
    name.className = "fw-semibold";
    name.textContent = collaborator.name;

    const email = document.createElement("small");
    email.className = "text-secondary";
    email.textContent = collaborator.email;

    collaboratorElement.append(name, email);

    collaboratingCardCollaborators.append(collaboratorElement);
  });
}

/**
 * function that get objective id and card id and checkbox and call api endpoint to update that check box in the db when checked
 */

async function updateObjective(objectiveId, cardId, projectId, checkbox) {
  // we save the previous state of the checkbox, if some error we restore the original state
  const previousState = !checkbox.checked;
  const isCompleted = checkbox.checked;

  checkbox.disabled = true; // disable the checkbox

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

    // Restore the checkbox if the request failed
    checkbox.checked = previousState;
  } finally {
    checkbox.disabled = false;
  }
}

loadCollaboratingCards();
