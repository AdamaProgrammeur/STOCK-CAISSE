/* =========================================================
   SECURITE.JS
   StockPro Caisse
   ========================================================= */

"use strict";


/* =========================================================
   API
   ========================================================= */

const SECURITY_API = "/api/security/";

const BACKUPS_API =
    `${SECURITY_API}backups/`;

const LOGS_API =
    `${SECURITY_API}logs/`;

const CREATE_BACKUP_API =
    `${SECURITY_API}backup/`;


/* =========================================================
   INITIALISATION
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    console.log("Securite.js chargé");

    chargerSecurite();


    /* -----------------------------------------------------
       NOUVELLE SAUVEGARDE
       ----------------------------------------------------- */

    const btnBackup =
        document.getElementById("btnBackup");

    if (btnBackup) {

        btnBackup.addEventListener(
            "click",
            ouvrirModalSauvegarde
        );

    }


    /* -----------------------------------------------------
       CONFIRMER SAUVEGARDE
       ----------------------------------------------------- */

    const confirmBackup =
        document.getElementById("confirmBackup");

    if (confirmBackup) {

        confirmBackup.addEventListener(
            "click",
            creerSauvegarde
        );

    }


    /* -----------------------------------------------------
       ACTUALISER JOURNAL
       ----------------------------------------------------- */

    const btnRefreshLogs =
        document.getElementById("btnRefreshLogs");

    if (btnRefreshLogs) {

        btnRefreshLogs.addEventListener(
            "click",
            chargerJournal
        );

    }

});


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

