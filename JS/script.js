alert("script.js loaded");
document.addEventListener("DOMContentLoaded", function () {

    console.log("Appointment script loaded");


    const form = document.getElementById("appointmentForm");


    if (!form) {
        console.log("Appointment form not found");
        return;
    }


    form.addEventListener("submit", function (e) {

        e.preventDefault();
        alert("Button clicked");


        const nameField = document.getElementById("name");
        const mobileField = document.getElementById("mobile");
        const serviceField = document.getElementById("service");
        const messageField = document.getElementById("message");


        if (!nameField || !mobileField || !serviceField || !messageField) {

            alert("Form fields are missing. Check HTML IDs.");
            return;

        }


        let name = nameField.value;
        let mobile = mobileField.value;
        let service = serviceField.value;
        let message = messageField.value;



        let whatsappMessage =
`Hello Dr. Hemal Shah,

I want to book an appointment.

Name: ${name}

Mobile: ${mobile}

Service: ${service}

Message: ${message}`;



        let whatsappURL =
        "https://wa.me/919869066447?text=" 
        + encodeURIComponent(whatsappMessage);



        window.open(
            whatsappURL,
            "_blank"
        );


    });


});