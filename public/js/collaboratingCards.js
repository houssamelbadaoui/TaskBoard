const collaboratingCardsContainer = document.getElementById(
  "collaboratingCardsContainer",
); // select collaborating crads container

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

loadCollaboratingCards();