function getHeaders(json = false) {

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
   CHARGEMENT GLOBAL
   ========================================================= */

async function chargerSecurite() {

    console.log(
        "Chargement du module sécurité..."
    );

    await Promise.all([
        chargerSauvegardes(),
        chargerJournal()
    ]);

}


/* =========================================================
   SAUVEGARDES
   ========================================================= */

async function chargerSauvegardes() {

    const container =
        document.getElementById(
            "backupsContainer"
        );

    if (!container) {

        console.error(
            "backupsContainer introuvable"
        );

        return;

    }


    afficherChargementSauvegardes();


    const token =
        getAccessToken();

    if (!token) {

        afficherErreurSauvegardes(
            "Session expirée. Veuillez vous reconnecter."
        );

        return;

    }


    try {

        const response =
            await fetch(
                BACKUPS_API,
                {
                    method: "GET",
                    headers: getHeaders()
                }
            );


        console.log(
            "HTTP sauvegardes :",
            response.status
        );


        if (!response.ok) {

            const erreur =
                await lireErreur(response);

            console.error(
                "Erreur sauvegardes :",
                erreur
            );

            afficherErreurSauvegardes(
                "Impossible de charger les sauvegardes."
            );

            return;

        }


        const data =
            await response.json();


        console.log(
            "SAUVEGARDES API :",
            data
        );


        const sauvegardes =
            Array.isArray(data)
                ? data
                : data.results || [];


        afficherSauvegardes(
            sauvegardes
        );


        afficherStatistiquesSauvegardes(
            sauvegardes
        );

    }
    catch (error) {

        console.error(
            "Erreur chargement sauvegardes :",
            error
        );

        afficherErreurSauvegardes(
            "Erreur de connexion au serveur."
        );

    }

}


/* =========================================================
   AFFICHAGE SAUVEGARDES
   ========================================================= */

function afficherSauvegardes(
    sauvegardes
) {

    const container =
        document.getElementById(
            "backupsContainer"
        );

    if (!container) return;


    if (
        !sauvegardes ||
        sauvegardes.length === 0
    ) {

        container.innerHTML = `

            <div class="text-center text-secondary py-5">

                <i
                    class="fa-solid fa-database fa-2x mb-3"
                ></i>

                <div>
                    Aucune sauvegarde disponible.
                </div>

            </div>

        `;

        return;

    }


    container.innerHTML = "";


    sauvegardes.forEach(
        function (backup) {

            const element =
                document.createElement("div");


            element.className =
                "d-flex align-items-center gap-3 py-3 border-bottom";


            const nom =
                backup.nom_fichier ||
                backup.filename ||
                "Sauvegarde.sqlite3";


            const taille =
                formatTaille(
                    backup.taille
                );


            const date =
                backup.created_at
                    ? formatDate(
                        backup.created_at
                    )
                    : "—";


            const id =
                backup.id;


            element.innerHTML = `

                <!-- ICÔNE -->

                <div
                    class="
                        rounded-2
                        d-flex
                        align-items-center
                        justify-content-center
                        bg-success-subtle
                        text-success
                    "
                    style="
                        width:40px;
                        height:40px;
                        flex-shrink:0;
                    "
                >

                    <i
                        class="fa-solid fa-database"
                    ></i>

                </div>


                <!-- INFORMATIONS -->

                <div class="flex-grow-1">

                    <div
                        class="fw-bold"
                        style="font-size:.8rem;"
                    >
                        ${escapeHTML(nom)}
                    </div>


                    <div
                        class="text-secondary"
                        style="font-size:.7rem;"
                    >

                        ${escapeHTML(taille)}

                        <span class="mx-1">
                            •
                        </span>

                        ${escapeHTML(date)}

                    </div>


                    <div
                        class="mt-1"
                        style="font-size:.65rem;"
                    >

                        <span
                            class="badge bg-success-subtle text-success"
                        >
                            Sauvegarde disponible
                        </span>

                    </div>

                </div>


                <!-- ACTIONS -->

                <div
                    class="d-flex align-items-center gap-1"
                >

                    <!-- RAPPORT PDF -->

                    <button
                        type="button"
                        class="btn btn-sm btn-light text-primary"
                        title="Télécharger le rapport PDF"
                        onclick="telechargerRapportPDF(
                            ${id},
                            '${escapeJS(nom)}'
                        )"
                    >

                        <i
                            class="fa-solid fa-file-pdf"
                        ></i>

                        <span
                            class="d-none d-md-inline ms-1"
                        >
                            Rapport
                        </span>

                    </button>

                </div>

            `;


            container.appendChild(
                element
            );

        }
    );

}


/* =========================================================
   TÉLÉCHARGER RAPPORT PDF
   ========================================================= */

async function telechargerRapportPDF(
    id,
    nomFichier
) {

    const token =
        getAccessToken();


    if (!token) {

        alert(
            "Session expirée. Veuillez vous reconnecter."
        );

        return;

    }


    if (!id) {

        alert(
            "Identifiant de sauvegarde invalide."
        );

        return;

    }


    console.log(
        "Téléchargement rapport PDF :",
        id
    );


    try {

        const response =
            await fetch(
                `${BACKUPS_API}${id}/pdf/`,
                {
                    method: "GET",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }
                }
            );


        console.log(
            "HTTP PDF :",
            response.status
        );


        if (!response.ok) {

            const erreur =
                await lireErreur(response);

            console.error(
                "Erreur PDF :",
                erreur
            );


            alert(
                "Impossible de générer le rapport PDF."
            );

            return;

        }


        /*
         * Récupération du fichier PDF
         */

        const blob =
            await response.blob();


        if (
            !blob ||
            blob.size === 0
        ) {

            alert(
                "Le PDF généré est vide."
            );

            return;

        }


        /*
         * Nom du PDF
         */

        let nomPDF =
            nomFichier ||
            "rapport_sauvegarde.pdf";


        nomPDF =
            nomPDF
                .replace(
                    /\.sqlite3$/i,
                    ""
                )
                .replace(
                    /\.db$/i,
                    ""
                );


        nomPDF +=
            "_rapport.pdf";


        /*
         * Création téléchargement
         */

        const url =
            window.URL.createObjectURL(
                blob
            );


        const lien =
            document.createElement("a");


        lien.href =
            url;


        lien.download =
            nomPDF;


        document.body.appendChild(
            lien
        );


        lien.click();


        lien.remove();


        /*
         * Libérer mémoire
         */

        setTimeout(
            function () {

                window.URL.revokeObjectURL(
                    url
                );

            },
            1000
        );


        console.log(
            "PDF téléchargé :",
            nomPDF
        );

    }
    catch (error) {

        console.error(
            "Erreur téléchargement PDF :",
            error
        );


        alert(
            "Erreur lors du téléchargement du rapport PDF."
        );

    }

}


