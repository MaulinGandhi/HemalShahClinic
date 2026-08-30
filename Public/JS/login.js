// ================= SHOW / HIDE PASSWORD =================

function togglePassword(){

    const password =
        document.getElementById("password");

    const eyeIcon =
        document.getElementById("eyeIcon");


    if(password.type === "password"){

        password.type = "text";

        eyeIcon.classList.remove("bi-eye-fill");

        eyeIcon.classList.add("bi-eye-slash-fill");

    }
    else{

        password.type = "password";

        eyeIcon.classList.remove("bi-eye-slash-fill");

        eyeIcon.classList.add("bi-eye-fill");

    }

}


// ================= LOGIN =================

async function login(){

    const username =
        document.getElementById("username")
        .value
        .trim();


    const password =
        document.getElementById("password")
        .value
        .trim();


    const error =
        document.getElementById("errorMsg");


    const loginBtn =
        document.getElementById("loginBtn");


    const btnText =
        document.getElementById("btnText");


    error.style.display="none";


    if(username==="" || password===""){

        error.innerText =
        "Please enter username and password.";

        error.style.display="block";

        return;

    }


    loginBtn.disabled=true;


    btnText.innerHTML =
    `
    <span class="spinner-border spinner-border-sm"></span>
    Logging in...
    `;


    try{

        const response =
        await fetch("/login",{

            method:"POST",

            credentials:"include",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({

                username,
                password

            })

        });


        const data =
        await response.json();


        console.log(data);


        if(data.success){


            localStorage.setItem(
                "isLoggedIn",
                "true"
            );


            localStorage.setItem(
                "role",
                data.role
            );


            localStorage.setItem(
                "username",
                username
            );


            window.location.href="/admin.html";


        }
        else{


            error.innerText =
            "Invalid username or password.";

            error.style.display="block";

            resetButton();

        }


    }
    catch(error){

        console.error(error);

        document.getElementById("errorMsg").innerText =
        "Unable to connect to server.";

        document.getElementById("errorMsg").style.display="block";

        resetButton();

    }

}


// ================= RESET BUTTON =================

function resetButton(){

    const loginBtn =
    document.getElementById("loginBtn");


    const btnText =
    document.getElementById("btnText");


    loginBtn.disabled=false;


    btnText.innerHTML=
    `
    <i class="bi bi-box-arrow-in-right"></i>
    Login
    `;

}


// ================= BUTTON EVENTS =================

document
.getElementById("togglePasswordBtn")
.addEventListener(
"click",
togglePassword
);


document
.getElementById("loginBtn")
.addEventListener(
"click",
login
);


// Enter key

document.addEventListener(
"keypress",
function(e){

    if(e.key==="Enter"){
        login();
    }

});