document.addEventListener("DOMContentLoaded", function () {

    console.log("Utilisateurs.js chargé");

    chargerUtilisateurs();

    const form = document.getElementById("userForm");

    if (form) {
        form.addEventListener("submit", enregistrerUtilisateur);
    }


    const resetForm =
        document.getElementById("resetPasswordForm");

    if (resetForm) {
        resetForm.addEventListener(
            "submit",
            reinitialiserMotDePasse
        );
    }


    const search =
        document.getElementById("searchUser");

    if (search) {

        search.addEventListener("input", function () {

            const valeur =
                this.value.toLowerCase().trim();

            const lignes =
                document.querySelectorAll(
                    "#usersTableBody tr[data-user-row]"
                );

            lignes.forEach(function (ligne) {

                const texte =
                    ligne.textContent.toLowerCase();

                ligne.style.display =
                    texte.includes(valeur)
                        ? ""
                        : "none";

            });

        });

    }

});


const USERS_API = "/api/accounts/users/";

const RESET_PASSWORD_API =
    "/api/accounts/users/";



/* =====================================================
   TOKEN
===================================================== */

function getAccessToken() {

    return localStorage.getItem("access_token");

}



/* =====================================================
   CHARGER UTILISATEURS
===================================================== */

async function chargerUtilisateurs() {

    const tbody =
        document.getElementById("usersTableBody");


    if (!tbody) {

        console.error(
            "usersTableBody introuvable"
        );

        return;

    }


    try {

        const token =
            getAccessToken();


        console.log(
            "Token disponible :",
            !!token
        );


        if (!token) {

            afficherErreur(
                "Session expirée. Veuillez vous reconnecter."
            );

            return;

        }


        const response =
            await fetch(
                USERS_API,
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
            "HTTP utilisateurs :",
            response.status
        );


        if (!response.ok) {

            const erreur =
                await response.text();

            console.error(
                "Erreur API utilisateurs :",
                erreur
            );

            afficherErreur(
                "Impossible de charger les utilisateurs."
            );

            return;

        }


        const data =
            await response.json();


        console.log(
            "UTILISATEURS API :",
            data
        );


        const utilisateurs =
            Array.isArray(data)
                ? data
                : data.results || [];


        afficherUtilisateurs(
            utilisateurs
        );


        afficherStatistiques(
            utilisateurs
        );

    }
    catch (error) {

        console.error(
            "Erreur chargement utilisateurs :",
            error
        );

        afficherErreur(
            "Erreur de connexion au serveur."
        );

    }

}



/* =====================================================
   AFFICHAGE UTILISATEURS
===================================================== */