/* =========================================================
   CRÉER SAUVEGARDE
   ========================================================= */

async function creerSauvegarde() {

    const button =
        document.getElementById(
            "confirmBackup"
        );


    const token =
        getAccessToken();


    if (!token) {

        alert(
            "Session expirée. Veuillez vous reconnecter."
        );

        return;

    }


    if (button) {

        button.disabled = true;


        button.innerHTML = `

            <span
                class="spinner-border spinner-border-sm me-1"
            ></span>

            Création...

        `;

    }


    try {

        const response =
            await fetch(
                CREATE_BACKUP_API,
                {
                    method: "POST",

                    headers:
                        getHeaders(true)
                }
            );


        const result =
            await lireJSON(response);


        console.log(
            "Réponse création sauvegarde :",
            result
        );


        if (!response.ok) {

            console.error(
                "Erreur sauvegarde :",
                result
            );


            alert(
                result.detail ||
                result.error ||
                "Impossible de créer la sauvegarde."
            );

            return;

        }


        alert(
            "Sauvegarde créée avec succès."
        );


        /*
         * Fermer modal
         */

        const modalElement =
            document.getElementById(
                "backupModal"
            );


        if (modalElement) {

            const modal =
                bootstrap.Modal.getInstance(
                    modalElement
                );


            if (modal) {

                modal.hide();

            }

        }


        /*
         * Recharger
         */

        await chargerSauvegardes();

        await chargerJournal();

    }
    catch (error) {

        console.error(
            "Erreur création sauvegarde :",
            error
        );


        alert(
            "Erreur de connexion au serveur."
        );

    }
    finally {

        if (button) {

            button.disabled = false;


            button.innerHTML = `

                <i
                    class="fa-solid fa-database me-1"
                ></i>

                Créer la sauvegarde

            `;

        }

    }

}


/* =========================================================
   MODAL SAUVEGARDE
   ========================================================= */

function ouvrirModalSauvegarde() {

    const modalElement =
        document.getElementById(
            "backupModal"
        );


    if (!modalElement) {

        console.error(
            "backupModal introuvable"
        );

        return;

    }


    const modal =
        new bootstrap.Modal(
            modalElement
        );


    modal.show();

}


/* =========================================================
   JOURNAL
   ========================================================= */

async function chargerJournal() {

    const tbody =
        document.getElementById(
            "logsTableBody"
        );


    if (!tbody) {

        console.error(
            "logsTableBody introuvable"
        );

        return;

    }


    const token =
        getAccessToken();


    if (!token) {

        afficherErreurLogs(
            "Session expirée. Veuillez vous reconnecter."
        );

        return;

    }


    try {

        const response =
            await fetch(
                LOGS_API,
                {
                    method: "GET",
                    headers: getHeaders()
                }
            );


        console.log(
            "HTTP journal :",
            response.status
        );


        if (!response.ok) {

            const erreur =
                await lireErreur(response);

            console.error(
                "Erreur journal :",
                erreur
            );


            afficherErreurLogs(
                "Impossible de charger le journal."
            );

            return;

        }


        const data =
            await response.json();


        const logs =
            Array.isArray(data)
                ? data
                : data.results || [];


        afficherLogs(
            logs
        );


        mettreAJourNombreActions(
            logs
        );

    }
    catch (error) {

        console.error(
            "Erreur journal :",
            error
        );


        afficherErreurLogs(
            "Erreur de connexion au serveur."
        );

    }

}


/* =========================================================
   AFFICHER JOURNAL
   ========================================================= */

