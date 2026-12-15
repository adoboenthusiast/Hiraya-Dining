// HIRAYA DINING CHATBOT ASSISTANT

(function () {


    const shell = document.createElement("div");

    shell.innerHTML = `
        <button class="chat-launch" type="button">
            HIRAYA ASSISTANT ✦
        </button>

        <section class="chat-panel hidden" aria-label="HIRAYA Assistant">

            <div class="chat-head">
                <strong>HIRAYA ASSISTANT</strong>

                <button type="button" aria-label="Close assistant">
                    ×
                </button>
            </div>

            <div class="chat-body">

                <p id="chat-message">
                    Mabuhay! Welcome to HIRAYA DINING.
                    How may I assist you?
                </p>

                <div class="chat-choices" id="chat-choices"></div>

            </div>

            <div class="chat-foot">
                HERE TO HELP
            </div>

        </section>
    `;

    document.body.appendChild(shell);




    const panel = shell.querySelector(".chat-panel");
    const launch = shell.querySelector(".chat-launch");
    const closeButton = shell.querySelector(".chat-head button");

    const choices = shell.querySelector("#chat-choices");
    const message = shell.querySelector("#chat-message");




    const topics = [

        {
            title: "Explore Our Menu",
            response: "Browse our food and drinks selection.",
            link: "menu.html"
        },

        {
            title: "Make a Reservation",
            response: "Choose your preferred branch, date, time, and table in the reservation form.",
            link: "reservations.html"
        },

        {
            title: "Branch Information",
            response: "Explore our HIRAYA DINING branches in Vermosa, Cavite and BGC.",
            link: "about.html"
        },

        {
            title: "Food Allergies",
            response: "Please disclose allergies when reserving and inform restaurant staff before dining. Cross-contact may still occur.",
            link: "reservations.html"
        },

        {
            title: "Payment and Reservation Fees",
            response: "The sample reservation fee is ₱150.00 and is non-refundable. Actual payment processing is not enabled.",
            link: "reservations.html"
        },

        {
            title: "Customer Reviews",
            response: "Explore customer reviews or submit your own review.",
            link: "reviews.html"
        },

        {
            title: "Contact Support",
            response: "Use the contact form to send us a message.",
            link: "contact.html"
        }

    ];



    function home() {

        message.textContent = "How may I help you today?";

        choices.innerHTML = "";

        topics.forEach((topic, index) => {

            const button = document.createElement("button");

            button.type = "button";
            button.textContent = topic.title;

            button.addEventListener("click", () => {
                showTopic(index);
            });

            choices.appendChild(button);

        });

    }


   
    function showTopic(index) {

        const topic = topics[index];

        if (!topic) return;

        message.textContent = topic.response;

        choices.innerHTML = "";




        const openButton = document.createElement("button");

        openButton.type = "button";

        openButton.textContent =
            `OPEN ${topic.title.toUpperCase()} PAGE ↗`;

        openButton.addEventListener("click", () => {

            window.location.href = topic.link;

        });


   

        const backButton = document.createElement("button");

        backButton.type = "button";

        backButton.textContent = "← BACK TO MAIN MENU";

        backButton.id = "chat-back";

        backButton.addEventListener("click", home);


        choices.appendChild(openButton);
        choices.appendChild(backButton);

    }

   
    launch.addEventListener("click", () => {

        panel.classList.toggle("hidden");

        if (!panel.classList.contains("hidden")) {

            home();

        }

    });


    closeButton.addEventListener("click", () => {

        panel.classList.add("hidden");

    });


    home();

})();