function afficherUtilisateurs(utilisateurs) {

    const tbody =
        document.getElementById(
            "usersTableBody"
        );


    if (!tbody) {

        console.error(
            "usersTableBody introuvable"
        );

        return;

    }


    if (utilisateurs.length === 0) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="6"
                    class="text-center text-secondary py-5"
                >

                    <i
                        class="fa-solid fa-users fa-2x mb-3"
                    ></i>

                    <div>
                        Aucun utilisateur enregistré.
                    </div>

                </td>

            </tr>

        `;

        return;

    }


    tbody.innerHTML = "";


    utilisateurs.forEach(function (user) {

        const nom =
            `${user.first_name || ""} ${user.last_name || ""}`
            .trim()
            || user.username;


        const initiales =
            nom
                .split(" ")
                .map(
                    partie =>
                        partie.charAt(0)
                )
                .join("")
                .slice(0, 2)
                .toUpperCase();


        let roleHTML = "";


        if (user.role === "ADMIN") {

            roleHTML = `
                <span class="badge bg-primary-subtle text-primary">
                    Administrateur
                </span>
            `;

        }
        else if (user.role === "GERANT") {

            roleHTML = `
                <span class="badge sp-warning">
                    Gérant
                </span>
            `;

        }
        else if (user.role === "CAISSIER") {

            roleHTML = `
                <span class="badge sp-neutral">
                    Caissier
                </span>
            `;

        }
        else {

            roleHTML = `
                <span class="badge bg-secondary">
                    ${escapeHTML(user.role || "Inconnu")}
                </span>
            `;

        }


        const statutHTML =
            user.is_active
                ? `
                    <span class="badge sp-success">
                        Actif
                    </span>
                  `
                : `
                    <span class="badge sp-danger">
                        Suspendu
                    </span>
                  `;


        const derniereConnexion =
            user.last_login
                ? formatDate(user.last_login)
                : "Jamais connecté";


        const ligne =
            document.createElement("tr");


        ligne.setAttribute(
            "data-user-row",
            "true"
        );


        ligne.innerHTML = `

            <td>

                <div class="d-flex align-items-center gap-2">

                    <div
                        class="
                            rounded-2
                            d-flex
                            align-items-center
                            justify-content-center
                            text-white
                            fw-bold
                        "
                        style="
                            width:34px;
                            height:34px;
                            font-size:.68rem;
                            background:
                            linear-gradient(
                                135deg,
                                #2563EB,
                                #7C5CF5
                            );
                        "
                    >
                        ${initiales}
                    </div>


                    <div>

                        <strong>
                            ${escapeHTML(nom)}
                        </strong>

                        <div
                            class="text-secondary"
                            style="font-size:.7rem;"
                        >
                            @${escapeHTML(user.username)}
                        </div>

                    </div>

                </div>

            </td>


            <td>
                ${escapeHTML(user.phone || "—")}
            </td>


            <td>
                ${roleHTML}
            </td>


            <td>
                ${derniereConnexion}
            </td>


            <td>
                ${statutHTML}
            </td>


            <td class="text-end text-nowrap">

                <button
                    class="btn btn-sm btn-light"
                    onclick="modifierUtilisateur(${user.id})"
                    title="Modifier"
                >
                    <i class="fa-solid fa-pen"></i>
                </button>


                <button
                    class="btn btn-sm btn-light text-warning"
                    onclick="ouvrirResetPassword(
                        ${user.id},
                        '${escapeJS(user.username)}'
                    )"
                    title="Réinitialiser le mot de passe"
                >
                    <i class="fa-solid fa-key"></i>
                </button>


                <button
                    class="btn btn-sm btn-light text-danger"
                    onclick="supprimerUtilisateur(${user.id})"
                    title="Supprimer"
                >
                    <i class="fa-solid fa-trash"></i>
                </button>

            </td>

        `;


        tbody.appendChild(ligne);

    });

}



/* =====================================================
   STATISTIQUES
===================================================== */

function afficherStatistiques(utilisateurs) {

    const total =
        utilisateurs.length;


    const actifs =
        utilisateurs.filter(
            user => user.is_active
        ).length;


    const gerants =
        utilisateurs.filter(
            user => user.role === "GERANT"
        ).length;


    const caissiers =
        utilisateurs.filter(
            user => user.role === "CAISSIER"
        ).length;


    const totalElement =
        document.getElementById(
            "totalUsers"
        );


    const actifsElement =
        document.getElementById(
            "activeUsers"
        );


    const gerantsElement =
        document.getElementById(
            "gerantUsers"
        );


    const caissiersElement =
        document.getElementById(
            "caissierUsers"
        );


    const countElement =
        document.getElementById(
            "usersCount"
        );


    if (totalElement) {

        totalElement.textContent =
            total;

    }


    if (actifsElement) {

        actifsElement.textContent =
            actifs;

    }


    if (gerantsElement) {

        gerantsElement.textContent =
            gerants;

    }


    if (caissiersElement) {

        caissiersElement.textContent =
            caissiers;

    }


    if (countElement) {

        countElement.textContent =
            total;

    }

}



/* =====================================================
   OUVRIR CRÉATION
===================================================== */

function ouvrirCreationUtilisateur() {

    const form =
        document.getElementById(
            "userForm"
        );


    if (form) {
        form.reset();
    }


    document.getElementById(
        "userId"
    ).value = "";


    document.getElementById(
        "userModalTitle"
    ).textContent =
        "Créer un utilisateur";


    document.getElementById(
        "passwordHelp"
    ).textContent =
        "Obligatoire lors de la création.";


    document.getElementById(
        "password"
    ).required = true;

}



/* =====================================================
   ENREGISTRER / MODIFIER
===================================================== */

async function enregistrerUtilisateur(event) {

    event.preventDefault();


    const token =
        getAccessToken();


    const id =
        document.getElementById(
            "userId"
        ).value;


    const password =
        document.getElementById(
            "password"
        ).value;


    const data = {

        username:
            document.getElementById(
                "username"
            ).value.trim(),

        first_name:
            document.getElementById(
                "firstName"
            ).value.trim(),

        last_name:
            document.getElementById(
                "lastName"
            ).value.trim(),

        email:
            document.getElementById(
                "email"
            ).value.trim(),

        phone:
            document.getElementById(
                "phone"
            ).value.trim(),

        role:
            document.getElementById(
                "role"
            ).value,

        is_active:
            document.getElementById(
                "isActive"
            ).value === "true"

    };


    if (password) {
        data.password = password;
    }


    if (!id && !password) {

        alert(
            "Le mot de passe est obligatoire pour créer un utilisateur."
        );

        return;

    }


    const url =
        id
            ? `${USERS_API}${id}/`
            : `${USERS_API}create/`;


    const method =
        id
            ? "PUT"
            : "POST";


    try {

        const response =
            await fetch(
                url,
                {
                    method: method,

                    headers: {
                        "Authorization":
                            `Bearer ${token}`,

                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(data)
                }
            );


        const result =
            await response.json();


        if (!response.ok) {

            console.error(
                "Erreur utilisateur :",
                result
            );

            alert(
                result.detail ||
                "Impossible d'enregistrer l'utilisateur."
            );

            return;

        }


        alert(
            id
                ? "Utilisateur modifié avec succès."
                : "Utilisateur créé avec succès."
        );


        const modal =
            bootstrap.Modal.getInstance(
                document.getElementById(
                    "userModal"
                )
            );


        if (modal) {
            modal.hide();
        }


        chargerUtilisateurs();

    }
    catch (error) {

        console.error(error);

        alert(
            "Erreur de connexion au serveur."
        );

    }

}



/* =====================================================
   MODIFIER UTILISATEUR
===================================================== */

async function modifierUtilisateur(id) {

    const token =
        getAccessToken();


    try {

        const response =
            await fetch(
                `${USERS_API}${id}/`,
                {
                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }
                }
            );


        if (!response.ok) {

            alert(
                "Impossible de récupérer cet utilisateur."
            );

            return;

        }


        const user =
            await response.json();


        document.getElementById(
            "userId"
        ).value =
            user.id;


        document.getElementById(
            "firstName"
        ).value =
            user.first_name || "";


        document.getElementById(
            "lastName"
        ).value =
            user.last_name || "";


        document.getElementById(
            "username"
        ).value =
            user.username || "";


        document.getElementById(
            "phone"
        ).value =
            user.phone || "";


        document.getElementById(
            "email"
        ).value =
            user.email || "";


        document.getElementById(
            "role"
        ).value =
            user.role || "CAISSIER";


        document.getElementById(
            "isActive"
        ).value =
            user.is_active
                ? "true"
                : "false";


        document.getElementById(
            "password"
        ).value = "";


        document.getElementById(
            "password"
        ).required = false;


        document.getElementById(
            "passwordHelp"
        ).textContent =
            "Laissez vide pour conserver le mot de passe actuel.";


        document.getElementById(
            "userModalTitle"
        ).textContent =
            "Modifier l'utilisateur";


        const modal =
            new bootstrap.Modal(
                document.getElementById(
                    "userModal"
                )
            );


        modal.show();

    }
    catch (error) {

        console.error(error);

        alert(
            "Erreur de connexion au serveur."
        );

    }

}



/* =====================================================
   SUPPRIMER
===================================================== */

async function supprimerUtilisateur(id) {

    if (
        !confirm(
            "Voulez-vous vraiment supprimer cet utilisateur ?"
        )
    ) {

        return;

    }


    const token =
        getAccessToken();


    try {

        const response =
            await fetch(
                `${USERS_API}${id}/`,
                {
                    method: "DELETE",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }
                }
            );


        if (!response.ok) {

            const erreur =
                await response.text();

            console.error(
                erreur
            );

            alert(
                "Impossible de supprimer cet utilisateur."
            );

            return;

        }


        alert(
            "Utilisateur supprimé avec succès."
        );


        chargerUtilisateurs();

    }
    catch (error) {

        console.error(error);

        alert(
            "Erreur de connexion au serveur."
        );

    }

}



/* =====================================================
   RESET PASSWORD — OUVERTURE DU MODAL
===================================================== */

function ouvrirResetPassword(
    userId,
    username
) {

    document.getElementById(
        "resetPasswordUserId"
    ).value =
        userId;


    document.getElementById(
        "resetPasswordUsername"
    ).textContent =
        `@${username}`;


    document.getElementById(
        "newPassword"
    ).value = "";


    document.getElementById(
        "confirmPassword"
    ).value = "";


    document.getElementById(
        "resetPasswordError"
    ).classList.add("d-none");


    document.getElementById(
        "resetPasswordSuccess"
    ).classList.add("d-none");


    const modal =
        new bootstrap.Modal(
            document.getElementById(
                "resetPasswordModal"
            )
        );


    modal.show();

}



/* =====================================================
   RESET PASSWORD
===================================================== */

async function reinitialiserMotDePasse(event) {

    event.preventDefault();


    const userId =
        document.getElementById(
            "resetPasswordUserId"
        ).value;


    const newPassword =
        document.getElementById(
            "newPassword"
        ).value;


    const confirmPassword =
        document.getElementById(
            "confirmPassword"
        ).value;


    const errorElement =
        document.getElementById(
            "resetPasswordError"
        );


    const successElement =
        document.getElementById(
            "resetPasswordSuccess"
        );


    errorElement.classList.add(
        "d-none"
    );


    successElement.classList.add(
        "d-none"
    );


    if (newPassword.length < 8) {

        errorElement.textContent =
            "Le mot de passe doit contenir au moins 8 caractères.";

        errorElement.classList.remove(
            "d-none"
        );

        return;

    }


    if (newPassword !== confirmPassword) {

        errorElement.textContent =
            "Les deux mots de passe ne correspondent pas.";

        errorElement.classList.remove(
            "d-none"
        );

        return;

    }


    const token =
        getAccessToken();


    const button =
        document.getElementById(
            "resetPasswordBtn"
        );


    button.disabled = true;


    button.innerHTML = `
        <span
            class="spinner-border spinner-border-sm me-1"
        ></span>
        Réinitialisation...
    `;


    try {

        const response =
            await fetch(
                `${RESET_PASSWORD_API}${userId}/reset-password/`,
                {
                    method: "POST",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`,

                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify({
                            password:
                                newPassword
                        })
                }
            );


        const result =
            await response.json();


        if (!response.ok) {

            console.error(
                "Erreur reset password :",
                result
            );


            errorElement.textContent =
                result.detail ||
                result.password?.[0] ||
                "Impossible de réinitialiser le mot de passe.";


            errorElement.classList.remove(
                "d-none"
            );


            return;

        }


        successElement.textContent =
            "Mot de passe réinitialisé avec succès.";


        successElement.classList.remove(
            "d-none"
        );


        document.getElementById(
            "newPassword"
        ).value = "";


        document.getElementById(
            "confirmPassword"
        ).value = "";


        setTimeout(function () {

            const modal =
                bootstrap.Modal.getInstance(
                    document.getElementById(
                        "resetPasswordModal"
                    )
                );


            if (modal) {
                modal.hide();
            }

        }, 1200);

    }
    catch (error) {

        console.error(error);


        errorElement.textContent =
            "Erreur de connexion au serveur.";


        errorElement.classList.remove(
            "d-none"
        );

    }
    finally {

        button.disabled = false;


        button.innerHTML = `
            <i class="fa-solid fa-key me-1"></i>
            Réinitialiser
        `;

    }

}