function afficherLogs(logs) {

    const tbody =
        document.getElementById(
            "logsTableBody"
        );


    if (!tbody) return;


    if (
        !logs ||
        logs.length === 0
    ) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="5"
                    class="text-center text-secondary py-5"
                >

                    <i
                        class="fa-solid fa-list-check fa-2x mb-3"
                    ></i>

                    <div>
                        Aucune action journalisée.
                    </div>

                </td>

            </tr>

        `;

        return;

    }


    tbody.innerHTML = "";


    logs.forEach(
        function (log) {

            const ligne =
                document.createElement("tr");


            /*
             * UTILISATEUR
             */

            let utilisateur =
                "Système";


            if (log.utilisateur) {

                if (
                    typeof log.utilisateur ===
                    "object"
                ) {

                    utilisateur =
                        log.utilisateur.username ||
                        log.utilisateur.email ||
                        `${log.utilisateur.first_name || ""} ${log.utilisateur.last_name || ""}`.trim() ||
                        "Utilisateur";

                }
                else {

                    utilisateur =
                        log.utilisateur;

                }

            }


            /*
             * ACTION
             */

            const action =
                log.action || "—";


            let actionHTML;


            switch (action) {

                case "CREATE":

                    actionHTML = `
                        <span
                            class="badge bg-success-subtle text-success"
                        >
                            Création
                        </span>
                    `;

                    break;


                case "UPDATE":

                    actionHTML = `
                        <span
                            class="badge bg-primary-subtle text-primary"
                        >
                            Modification
                        </span>
                    `;

                    break;


                case "DELETE":

                    actionHTML = `
                        <span
                            class="badge bg-danger-subtle text-danger"
                        >
                            Suppression
                        </span>
                    `;

                    break;


                case "LOGIN":

                    actionHTML = `
                        <span
                            class="badge bg-success-subtle text-success"
                        >
                            Connexion
                        </span>
                    `;

                    break;


                case "LOGOUT":

                    actionHTML = `
                        <span
                            class="badge bg-secondary-subtle text-secondary"
                        >
                            Déconnexion
                        </span>
                    `;

                    break;


                case "CANCEL":

                    actionHTML = `
                        <span
                            class="badge bg-warning-subtle text-warning"
                        >
                            Annulation
                        </span>
                    `;

                    break;


                default:

                    actionHTML = `
                        <span
                            class="badge bg-secondary"
                        >
                            ${escapeHTML(action)}
                        </span>
                    `;

            }


            /*
             * MODULE
             */

            const module =
                log.modele ||
                log.module ||
                "—";


            /*
             * IP
             */

            const ip =
                log.adresse_ip ||
                log.ip ||
                "—";


            /*
             * DATE
             */

            const date =
                log.created_at ||
                log.date;


            ligne.innerHTML = `

                <td>

                    <div
                        class="d-flex align-items-center gap-2"
                    >

                        <div
                            class="
                                rounded-circle
                                d-flex
                                align-items-center
                                justify-content-center
                                bg-light
                            "
                            style="
                                width:32px;
                                height:32px;
                            "
                        >

                            <i
                                class="
                                    fa-solid
                                    fa-user
                                    text-secondary
                                "
                                style="
                                    font-size:.75rem;
                                "
                            ></i>

                        </div>


                        <strong
                            style="font-size:.78rem;"
                        >
                            ${escapeHTML(
                                utilisateur
                            )}
                        </strong>

                    </div>

                </td>


                <td>
                    ${actionHTML}
                </td>


                <td>

                    <span
                        class="text-secondary"
                        style="font-size:.78rem;"
                    >
                        ${escapeHTML(
                            module
                        )}
                    </span>

                </td>


                <td>

                    <code
                        style="font-size:.72rem;"
                    >
                        ${escapeHTML(ip)}
                    </code>

                </td>


                <td>

                    <span
                        class="text-secondary"
                        style="font-size:.75rem;"
                    >
                        ${formatDate(date)}
                    </span>

                </td>

            `;


            tbody.appendChild(
                ligne
            );

        }
    );

}


/* =========================================================
   STATISTIQUES SAUVEGARDES
   ========================================================= */

function afficherStatistiquesSauvegardes(
    sauvegardes
) {

    const count =
        document.getElementById(
            "backupCount"
        );


    if (count) {

        count.textContent =
            sauvegardes.length;

    }


    const lastBackup =
        document.getElementById(
            "lastBackup"
        );


    if (
        lastBackup &&
        sauvegardes.length > 0
    ) {

        /*
         * On trie pour être certain
         * de prendre la plus récente.
         */

        const triees =
            [...sauvegardes].sort(
                function (a, b) {

                    return new Date(
                        b.created_at
                    ) - new Date(
                        a.created_at
                    );

                }
            );


        lastBackup.textContent =
            formatDate(
                triees[0].created_at
            );

    }
    else if (lastBackup) {

        lastBackup.textContent =
            "Aucune";

    }

}


/* =========================================================
   NOMBRE ACTIONS
   ========================================================= */

function mettreAJourNombreActions(
    logs
) {

    const element =
        document.getElementById(
            "actionsCount"
        );


    if (element) {

        element.textContent =
            logs.length;

    }

}


/* =========================================================
   CHARGEMENT VISUEL
   ========================================================= */

function afficherChargementSauvegardes() {

    const container =
        document.getElementById(
            "backupsContainer"
        );


    if (!container) return;


    container.innerHTML = `

        <div
            class="text-center text-secondary py-5"
        >

            <div
                class="spinner-border spinner-border-sm mb-2"
            ></div>

            <div>
                Chargement des sauvegardes...
            </div>

        </div>

    `;

}


/* =========================================================
   ERREUR SAUVEGARDES
   ========================================================= */

function afficherErreurSauvegardes(
    message
) {

    const container =
        document.getElementById(
            "backupsContainer"
        );


    if (!container) return;


    container.innerHTML = `

        <div
            class="text-center text-danger py-5"
        >

            <i
                class="fa-solid fa-triangle-exclamation fa-2x mb-3"
            ></i>

            <div>
                ${escapeHTML(message)}
            </div>

        </div>

    `;

}


/* =========================================================
   ERREUR JOURNAL
   ========================================================= */

function afficherErreurLogs(
    message
) {

    const tbody =
        document.getElementById(
            "logsTableBody"
        );


    if (!tbody) return;


    tbody.innerHTML = `

        <tr>

            <td
                colspan="5"
                class="text-center text-danger py-5"
            >

                <i
                    class="
                        fa-solid
                        fa-triangle-exclamation
                        fa-2x
                        mb-3
                    "
                ></i>

                <div>
                    ${escapeHTML(message)}
                </div>

            </td>

        </tr>

    `;

}


/* =========================================================
   LIRE ERREUR
   ========================================================= */

async function lireErreur(
    response
) {

    try {

        const text =
            await response.text();


        if (!text) {

            return "Erreur inconnue";

        }


        try {

            return JSON.parse(text);

        }
        catch {

            return text;

        }

    }
    catch {

        return "Erreur inconnue";

    }

}


/* =========================================================
   LIRE JSON
   ========================================================= */

async function lireJSON(
    response
) {

    try {

        const text =
            await response.text();


        if (!text) {

            return {};

        }


        return JSON.parse(text);

    }
    catch {

        return {};

    }

}


/* =========================================================
   FORMAT TAILLE
   ========================================================= */

function formatTaille(
    taille
) {

    const bytes =
        Number(taille || 0);


    if (bytes === 0) {

        return "0 Ko";

    }


    if (bytes < 1024) {

        return `${bytes} octets`;

    }


    if (bytes < 1024 * 1024) {

        return `${(
            bytes / 1024
        ).toFixed(1)} Ko`;

    }


    if (bytes < 1024 * 1024 * 1024) {

        return `${(
            bytes /
            (1024 * 1024)
        ).toFixed(2)} Mo`;

    }


    return `${(
        bytes /
        (1024 * 1024 * 1024)
    ).toFixed(2)} Go`;

}


/* =========================================================
   FORMAT DATE
   ========================================================= */

function formatDate(
    dateString
) {

    if (!dateString) {

        return "—";

    }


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


/* =========================================================
   ESCAPE JS
   ========================================================= */

function escapeJS(
    value
) {

    return String(
        value || ""
    )
        .replace(
            /\\/g,
            "\\\\"
        )
        .replace(
            /'/g,
            "\\'"
        )
        .replace(
            /"/g,
            '\\"'
        )
        .replace(
            /\n/g,
            "\\n"
        )
        .replace(
            /\r/g,
            "\\r"
        );

}