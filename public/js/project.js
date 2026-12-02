const objetivesContainer = document.getElementById("objectivesContainer"); // select the objetives container
const addObjetiveBtn = document.getElementById("addObjectiveBtn"); // add button

const taskForm = document.getElementById("taskForm"); // Select the task form

const projectName = document.getElementById("projectName"); // to display project name

// select cards containers
const ideasCards = document.getElementById("ideasCards");
const todoCards = document.getElementById("todoCards");
const doingCards = document.getElementById("doingCards");
const doneCards = document.getElementById("doneCards");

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

    console.log("Task created: ", result);

    taskForm.reset(); // reset the form
    objetivesContainer.innerHTML = "";
  } catch (error) {
    console.error("Error creating task: ", error);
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

  cardElement.className = "card mb-3"; // bootstrap card componenet

  const cardBody = document.createElement("div");
  cardBody.className = "card-body";

  const cardTitle = document.createElement("h5"); // the title
  cardTitle.className = "card-title";
  cardTitle.textContent = card.title;

  const cardDescr = document.createElement("p");
  cardDescr.className = "card-text text-secondary";
  cardDescr.textContent = cardDescr || "";

  cardBody.append(cardTitle, cardDescr); // append the title and description to the body container
  cardElement.append(cardBody);

  return cardElement;
}

loadProject();
