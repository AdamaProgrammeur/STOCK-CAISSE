/* =========================================================
   NAVBAR.JS
   StockPro Caisse
   Gestion utilisateur connecté + déconnexion JWT
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    console.log("Navbar.js chargé");

    chargerUtilisateurConnecte();

    initialiserDeconnexion();

});


/* =========================================================
   API
========================================================= */

const CURRENT_USER_API =
    "/api/accounts/users/me/";

const LOGOUT_API =
    "/api/accounts/logout/";


/* =========================================================
   TOKEN
========================================================= */

function getAccessToken() {

    return localStorage.getItem(
        "access_token"
    );

}


function getRefreshToken() {

    return localStorage.getItem(
        "refresh_token"
    );

}


/* =========================================================
   CHARGER UTILISATEUR CONNECTÉ
========================================================= */

async function chargerUtilisateurConnecte() {

    const token =
        getAccessToken();


    /* -----------------------------------------------------
       Aucun token
    ----------------------------------------------------- */

    if (!token) {

        console.warn(
            "Aucun access token trouvé."
        );

        afficherUtilisateurParDefaut();

        return;

    }


    try {

        const response =
            await fetch(
                CURRENT_USER_API,
                {
                    method: "GET",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`,

                        "Content-Type":
                            "application/json"
                    }
                }
            );


        console.log(
            "Utilisateur connecté HTTP :",
            response.status
        );


        /* -------------------------------------------------
           TOKEN EXPIRÉ
        ------------------------------------------------- */

        if (response.status === 401) {

            console.warn(
                "Access token expiré ou invalide."
            );

            afficherUtilisateurParDefaut();

            return;

        }


        /* -------------------------------------------------
           AUTRE ERREUR
        ------------------------------------------------- */

        if (!response.ok) {

            const erreur =
                await response.text();

            console.error(
                "Erreur utilisateur :",
                erreur
            );

            afficherUtilisateurParDefaut();

            return;

        }


        /* -------------------------------------------------
           DONNÉES UTILISATEUR
        ------------------------------------------------- */

        const user =
            await response.json();


        console.log(
            "UTILISATEUR CONNECTÉ :",
            user
        );


        afficherUtilisateurNavbar(
            user
        );

    }
    catch (error) {

        console.error(
            "Erreur connexion utilisateur :",
            error
        );

        afficherUtilisateurParDefaut();

    }

}


/* =========================================================
   AFFICHER UTILISATEUR
========================================================= */

function afficherUtilisateurNavbar(user) {

    /* -----------------------------------------------------
       Éléments HTML
    ----------------------------------------------------- */

    const initialesElement =
        document.getElementById(
            "navbarUserInitials"
        );


    const nomElement =
        document.getElementById(
            "navbarUserName"
        );


    const roleElement =
        document.getElementById(
            "navbarUserRole"
        );


    /* -----------------------------------------------------
       Sécurité
    ----------------------------------------------------- */

    if (!user) {

        afficherUtilisateurParDefaut();

        return;

    }


    /* -----------------------------------------------------
       PRÉNOM
    ----------------------------------------------------- */

    const prenom =
        user.first_name ||
        "";


    /* -----------------------------------------------------
       NOM
    ----------------------------------------------------- */

    const nom =
        user.last_name ||
        "";


    /* -----------------------------------------------------
       NOM COMPLET
    ----------------------------------------------------- */

    let nomComplet =
        `${prenom} ${nom}`.trim();


    if (!nomComplet) {

        nomComplet =
            user.username ||
            user.email ||
            "Utilisateur";

    }


    /* -----------------------------------------------------
       INITIALES
    ----------------------------------------------------- */

    let initiales = "";


    if (
        prenom &&
        nom
    ) {

        initiales =
            prenom
                .charAt(0)
                .toUpperCase()
            +
            nom
                .charAt(0)
                .toUpperCase();

    }

    else if (prenom) {

        initiales =
            prenom
                .substring(0, 2)
                .toUpperCase();

    }

    else if (nom) {

        initiales =
            nom
                .substring(0, 2)
                .toUpperCase();

    }

    else {

        initiales =
            (
                user.username ||
                user.email ||
                "US"
            )
                .substring(0, 2)
                .toUpperCase();

    }


    /* -----------------------------------------------------
       RÔLE
    ----------------------------------------------------- */

    let role =
        user.role ||
        "Utilisateur";


    switch (user.role) {

        case "ADMIN":

            role =
                "Administrateur";

            break;


        case "GERANT":

            role =
                "Gérant";

            break;


        case "CAISSIER":

            role =
                "Caissier";

            break;


        default:

            role =
                user.role ||
                "Utilisateur";

            break;

    }


    /* -----------------------------------------------------
       AFFICHAGE
    ----------------------------------------------------- */

    if (initialesElement) {

        initialesElement.textContent =
            initiales;

    }


    if (nomElement) {

        nomElement.textContent =
            nomComplet;

    }


    if (roleElement) {

        roleElement.textContent =
            role;

    }

}


/* =========================================================
   AFFICHAGE PAR DÉFAUT
========================================================= */

function afficherUtilisateurParDefaut() {

    const initialesElement =
        document.getElementById(
            "navbarUserInitials"
        );


    const nomElement =
        document.getElementById(
            "navbarUserName"
        );


    const roleElement =
        document.getElementById(
            "navbarUserRole"
        );


    if (initialesElement) {

        initialesElement.textContent =
            "??";

    }


    if (nomElement) {

        nomElement.textContent =
            "Utilisateur";

    }


    if (roleElement) {

        roleElement.textContent =
            "Non connecté";

    }

}


/* =========================================================
   INITIALISER DÉCONNEXION
========================================================= */

function initialiserDeconnexion() {

    const bouton =
        document.getElementById(
            "navbarLogoutBtn"
        );


    if (!bouton) {

        console.warn(
            "navbarLogoutBtn introuvable."
        );

        return;

    }


    bouton.addEventListener(
        "click",
        deconnecterUtilisateur
    );

}


/* =========================================================
   DÉCONNEXION
========================================================= */

async function deconnecterUtilisateur() {

    const accessToken =
        getAccessToken();


    const refreshToken =
        getRefreshToken();


    /* -----------------------------------------------------
       Désactiver bouton
    ----------------------------------------------------- */

    const bouton =
        document.getElementById(
            "navbarLogoutBtn"
        );


    if (bouton) {

        bouton.disabled = true;

        bouton.innerHTML = `

            <span
                class="spinner-border spinner-border-sm me-2"
            ></span>

            Déconnexion...

        `;

    }


    try {

        /* -------------------------------------------------
           Si refresh token disponible
        ------------------------------------------------- */

        if (refreshToken) {

            const response =
                await fetch(
                    LOGOUT_API,
                    {
                        method: "POST",

                        headers: {
                            "Authorization":
                                `Bearer ${accessToken}`,

                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({

                            refresh:
                                refreshToken

                        })
                    }
                );


            console.log(
                "Déconnexion HTTP :",
                response.status
            );


            if (!response.ok) {

                const erreur =
                    await response.text();

                console.warn(
                    "Réponse logout :",
                    erreur
                );

            }

        }

    }
    catch (error) {

        console.error(
            "Erreur lors de la déconnexion :",
            error
        );

    }
    finally {

        /* -------------------------------------------------
           SUPPRESSION DES TOKENS
        ------------------------------------------------- */

        localStorage.removeItem(
            "access_token"
        );


        localStorage.removeItem(
            "refresh_token"
        );


        /* -------------------------------------------------
           Nettoyage éventuel
        ------------------------------------------------- */

        sessionStorage.removeItem(
            "access_token"
        );


        sessionStorage.removeItem(
            "refresh_token"
        );


        /* -------------------------------------------------
           Redirection login
        ------------------------------------------------- */

        window.location.href =
            "/login/";

    }

}