/* =========================================================
   PARAMETRES.JS
   StockPro Caisse
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    console.log("Parametres.js chargé");

    chargerParametres();

    const form = document.getElementById("formParametres");

    if (form) {
        form.addEventListener(
            "submit",
            enregistrerParametres
        );
    }

});


/* =========================================================
   API
   ========================================================= */

const ENTREPRISE_API =
    "/api/settings/entreprise/";

const IMPRIMANTES_API =
    "/api/settings/imprimantes/";

const PARAMETRES_API =
    "/api/settings/";


/* =========================================================
   TOKEN
   ========================================================= */

function getAccessToken() {

    return localStorage.getItem(
        "access_token"
    );

}


/* =========================================================
   HEADERS
   ========================================================= */

function getHeaders(json = true) {

    const token =
        getAccessToken();

    const headers = {

        "Authorization":
            `Bearer ${token}`

    };

    if (json) {

        headers["Content-Type"] =
            "application/json";

    }

    return headers;

}


/* =========================================================
   CHARGER PARAMETRES
   ========================================================= */

async function chargerParametres() {

    console.log(
        "Chargement des paramètres..."
    );

    const token =
        getAccessToken();

    if (!token) {

        afficherMessage(
            "Session expirée. Veuillez vous reconnecter.",
            "danger"
        );

        return;

    }


    try {

        await Promise.all([

            chargerEntreprise(),

            chargerImprimantes()

        ]);

    }
    catch (error) {

        console.error(
            "Erreur chargement paramètres :",
            error
        );

        afficherMessage(
            "Impossible de charger les paramètres.",
            "danger"
        );

    }

}


/* =========================================================
   CHARGER ENTREPRISE
   ========================================================= */

async function chargerEntreprise() {

    try {

        const response =
            await fetch(
                ENTREPRISE_API,
                {
                    method: "GET",
                    headers: getHeaders(false)
                }
            );


        console.log(
            "HTTP entreprise :",
            response.status
        );


        if (!response.ok) {

            const erreur =
                await lireErreur(response);

            console.error(
                "Erreur entreprise :",
                erreur
            );

            return;

        }


        const entreprise =
            await response.json();


        console.log(
            "ENTREPRISE API :",
            entreprise
        );


        remplirFormulaireEntreprise(
            entreprise
        );

    }
    catch (error) {

        console.error(
            "Erreur entreprise :",
            error
        );

    }

}


/* =========================================================
   REMPLIR FORMULAIRE ENTREPRISE
   ========================================================= */

function remplirFormulaireEntreprise(
    entreprise
) {

    const nom =
        document.querySelector(
            '[name="nom_entreprise"]'
        );

    const telephone =
        document.querySelector(
            '[name="telephone"]'
        );

    const adresse =
        document.querySelector(
            '[name="adresse"]'
        );

    const email =
        document.querySelector(
            '[name="email"]'
        );

    const nif =
        document.querySelector(
            '[name="nif"]'
        );

    const tauxTVA =
        document.querySelector(
            '[name="taux_tva"]'
        );

    const devise =
        document.querySelector(
            '[name="devise"]'
        );

    const messageTicket =
        document.querySelector(
            '[name="message_ticket"]'
        );


    if (nom) {

        nom.value =
            entreprise.nom_entreprise || "";

    }


    if (telephone) {

        telephone.value =
            entreprise.telephone || "";

    }


    if (adresse) {

        adresse.value =
            entreprise.adresse || "";

    }


    if (email) {

        email.value =
            entreprise.email || "";

    }


    if (nif) {

        nif.value =
            entreprise.nif || "";

    }


    if (tauxTVA) {

        tauxTVA.value =
            entreprise.taux_tva ?? 0;

    }


    if (devise) {

        /*
         * Ton modèle contient par défaut "FCFA".
         */

        let valeur =
            entreprise.devise || "FCFA";


        if (
            valeur === "FCFA (XOF)"
        ) {

            valeur = "FCFA";

        }


        devise.value =
            valeur;

    }


    if (messageTicket) {

        messageTicket.value =
            entreprise.message_ticket || "";

    }


    /*
     * Logo
     */

    afficherLogo(
        entreprise.logo
    );

}


