// =====================================================
// CLIENTS.JS
// =====================================================

// =====================================================
// API
// =====================================================

const API_CLIENTS = "/api/customers/customers/";
const API_CLIENT_DETAIL = "/api/customers/";

let clients = [];


// =====================================================
// HEADERS JWT
// =====================================================

function getHeaders() {

    const token =
        localStorage.getItem("access_token");

    return {
        "Content-Type": "application/json",

        ...(token && {
            "Authorization":
                "Bearer " + token
        })
    };
}


// =====================================================
// CHARGER LES CLIENTS
// =====================================================

async function loadClients() {

    const tbody =
        document.getElementById(
            "clientsTableBody"
        );

    if (!tbody) {
        return;
    }

    tbody.innerHTML = `
        <tr>
            <td
                colspan="7"
                class="text-center py-5 text-secondary"
            >
                <div
                    class="spinner-border spinner-border-sm me-2"
                ></div>

                Chargement des clients...
            </td>
        </tr>
    `;

    try {

        const response =
            await fetch(
                API_CLIENTS,
                {
                    method: "GET",
                    headers: getHeaders()
                }
            );

        const text =
            await response.text();

        let data = {};

        try {

            data =
                text
                    ? JSON.parse(text)
                    : {};

        } catch (error) {

            console.error(
                "Réponse non JSON :",
                text
            );

            afficherErreur(
                "Le serveur a retourné une réponse invalide."
            );

            return;
        }


        if (!response.ok) {

            console.error(
                "Erreur API clients :",
                data
            );

            afficherErreur(
                formaterErreurAPI(data)
            );

            return;
        }


        // DRF avec pagination
        if (
            data &&
            Array.isArray(data.results)
        ) {

            clients =
                data.results;

        }

        // API sans pagination
        else if (
            Array.isArray(data)
        ) {

            clients =
                data;

        }

        else {

            clients = [];

        }


        console.log(
            "✅ Clients chargés :",
            clients
        );


        appliquerFiltres();

        mettreAJourStatistiques();

    } catch (error) {

        console.error(
            "❌ Erreur chargement clients :",
            error
        );

        afficherErreur(
            "Impossible de contacter le serveur."
        );
    }
}


// =====================================================
// AFFICHER LES CLIENTS
// =====================================================