/* =====================================================
   VISIBILITÉ PASSWORD
===================================================== */

function togglePasswordVisibility() {

    const input =
        document.getElementById(
            "newPassword"
        );


    const eye =
        document.getElementById(
            "passwordEye"
        );


    if (input.type === "password") {

        input.type = "text";

        eye.classList.remove(
            "fa-eye"
        );

        eye.classList.add(
            "fa-eye-slash"
        );

    }
    else {

        input.type = "password";

        eye.classList.remove(
            "fa-eye-slash"
        );

        eye.classList.add(
            "fa-eye"
        );

    }

}



/* =====================================================
   ERREUR
===================================================== */

function afficherErreur(message) {

    const tbody =
        document.getElementById(
            "usersTableBody"
        );


    if (!tbody) return;


    tbody.innerHTML = `

        <tr>

            <td
                colspan="6"
                class="text-center text-danger py-5"
            >

                <i
                    class="fa-solid fa-triangle-exclamation fa-2x mb-3"
                ></i>

                <div>
                    ${escapeHTML(message)}
                </div>

            </td>

        </tr>

    `;

}



/* =====================================================
   FORMAT DATE
===================================================== */

function formatDate(dateString) {

    const date =
        new Date(dateString);


    if (
        isNaN(
            date.getTime()
        )
    ) {

        return "—";

    }


    return date.toLocaleString(
        "fr-FR",
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }
    );

}



/* =====================================================
   ESCAPE HTML
===================================================== */

function escapeHTML(value) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        value ?? "";


    return div.innerHTML;

}



/* =====================================================
   ESCAPE JS
===================================================== */

function escapeJS(value) {

    return String(value || "")
        .replace(/\\/g, "\\\\")
        .replace(/'/g, "\\'")
        .replace(/"/g, '\\"')
        .replace(/\n/g, "\\n")
        .replace(/\r/g, "\\r");

}