/* =========================================================
   LOGO
   ========================================================= */

function afficherLogo(
    logo
) {

    const container =
        document.getElementById(
            "logoPreview"
        );


    if (!container) {

        return;

    }


    if (!logo) {

        container.innerHTML = "S";

        return;

    }


    container.innerHTML = `

        <img
            src="${escapeHTML(logo)}"
            class="w-100 h-100 rounded-3 object-fit-cover"
            alt="Logo entreprise"
        >

    `;

}


/* =========================================================
   CHARGER IMPRIMANTES
   ========================================================= */

async function chargerImprimantes() {

    const select =
        document.querySelector(
            '[name="imprimante"]'
        );


    if (!select) {

        return;

    }


    try {

        const response =
            await fetch(
                IMPRIMANTES_API,
                {
                    method: "GET",
                    headers: getHeaders(false)
                }
            );


        if (!response.ok) {

            console.error(
                "Impossible de charger les imprimantes."
            );

            return;

        }


        const data =
            await response.json();


        console.log(
            "IMPRIMANTES API :",
            data
        );


        const imprimantes =
            Array.isArray(data)
                ? data
                : data.results || [];


        afficherImprimantes(
            imprimantes
        );

    }
    catch (error) {

        console.error(
            "Erreur imprimantes :",
            error
        );

    }

}


/* =========================================================
   AFFICHER IMPRIMANTES
   ========================================================= */

function afficherImprimantes(
    imprimantes
) {

    const select =
        document.querySelector(
            '[name="imprimante"]'
        );


    if (!select) {

        return;

    }


    select.innerHTML = "";


    if (
        !imprimantes ||
        imprimantes.length === 0
    ) {

        select.innerHTML = `

            <option value="">
                Aucune imprimante configurée
            </option>

        `;

        return;

    }


    imprimantes.forEach(
        function (imprimante) {

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                imprimante.id;


            option.textContent =
                imprimante.nom_imprimante ||
                imprimante.nom ||
                "Imprimante";


            if (
                imprimante.active
            ) {

                option.textContent +=
                    " — Active";

            }


            select.appendChild(
                option
            );

        }
    );

}


/* =========================================================
   ENREGISTRER PARAMETRES
   ========================================================= */