function afficherClients(liste) {

    const tbody =
        document.getElementById(
            "clientsTableBody"
        );

    if (!tbody) {
        return;
    }


    tbody.innerHTML = "";


    if (!liste.length) {

        tbody.innerHTML = `
            <tr>

                <td
                    colspan="7"
                    class="text-center py-5 text-secondary"
                >

                    <i
                        class="fa-solid fa-users-slash fa-2x mb-3"
                    ></i>

                    <div class="fw-semibold">
                        Aucun client trouvé
                    </div>

                    <small>
                        Aucun client ne correspond à votre recherche.
                    </small>

                </td>

            </tr>
        `;

        return;
    }


    liste.forEach(function (client) {

        const tr =
            document.createElement("tr");


        const actif =
            client.actif === true;


        const nom =
            client.nom || "Sans nom";


        const initiales =
            obtenirInitiales(nom);


        tr.innerHTML = `

            <!-- CLIENT -->

            <td>

                <div
                    class="d-flex align-items-center gap-2"
                >

                    <div
                        class="sp-icon-primary
                               rounded-2
                               d-flex
                               align-items-center
                               justify-content-center
                               fw-bold"
                        style="
                            width:36px;
                            height:36px;
                            font-size:.7rem;
                            flex-shrink:0;
                        "
                    >
                        ${escapeHtml(initiales)}
                    </div>


                    <div>

                        <div
                            class="fw-semibold"
                        >
                            ${escapeHtml(nom)}
                        </div>

                        <small
                            class="text-secondary"
                        >
                            Client #${client.id}
                        </small>

                    </div>

                </div>

            </td>


            <!-- TELEPHONE -->

            <td>

                ${
                    client.telephone
                        ? escapeHtml(
                            client.telephone
                        )
                        : "—"
                }

            </td>


            <!-- EMAIL -->

            <td>

                ${
                    client.email
                        ? escapeHtml(
                            client.email
                        )
                        : "—"
                }

            </td>


            <!-- ADRESSE -->

            <td>

                ${
                    client.adresse
                        ? escapeHtml(
                            client.adresse
                        )
                        : "—"
                }

            </td>


            <!-- VILLE -->

            <td>

                ${
                    client.ville
                        ? escapeHtml(
                            client.ville
                        )
                        : "—"
                }

            </td>


            <!-- STATUT -->

            <td>

                ${
                    actif
                        ? `
                            <span
                                class="badge bg-success"
                            >
                                <i
                                    class="fa-solid fa-check me-1"
                                ></i>
                                Actif
                            </span>
                        `
                        : `
                            <span
                                class="badge bg-secondary"
                            >
                                <i
                                    class="fa-solid fa-user-slash me-1"
                                ></i>
                                Inactif
                            </span>
                        `
                }

            </td>


            <!-- ACTIONS -->

            <td class="text-end text-nowrap">


                <!-- VOIR -->

                <button
                    type="button"
                    class="btn btn-sm btn-light"
                    title="Voir le client"
                    onclick="voirClient(${client.id})"
                >
                    <i
                        class="fa-solid fa-eye"
                    ></i>
                </button>


                <!-- MODIFIER -->

                <button
                    type="button"
                    class="btn btn-sm btn-light"
                    title="Modifier"
                    onclick="modifierClient(${client.id})"
                >
                    <i
                        class="fa-solid fa-pen"
                    ></i>
                </button>


                <!-- DESACTIVER -->

                ${
                    actif
                        ? `
                            <button
                                type="button"
                                class="btn btn-sm btn-light text-warning"
                                title="Désactiver"
                                onclick="desactiverClient(${client.id})"
                            >
                                <i
                                    class="fa-solid fa-user-slash"
                                ></i>
                            </button>
                        `
                        : `
                            <button
                                type="button"
                                class="btn btn-sm btn-light text-success"
                                title="Client déjà inactif"
                                disabled
                            >
                                <i
                                    class="fa-solid fa-user-slash"
                                ></i>
                            </button>
                        `
                }

            </td>

        `;


        tbody.appendChild(tr);

    });
}


// =====================================================
// STATISTIQUES
// =====================================================

function mettreAJourStatistiques() {

    const totalElement =
        document.getElementById(
            "totalClients"
        );

    const actifsElement =
        document.getElementById(
            "clientsActifs"
        );

    const inactifsElement =
        document.getElementById(
            "clientsInactifs"
        );

    const nouveauxElement =
        document.getElementById(
            "nouveauxClients"
        );


    const total =
        clients.length;


    const actifs =
        clients.filter(
            function (client) {

                return client.actif === true;

            }
        ).length;


    const inactifs =
        clients.filter(
            function (client) {

                return client.actif === false;

            }
        ).length;


    // Nouveaux clients du mois
    const maintenant =
        new Date();


    const moisActuel =
        maintenant.getMonth();


    const anneeActuelle =
        maintenant.getFullYear();


    const nouveaux =
        clients.filter(
            function (client) {

                if (!client.created_at) {
                    return false;
                }


                const date =
                    new Date(
                        client.created_at
                    );


                return (
                    date.getMonth() ===
                    moisActuel
                    &&
                    date.getFullYear() ===
                    anneeActuelle
                );

            }
        ).length;


    if (totalElement) {

        totalElement.innerText =
            total;

    }


    if (actifsElement) {

        actifsElement.innerText =
            actifs;

    }


    if (inactifsElement) {

        inactifsElement.innerText =
            inactifs;

    }


    if (nouveauxElement) {

        nouveauxElement.innerText =
            nouveaux;

    }
}


// =====================================================
// RECHERCHE + FILTRE
// =====================================================

