// ================= DOM CONTENT LOADED =================

document.addEventListener("DOMContentLoaded", () => {

    // Contact Number
    const contactLink = document.getElementById("contactLink");

    if (contactLink) {

        contactLink.innerText = CONTACT_NUMBER;

        contactLink.href =
            "tel:" + CONTACT_NUMBER.replace(/\s/g, "");

    }

    // Admin Dashboard
    if (document.getElementById("tableBody")) {

        loadAppointments();

    }

});


// ================= BOOK APPOINTMENT =================

function submitAppointment(e) {

    e.preventDefault();


    const name =
    document.getElementById("name").value;


    const mobile =
    document.getElementById("mobile").value;


    const service =
    document.getElementById("service").value;


    const message =
    document.getElementById("message").value;



    const whatsappMessage =
`Hello Dr. Hemal Shah,

I want to book an appointment.

Name: ${name}

Mobile: ${mobile}

Service: ${service}

Message: ${message}`;



    const whatsappURL =
    "https://wa.me/919869066447?text="
    + encodeURIComponent(whatsappMessage);



    window.location.href = whatsappURL;

}

// ================= LOAD APPOINTMENTS =================

async function loadAppointments() {

    const tableBody = document.getElementById("tableBody");

    if (!tableBody) return;

    try {

        const response = await fetch("/appointments?t=" + Date.now(), {
            credentials: "include"
        });

        // Session expired
        if (response.redirected) {
            window.location.href = "/login.html";
            return;
        }

        const data = await response.json();

        // ---------------- Dashboard Cards ----------------

        const totalAppointments =
            document.getElementById("totalAppointments");

        if (totalAppointments) {
            totalAppointments.innerText = data.length;
        }

        const todayAppointments =
            document.getElementById("todayAppointments");

        if (todayAppointments) {

const today = new Date()
    .toLocaleDateString("en-CA");

        const todayCount = data.filter(item => {

    const appointmentDate =
        new Date(item.date).toLocaleDateString("en-CA");

    return appointmentDate === today;

}).length;

            todayAppointments.innerText = todayCount;

        }

        const loggedUser =
            document.getElementById("loggedUser");

        if (loggedUser) {

            loggedUser.innerText =
                localStorage.getItem("username") ||
                localStorage.getItem("role");

        }

        // ---------------- Table ----------------

        tableBody.innerHTML = "";

        if (data.length === 0) {

            tableBody.innerHTML = `

                <tr>

                    <td colspan="9" class="text-center">

                        No appointments found

                    </td>

                </tr>

            `;

            return;

        }

        const role =
            localStorage.getItem("role");

        data.forEach(item => {

            let badge = "";

            switch (item.status) {

                case "Approved":

                    badge =
                        '<span class="badge bg-success">Approved</span>';

                    break;

                case "Cancelled":

                    badge =
                        '<span class="badge bg-danger">Cancelled</span>';

                    break;

                default:

                    badge =
                        '<span class="badge bg-warning text-dark">Pending</span>';

            }

            let actions =
                `<span class="text-secondary">View Only</span>`;

            if (role === "admin" || role === "doctor") {

                actions = `

                    <button
                        class="btn btn-warning btn-sm me-2"
                        onclick="editAppointment('${item.appointment_id}')">
                        Edit
                    </button>

                    <button
                        class="btn btn-danger btn-sm"
                        onclick="deleteAppointment('${item.appointment_id}')">
                        Delete
                    </button>

                `;

            }

            tableBody.innerHTML += `

                <tr>

                    <td>${item.appointment_id}</td>

                    <td>${item.name}</td>

                    <td>${item.phone}</td>

                    <td>${item.email || "-"}</td>

                    <td>${formatDate(item.date)}</td>

                    <td>${formatTime(item.time)}</td>

                    <td>${item.message || "-"}</td>

                    <td>${badge}</td>

                    <td>${actions}</td>

                </tr>

            `;

        });

    }

    catch (error) {

        console.error(error);

        tableBody.innerHTML = `

            <tr>

                <td colspan="9" class="text-danger text-center">

                    Unable to load appointments

                </td>

            </tr>

        `;

    }

}

// ================= FORMAT DATE =================

function formatDate(date) {

    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN");

}

// ================= FORMAT TIME =================

function formatTime(time) {

    if (!time) return "-";

    const parts = String(time).split(":");

    let hour = parseInt(parts[0]);

    const minute = parts[1];

    const ampm = hour >= 12 ? "PM" : "AM";

    hour = hour % 12;

    if (hour === 0) hour = 12;

    return `${String(hour).padStart(2,"0")}:${minute} ${ampm}`;

}

// ================= EDIT APPOINTMENT =================

async function editAppointment(id) {

    try {

        const response = await fetch(
            "/appointments?t=" + Date.now(),
            {
                credentials:"include"
            }
        );


        const appointments = await response.json();


        const appointment = appointments.find(
            item => item.appointment_id == id
        );


        if(!appointment){

            alert("Appointment not found");

            return;

        }



        document.getElementById("editId").value =
            appointment.appointment_id;


        document.getElementById("editName").value =
            appointment.name;


        document.getElementById("editPhone").value =
            appointment.phone;


        document.getElementById("editEmail").value =
            appointment.email || "";


        document.getElementById("editDate").value =
            String(appointment.date).substring(0,10);


        document.getElementById("editTime").value =
            String(appointment.time).substring(0,5);


        document.getElementById("editMessage").value =
            appointment.message || "";


        document.getElementById("editStatus").value =
            appointment.status || "Pending";



        const modal =
        new bootstrap.Modal(
            document.getElementById("editModal")
        );


        modal.show();


    }

    catch(error){

        console.log(error);

        alert("Unable to open edit form");

    }

}

async function saveAppointment(){


const id =
document.getElementById("editId").value;


const data={

name:
document.getElementById("editName").value,

phone:
document.getElementById("editPhone").value,

email:
document.getElementById("editEmail").value,

date:
document.getElementById("editDate").value,

time:
document.getElementById("editTime").value,

message:
document.getElementById("editMessage").value,

status:
document.getElementById("editStatus").value

};



const response = await fetch(
`/appointments/${id}`,
{

method:"PUT",

credentials:"include",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify(data)

});


const result =
await response.json();



if(result.success){

alert("Appointment updated successfully");


location.reload();

}

else{

alert(result.message);

}


}

// ================= DELETE APPOINTMENT =================

async function deleteAppointment(id) {

    const role = localStorage.getItem("role");

    if (role !== "admin" && role !== "doctor") {

        alert("Access denied.");

        return;

    }

    if (!confirm("Delete this appointment?")) {

        return;

    }

    try {

      const response = await fetch(
    `/appointments/${id}`,

            {

                method: "DELETE",

                credentials: "include"

            }

        );

        const result = await response.json();

        if (result.success) {

            alert("Appointment deleted.");

            loadAppointments();

        }

        else {

            alert(result.message);

        }

    }

    catch (error) {

        console.error(error);

        alert("Delete failed.");

    }

}



// ================= LOGOUT =================

function logout() {

    fetch("/logout", {

        credentials: "include"

    });

    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("role");
    localStorage.removeItem("username");

    window.location.href = "/login.html";

}



// ================= GLOBAL =================

window.editAppointment = editAppointment;
window.saveAppointment = saveAppointment;
window.deleteAppointment = deleteAppointment;
window.logout = logout;
window.submitAppointment = submitAppointment;