async function enregistrerParametres(
    event
) {

    event.preventDefault();


    const token =
        getAccessToken();


    if (!token) {

        afficherMessage(
            "Session expirée. Veuillez vous reconnecter.",
            "danger"
        );

        return;

    }


    const form =
        document.getElementById(
            "formParametres"
        );


    if (!form) {

        return;

    }


    /*
     * -----------------------------------------------------
     * Récupération des champs
     * -----------------------------------------------------
     */

    const nom =
        getValue(
            form,
            "nom_entreprise"
        );

    const telephone =
        getValue(
            form,
            "telephone"
        );

    const adresse =
        getValue(
            form,
            "adresse"
        );

    const email =
        getValue(
            form,
            "email"
        );

    const nif =
        getValue(
            form,
            "nif"
        );

    const devise =
        getValue(
            form,
            "devise"
        );

    const tauxTVA =
        getValue(
            form,
            "taux_tva"
        );

    const messageTicket =
        getValue(
            form,
            "message_ticket"
        );


    /*
     * -----------------------------------------------------
     * Validation
     * -----------------------------------------------------
     */

    if (!nom) {

        afficherMessage(
            "Le nom de l'entreprise est obligatoire.",
            "warning"
        );

        return;

    }


    /*
     * -----------------------------------------------------
     * Données
     * -----------------------------------------------------
     */

    const data = {

        nom_entreprise:
            nom,

        telephone:
            telephone,

        adresse:
            adresse,

        email:
            email,

        nif:
            nif,

        devise:
            devise || "FCFA",

        taux_tva:
            tauxTVA
                ? parseFloat(tauxTVA)
                : 0,

        message_ticket:
            messageTicket

    };


    console.log(
        "DONNÉES PARAMÈTRES :",
        data
    );


    /*
     * -----------------------------------------------------
     * Bouton
     * -----------------------------------------------------
     */

    const button =
        document.querySelector(
            '#formParametres button[type="submit"]'
        );


    const ancienTexte =
        button
            ? button.innerHTML
            : "";


    if (button) {

        button.disabled = true;

        button.innerHTML = `

            <span
                class="spinner-border spinner-border-sm me-1"
            ></span>

            Enregistrement...

        `;

    }


    try {

        /*
         * -------------------------------------------------
         * Vérifier s'il existe déjà une configuration
         * -------------------------------------------------
         */

        const getResponse =
            await fetch(
                ENTREPRISE_API,
                {
                    method: "GET",
                    headers: getHeaders(false)
                }
            );


        let existe = false;


        if (getResponse.ok) {

            const entreprise =
                await getResponse.json();

            existe =
                !!entreprise.id;

        }


        /*
         * -------------------------------------------------
         * PUT si existe
         * POST sinon
         * -------------------------------------------------
         */

        const method =
            existe
                ? "PUT"
                : "POST";


        const response =
            await fetch(
                ENTREPRISE_API,
                {
                    method: method,

                    headers:
                        getHeaders(true),

                    body:
                        JSON.stringify(data)
                }
            );


        const result =
            await lireJSON(response);


        console.log(
            "RÉPONSE PARAMÈTRES :",
            result
        );


        if (!response.ok) {

            console.error(
                "Erreur enregistrement :",
                result
            );


            afficherMessage(
                extraireErreur(
                    result,
                    "Impossible d'enregistrer les paramètres."
                ),
                "danger"
            );

            return;

        }


        /*
         * -------------------------------------------------
         * Succès
         * -------------------------------------------------
         */

        afficherMessage(
            "Les paramètres ont été enregistrés avec succès.",
            "success"
        );


        /*
         * Recharger les données
         */

        await chargerEntreprise();

    }
    catch (error) {

        console.error(
            "Erreur enregistrement paramètres :",
            error
        );


        afficherMessage(
            "Erreur de connexion au serveur.",
            "danger"
        );

    }
    finally {

        if (button) {

            button.disabled = false;

            button.innerHTML =
                ancienTexte ||
                `
                    <i class="fa-solid fa-check me-1"></i>
                    Enregistrer les modifications
                `;

        }

    }

}


/* =========================================================
   SAUVEGARDER LOGO
   ========================================================= */

async function envoyerLogo(
    fichier
) {

    if (!fichier) {

        return;

    }


    const token =
        getAccessToken();


    if (!token) {

        afficherMessage(
            "Session expirée.",
            "danger"
        );

        return;

    }


    const formData =
        new FormData();


    formData.append(
        "logo",
        fichier
    );


    try {

        const response =
            await fetch(
                ENTREPRISE_API,
                {
                    method: "PATCH",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    },

                    body:
                        formData
                }
            );


        const result =
            await lireJSON(response);


        if (!response.ok) {

            console.error(
                "Erreur logo :",
                result
            );


            afficherMessage(
                "Impossible de modifier le logo.",
                "danger"
            );

            return;

        }


        afficherMessage(
            "Logo modifié avec succès.",
            "success"
        );


        afficherLogo(
            result.logo
        );

    }
    catch (error) {

        console.error(
            "Erreur logo :",
            error
        );


        afficherMessage(
            "Erreur lors de l'envoi du logo.",
            "danger"
        );

    }

}


/* =========================================================
   GESTION DU CHOIX DU LOGO
   ========================================================= */

document.addEventListener(
    "change",
    function (event) {

        if (
            event.target.matches(
                'input[name="logo"]'
            )
        ) {

            const fichier =
                event.target.files[0];


            if (!fichier) {

                return;

            }


            /*
             * Vérification type
             */

            const typesAutorises = [

                "image/png",

                "image/jpeg",

                "image/jpg",

                "image/webp",

                "image/svg+xml"

            ];


            if (
                !typesAutorises.includes(
                    fichier.type
                )
            ) {

                afficherMessage(
                    "Format de logo non supporté. Utilisez PNG, JPG, WEBP ou SVG.",
                    "warning"
                );

                event.target.value = "";

                return;

            }


            /*
             * Taille maximale : 2 Mo
             */

            if (
                fichier.size >
                2 * 1024 * 1024
            ) {

                afficherMessage(
                    "Le logo ne doit pas dépasser 2 Mo.",
                    "warning"
                );

                event.target.value = "";

                return;

            }


            /*
             * Prévisualisation
             */

            const url =
                URL.createObjectURL(
                    fichier
                );


            const container =
                document.getElementById(
                    "logoPreview"
                );


            if (container) {

                container.innerHTML = `

                    <img
                        src="${url}"
                        class="w-100 h-100 rounded-3 object-fit-cover"
                        alt="Aperçu logo"
                    >

                `;

            }


            /*
             * Envoyer immédiatement
             */

            envoyerLogo(
                fichier
            );

        }

    }
);