function appliquerFiltres() {

    const searchInput =
        document.getElementById(
            "searchClient"
        );


    const filtre =
        document.getElementById(
            "filtreStatutClient"
        );


    const recherche =
        searchInput
            ? searchInput.value
                .toLowerCase()
                .trim()
            : "";


    const statut =
        filtre
            ? filtre.value
            : "TOUS";


    let resultat =
        clients.filter(
            function (client) {

                const texte =
                    [
                        client.nom,
                        client.telephone,
                        client.email,
                        client.adresse,
                        client.ville
                    ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();


                const correspondRecherche =
                    !recherche ||
                    texte.includes(
                        recherche
                    );


                let correspondStatut =
                    true;


                if (
                    statut === "ACTIFS"
                ) {

                    correspondStatut =
                        client.actif === true;

                }


                if (
                    statut === "INACTIFS"
                ) {

                    correspondStatut =
                        client.actif === false;

                }


                return (
                    correspondRecherche &&
                    correspondStatut
                );

            }
        );


    afficherClients(
        resultat
    );
}


// =====================================================
// NOUVEAU CLIENT
// =====================================================

function ouvrirNouveauClient() {

    const form =
        document.getElementById(
            "clientForm"
        );


    if (form) {

        form.reset();

    }


    document.getElementById(
        "clientId"
    ).value = "";


    document.getElementById(
        "clientNom"
    ).value = "";


    document.getElementById(
        "clientTelephone"
    ).value = "";


    document.getElementById(
        "clientEmail"
    ).value = "";


    document.getElementById(
        "clientAdresse"
    ).value = "";


    document.getElementById(
        "clientVille"
    ).value = "";


    document.getElementById(
        "clientActif"
    ).checked = true;


    document.getElementById(
        "clientModalTitle"
    ).innerText =
        "Nouveau client";


    const modalElement =
        document.getElementById(
            "clientModal"
        );


    const modal =
        bootstrap.Modal.getOrCreateInstance(
            modalElement
        );


    modal.show();
}


// =====================================================
// MODIFIER CLIENT
// =====================================================

async function modifierClient(id) {

    try {

        const response =
            await fetch(
                `${API_CLIENT_DETAIL}${id}/`,
                {
                    method: "GET",
                    headers: getHeaders()
                }
            );


        const text =
            await response.text();


        let data = {};


        try {

            data =
                text
                    ? JSON.parse(text)
                    : {};

        } catch (error) {

            throw new Error(
                "Réponse invalide du serveur."
            );

        }


        if (!response.ok) {

            throw new Error(
                formaterErreurAPI(data)
            );

        }


        document.getElementById(
            "clientId"
        ).value =
            data.id;


        document.getElementById(
            "clientNom"
        ).value =
            data.nom || "";


        document.getElementById(
            "clientTelephone"
        ).value =
            data.telephone || "";


        document.getElementById(
            "clientEmail"
        ).value =
            data.email || "";


        document.getElementById(
            "clientAdresse"
        ).value =
            data.adresse || "";


        document.getElementById(
            "clientVille"
        ).value =
            data.ville || "";


        document.getElementById(
            "clientActif"
        ).checked =
            data.actif === true;


        document.getElementById(
            "clientModalTitle"
        ).innerText =
            "Modifier le client";


        const modalElement =
            document.getElementById(
                "clientModal"
            );


        const modal =
            bootstrap.Modal.getOrCreateInstance(
                modalElement
            );


        modal.show();

    } catch (error) {

        console.error(
            "❌ Erreur modification :",
            error
        );


        afficherMessage(
            error.message ||
            "Impossible de charger le client.",
            "danger"
        );
    }
}


// =====================================================
// ENREGISTRER CLIENT
// =====================================================

async function enregistrerClient(
    event
) {

    event.preventDefault();


    const id =
        document.getElementById(
            "clientId"
        ).value;


    const nom =
        document.getElementById(
            "clientNom"
        ).value.trim();


    const telephone =
        document.getElementById(
            "clientTelephone"
        ).value.trim();


    const email =
        document.getElementById(
            "clientEmail"
        ).value.trim();


    const adresse =
        document.getElementById(
            "clientAdresse"
        ).value.trim();


    const ville =
        document.getElementById(
            "clientVille"
        ).value.trim();


    const actif =
        document.getElementById(
            "clientActif"
        ).checked;


    if (!nom) {

        afficherMessage(
            "Le nom du client est obligatoire.",
            "danger"
        );

        return;
    }


    const payload = {

        nom:
            nom,

        telephone:
            telephone || null,

        email:
            email || null,

        adresse:
            adresse || null,

        ville:
            ville || null,

        actif:
            actif

    };


    const url =
        id
            ? `${API_CLIENT_DETAIL}${id}/update/`
            : API_CLIENTS;


    const method =
        id
            ? "PUT"
            : "POST";


    const bouton =
        document.getElementById(
            "btnEnregistrerClient"
        );


    if (bouton) {

        bouton.disabled = true;

        bouton.innerHTML = `
            <span
                class="spinner-border
                       spinner-border-sm
                       me-1"
            ></span>

            Enregistrement...
        `;
    }


    try {

        const response =
            await fetch(
                url,
                {
                    method:
                        method,

                    headers:
                        getHeaders(),

                    body:
                        JSON.stringify(
                            payload
                        )
                }
            );


        const text =
            await response.text();


        let data = {};


        try {

            data =
                text
                    ? JSON.parse(text)
                    : {};

        } catch (error) {

            console.error(
                "Réponse non JSON :",
                text
            );

        }


        if (!response.ok) {

            console.error(
                "Erreur API :",
                data
            );


            afficherMessage(
                formaterErreurAPI(data),
                "danger"
            );

            return;
        }


        afficherMessage(
            id
                ? "Client modifié avec succès."
                : "Client créé avec succès.",
            "success"
        );


        const modalElement =
            document.getElementById(
                "clientModal"
            );


        const modal =
            bootstrap.Modal.getInstance(
                modalElement
            );


        if (modal) {

            modal.hide();

        }


        await loadClients();

    } catch (error) {

        console.error(
            "❌ Erreur enregistrement :",
            error
        );


        afficherMessage(
            "Erreur de connexion au serveur.",
            "danger"
        );

    } finally {

        if (bouton) {

            bouton.disabled = false;

            bouton.innerHTML = `
                <i
                    class="fa-solid fa-save me-1"
                ></i>

                Enregistrer
            `;
        }
    }
}


// =====================================================
// VOIR DÉTAIL CLIENT
// =====================================================

async function voirClient(id) {

    const modalElement =
        document.getElementById(
            "clientDetailModal"
        );


    const content =
        document.getElementById(
            "clientDetailContent"
        );


    if (!modalElement || !content) {

        console.error(
            "Modal détail client introuvable."
        );

        return;
    }


    content.innerHTML = `
        <div class="text-center py-4">

            <div
                class="spinner-border"
            ></div>

            <div class="mt-2 text-secondary">
                Chargement...
            </div>

        </div>
    `;


    const modal =
        bootstrap.Modal.getOrCreateInstance(
            modalElement
        );


    modal.show();


    try {

        const response =
            await fetch(
                `${API_CLIENT_DETAIL}${id}/`,
                {
                    method: "GET",
                    headers: getHeaders()
                }
            );


        const text =
            await response.text();


        let data = {};


        try {

            data =
                text
                    ? JSON.parse(text)
                    : {};

        } catch (error) {

            throw new Error(
                "Réponse invalide du serveur."
            );

        }


        if (!response.ok) {

            throw new Error(
                formaterErreurAPI(data)
            );

        }


        afficherDetailClient(
            data
        );

    } catch (error) {

        console.error(
            "❌ Erreur détail client :",
            error
        );


        content.innerHTML = `
            <div
                class="alert alert-danger"
            >
                ${escapeHtml(
                    error.message ||
                    "Impossible de charger le client."
                )}
            </div>
        `;
    }
}


// =====================================================
// AFFICHER DÉTAIL
// =====================================================

function afficherDetailClient(
    client
) {

    const content =
        document.getElementById(
            "clientDetailContent"
        );


    if (!content) {
        return;
    }


    const actif =
        client.actif === true;


    const statut =
        actif
            ? `
                <span class="badge bg-success">
                    <i
                        class="fa-solid fa-check me-1"
                    ></i>
                    Actif
                </span>
            `
            : `
                <span class="badge bg-secondary">
                    <i
                        class="fa-solid fa-user-slash me-1"
                    ></i>
                    Inactif
                </span>
            `;


    content.innerHTML = `

        <div
            class="d-flex
                   align-items-center
                   gap-3
                   mb-4"
        >

            <div
                class="sp-icon-primary
                       rounded-circle
                       d-flex
                       align-items-center
                       justify-content-center
                       fw-bold"
                style="
                    width:60px;
                    height:60px;
                    font-size:1.1rem;
                "
            >
                ${escapeHtml(
                    obtenirInitiales(
                        client.nom
                    )
                )}
            </div>


            <div>

                <h5 class="mb-1">
                    ${escapeHtml(
                        client.nom ||
                        "Sans nom"
                    )}
                </h5>

                <div class="text-secondary">
                    Client #${client.id}
                </div>

            </div>

        </div>


        <div class="row g-3">


            <div class="col-12">

                <div class="border rounded p-3">

                    <div
                        class="text-secondary small mb-1"
                    >
                        Téléphone
                    </div>

                    <div class="fw-semibold">

                        ${
                            client.telephone
                                ? escapeHtml(
                                    client.telephone
                                )
                                : "—"
                        }

                    </div>

                </div>

            </div>


            <div class="col-12">

                <div class="border rounded p-3">

                    <div
                        class="text-secondary small mb-1"
                    >
                        Email
                    </div>

                    <div class="fw-semibold">

                        ${
                            client.email
                                ? escapeHtml(
                                    client.email
                                )
                                : "—"
                        }

                    </div>

                </div>

            </div>


            <div class="col-md-6">

                <div class="border rounded p-3">

                    <div
                        class="text-secondary small mb-1"
                    >
                        Adresse
                    </div>

                    <div class="fw-semibold">

                        ${
                            client.adresse
                                ? escapeHtml(
                                    client.adresse
                                )
                                : "—"
                        }

                    </div>

                </div>

            </div>


            <div class="col-md-6">

                <div class="border rounded p-3">

                    <div
                        class="text-secondary small mb-1"
                    >
                        Ville
                    </div>

                    <div class="fw-semibold">

                        ${
                            client.ville
                                ? escapeHtml(
                                    client.ville
                                )
                                : "—"
                        }

                    </div>

                </div>

            </div>


            <div class="col-12">

                <div class="border rounded p-3">

                    <div
                        class="text-secondary small mb-2"
                    >
                        Statut
                    </div>

                    ${statut}

                </div>

            </div>


        </div>
    `;
}


// =====================================================
// DÉSACTIVER CLIENT
// =====================================================

async function desactiverClient(
    id
) {

    const client =
        clients.find(
            function (c) {

                return Number(c.id) ===
                    Number(id);

            }
        );


    if (!client) {

        afficherMessage(
            "Client introuvable.",
            "danger"
        );

        return;
    }


    if (!client.actif) {

        afficherMessage(
            "Ce client est déjà inactif.",
            "warning"
        );

        return;
    }


    const confirmation =
        confirm(
            `Voulez-vous désactiver le client "${client.nom}" ?`
        );


    if (!confirmation) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_CLIENT_DETAIL}${id}/delete/`,
                {
                    method: "DELETE",
                    headers: getHeaders()
                }
            );


        const text =
            await response.text();


        let data = {};


        try {

            data =
                text
                    ? JSON.parse(text)
                    : {};

        } catch (error) {

            console.error(
                "Réponse non JSON :",
                text
            );

        }


        if (!response.ok) {

            console.error(
                "Erreur désactivation :",
                data
            );


            afficherMessage(
                formaterErreurAPI(data),
                "danger"
            );

            return;
        }


        afficherMessage(
            "Client désactivé avec succès.",
            "success"
        );


        await loadClients();

    } catch (error) {

        console.error(
            "❌ Erreur désactivation :",
            error
        );


        afficherMessage(
            "Impossible de contacter le serveur.",
            "danger"
        );
    }
}


// =====================================================
// MESSAGE
// =====================================================

function afficherMessage(
    message,
    type = "success"
) {

    const container =
        document.getElementById(
            "messageContainer"
        );


    if (!container) {
        return;
    }


    container.innerHTML = `

        <div
            class="alert alert-${type}
                   alert-dismissible
                   fade show"
            role="alert"
        >

            ${escapeHtml(message)}

            <button
                type="button"
                class="btn-close"
                data-bs-dismiss="alert"
            ></button>

        </div>
    `;


    setTimeout(
        function () {

            const alert =
                container.querySelector(
                    ".alert"
                );


            if (alert) {

                const instance =
                    bootstrap.Alert.getOrCreateInstance(
                        alert
                    );

                instance.close();

            }

        },
        4000
    );
}


// =====================================================
// ERREUR TABLE
// =====================================================

function afficherErreur(
    message
) {

    const tbody =
        document.getElementById(
            "clientsTableBody"
        );


    if (!tbody) {
        return;
    }


    tbody.innerHTML = `

        <tr>

            <td
                colspan="7"
                class="text-center
                       text-danger
                       py-5"
            >

                <i
                    class="fa-solid
                           fa-circle-exclamation
                           fa-2x
                           mb-2"
                ></i>

                <div class="fw-semibold">

                    ${escapeHtml(
                        message
                    )}

                </div>

            </td>

        </tr>

    `;
}


// =====================================================
// FORMAT ERREUR API
// =====================================================

function formaterErreurAPI(
    error
) {

    if (!error) {

        return "Une erreur est survenue.";

    }


    if (error.detail) {

        return String(
            error.detail
        );

    }


    const messages = [];


    Object.keys(error).forEach(
        function (cle) {

            const valeur =
                error[cle];


            if (Array.isArray(valeur)) {

                messages.push(
                    cle +
                    " : " +
                    valeur.join(", ")
                );

            }

            else if (
                typeof valeur ===
                "string"
            ) {

                messages.push(
                    cle +
                    " : " +
                    valeur
                );

            }

            else if (
                typeof valeur ===
                "object" &&
                valeur !== null
            ) {

                messages.push(
                    cle +
                    " : " +
                    JSON.stringify(
                        valeur
                    )
                );

            }

        }
    );


    if (messages.length) {

        return messages.join(
            " | "
        );

    }


    return "Une erreur est survenue.";
}


// =====================================================
// INITIALES
// =====================================================

function obtenirInitiales(
    nom
) {

    if (!nom) {
        return "?";
    }


    const mots =
        String(nom)
            .trim()
            .split(/\s+/);


    if (mots.length === 1) {

        return mots[0]
            .substring(0, 2)
            .toUpperCase();

    }


    return (
        mots[0][0] +
        mots[1][0]
    ).toUpperCase();
}


// =====================================================
// ESCAPE HTML
// =====================================================

function escapeHtml(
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


// =====================================================
// INITIALISATION
// =====================================================

document.addEventListener(
    "DOMContentLoaded",
    async function () {

        console.log(
            "🚀 clients.js chargé"
        );


        // ---------------------------------------------
        // Charger les clients
        // ---------------------------------------------

        await loadClients();


        // ---------------------------------------------
        // Bouton nouveau client
        // ---------------------------------------------

        const boutonNouveau =
            document.getElementById(
                "btnNouveauClient"
            );


        if (boutonNouveau) {

            boutonNouveau.addEventListener(
                "click",
                ouvrirNouveauClient
            );

        }


        // ---------------------------------------------
        // Formulaire
        // ---------------------------------------------

        const form =
            document.getElementById(
                "clientForm"
            );


        if (form) {

            form.addEventListener(
                "submit",
                enregistrerClient
            );

        }


        // ---------------------------------------------
        // Recherche
        // ---------------------------------------------

        const search =
            document.getElementById(
                "searchClient"
            );


        if (search) {

            search.addEventListener(
                "input",
                appliquerFiltres
            );

        }


        // ---------------------------------------------
        // Filtre statut
        // ---------------------------------------------

        const filtre =
            document.getElementById(
                "filtreStatutClient"
            );


        if (filtre) {

            filtre.addEventListener(
                "change",
                appliquerFiltres
            );

        }

    }
);