/* =========================================================
   UTILITAIRE GET VALUE
   ========================================================= */

function getValue(
    form,
    name
) {

    const element =
        form.querySelector(
            `[name="${name}"]`
        );


    if (!element) {

        return "";

    }


    return element.value.trim();

}


/* =========================================================
   LIRE JSON
   ========================================================= */

async function lireJSON(
    response
) {

    const texte =
        await response.text();


    if (!texte) {

        return {};

    }


    try {

        return JSON.parse(
            texte
        );

    }
    catch {

        return {
            detail: texte
        };

    }

}


/* =========================================================
   LIRE ERREUR
   ========================================================= */

async function lireErreur(
    response
) {

    const texte =
        await response.text();


    try {

        return JSON.parse(
            texte
        );

    }
    catch {

        return texte;

    }

}


/* =========================================================
   EXTRAIRE ERREUR
   ========================================================= */

function extraireErreur(
    erreur,
    messageParDefaut
) {

    if (!erreur) {

        return messageParDefaut;

    }


    if (typeof erreur === "string") {

        return erreur;

    }


    if (erreur.detail) {

        return erreur.detail;

    }


    /*
     * Erreurs DRF :
     *
     * {
     *   "nom_entreprise": ["Ce champ..."]
     * }
     */

    for (
        const cle in erreur
    ) {

        if (
            Array.isArray(
                erreur[cle]
            )
        ) {

            return erreur[cle][0];

        }

        if (
            typeof erreur[cle] === "string"
        ) {

            return erreur[cle];

        }

    }


    return messageParDefaut;

}


/* =========================================================
   MESSAGE
   ========================================================= */

function afficherMessage(
    message,
    type = "success"
) {

    /*
     * Utilisation d'un toast Bootstrap
     * s'il existe.
     */

    let container =
        document.getElementById(
            "parametresToastContainer"
        );


    if (!container) {

        container =
            document.createElement(
                "div"
            );


        container.id =
            "parametresToastContainer";


        container.className =
            "toast-container position-fixed top-0 end-0 p-3";


        document.body.appendChild(
            container
        );

    }


    const couleur =
        type === "success"
            ? "text-bg-success"
            : type === "warning"
                ? "text-bg-warning"
                : "text-bg-danger";


    const toast =
        document.createElement(
            "div"
        );


    toast.className =
        `toast align-items-center ${couleur} border-0`;


    toast.setAttribute(
        "role",
        "alert"
    );


    toast.setAttribute(
        "aria-live",
        "assertive"
    );


    toast.setAttribute(
        "aria-atomic",
        "true"
    );


    toast.innerHTML = `

        <div class="d-flex">

            <div class="toast-body">

                ${escapeHTML(message)}

            </div>

            <button
                type="button"
                class="btn-close btn-close-white me-2 m-auto"
                data-bs-dismiss="toast"
            ></button>

        </div>

    `;


    container.appendChild(
        toast
    );


    if (
        typeof bootstrap !==
        "undefined"
    ) {

        const instance =
            new bootstrap.Toast(
                toast,
                {
                    delay: 4000
                }
            );


        instance.show();


        toast.addEventListener(
            "hidden.bs.toast",
            function () {

                toast.remove();

            }
        );

    }
    else {

        alert(message);

        toast.remove();

    }

}


/* =========================================================
   ESCAPE HTML
   ========================================================= */

function escapeHTML(
    value
) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        value ?? "";


    return div.innerHTML;

}