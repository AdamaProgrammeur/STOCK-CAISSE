// =====================================================
// ACHATS.JS
// =====================================================

const API_ACHATS = "/api/purchases/achats/";
const API_FOURNISSEURS = "/api/purchases/";

const API_PRODUITS = "/api/products/";

let achats = [];
let fournisseurs = [];
let produits = [];
let lignesAchat = [];


// =====================================================
// JWT
// =====================================================

function headers() {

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
// CHARGER ACHATS
// =====================================================

async function loadAchats() {

    const tbody =
        document.getElementById(
            "achatsTableBody"
        );

    if (!tbody) {
        return;
    }

    tbody.innerHTML = `
        <tr>
            <td colspan="6"
                class="text-center py-5 text-secondary">

                <div class="spinner-border spinner-border-sm me-2"></div>

                Chargement...

            </td>
        </tr>
    `;

    try {

        const response =
            await fetch(
                API_ACHATS,
                {
                    method: "GET",
                    headers: headers()
                }
            );

        const text =
            await response.text();

        let data = {};

        try {
            data = JSON.parse(text);
        } catch (e) {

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

            afficherErreur(
                formaterErreurAPI(data)
            );

            return;
        }


        if (Array.isArray(data)) {

            achats = data;

        } else if (
            data &&
            Array.isArray(data.results)
        ) {

            achats = data.results;

        } else {

            achats = [];

        }


        console.log(
            "✅ Achats :",
            achats
        );


        afficherAchats(achats);

        mettreAJourStatistiques();

    } catch (error) {

        console.error(
            "❌ Erreur chargement achats :",
            error
        );

        afficherErreur(
            "Impossible de contacter le serveur."
        );
    }
}


// =====================================================
// AFFICHER ACHATS
// =====================================================

function afficherAchats(liste) {

    const tbody =
        document.getElementById(
            "achatsTableBody"
        );

    if (!tbody) {
        return;
    }

    tbody.innerHTML = "";


    if (!liste.length) {

        tbody.innerHTML = `
            <tr>

                <td
                    colspan="6"
                    class="text-center py-5 text-secondary"
                >

                    <i class="fa-solid fa-cart-shopping fa-2x mb-2"></i>

                    <div class="fw-semibold">
                        Aucun achat
                    </div>

                    <small>
                        Aucun achat n'est enregistré.
                    </small>

                </td>

            </tr>
        `;

        return;
    }


    liste.forEach(function (achat) {

        const tr =
            document.createElement("tr");


        const statut =
            achat.statut || "INCONNU";


        tr.innerHTML = `

            <td class="fw-semibold">
                ${escapeHtml(
                    achat.numero || "—"
                )}
            </td>


            <td>
                ${escapeHtml(
                    achat.fournisseur_nom || "—"
                )}
            </td>


            <td>
                ${
                    achat.date_achat
                        ? formatDate(
                            achat.date_achat
                        )
                        : "—"
                }
            </td>


            <td class="fw-semibold">

                ${formatMoney(
                    achat.montant_total || 0
                )}

                F

            </td>


            <td>

                ${badgeStatut(statut)}

            </td>


            <td class="text-end text-nowrap">

                <!-- VOIR -->

                <button
                    type="button"
                    class="btn btn-sm btn-light"
                    title="Voir"
                    onclick="voirAchat(${achat.id})"
                >

                    <i class="fa-solid fa-eye"></i>

                </button>


                <!-- MODIFIER -->

                <button
                    type="button"
                    class="btn btn-sm btn-light"
                    title="Modifier"
                    onclick="modifierAchat(${achat.id})"
                >

                    <i class="fa-solid fa-pen"></i>

                </button>


            </td>

        `;


        tbody.appendChild(tr);

    });

}


// =====================================================
// STATISTIQUES
// =====================================================

function mettreAJourStatistiques() {

    const nombre =
        document.getElementById(
            "nombreAchats"
        );

    const badge =
        document.getElementById(
            "nombreAchatsBadge"
        );

    const total =
        document.getElementById(
            "totalAchats"
        );

    const attente =
        document.getElementById(
            "achatsEnAttente"
        );


    const nombreAchats =
        achats.length;


    let totalAchats = 0;


    let achatsAttente = 0;


    achats.forEach(function (achat) {

        totalAchats +=
            Number(
                achat.montant_total || 0
            );


        if (
            achat.statut ===
            "EN_ATTENTE"
        ) {

            achatsAttente++;

        }

    });


    if (nombre) {

        nombre.innerText =
            nombreAchats;

    }


    if (badge) {

        badge.innerText =
            nombreAchats;

    }


    if (total) {

        total.innerText =
            formatMoney(totalAchats) +
            " F";

    }


    if (attente) {

        attente.innerText =
            achatsAttente;

    }

}


// =====================================================
// CHARGER FOURNISSEURS
// =====================================================

async function loadFournisseursAchat() {

    try {

        const response =
            await fetch(
                API_FOURNISSEURS,
                {
                    method: "GET",
                    headers: headers()
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            console.error(
                "Erreur fournisseurs :",
                data
            );

            return;
        }


        if (Array.isArray(data)) {

            fournisseurs = data;

        } else {

            fournisseurs =
                data.results || [];

        }


        remplirSelectFournisseurs();

    } catch (error) {

        console.error(
            "Erreur chargement fournisseurs :",
            error
        );

    }

}


// =====================================================
// SELECT FOURNISSEURS
// =====================================================

function remplirSelectFournisseurs() {

    const select =
        document.getElementById(
            "fournisseurAchat"
        );

    if (!select) {
        return;
    }


    select.innerHTML = `
        <option value="">
            Sélectionner un fournisseur
        </option>
    `;


    fournisseurs.forEach(function (f) {

        const option =
            document.createElement("option");


        option.value =
            f.id;


        option.textContent =
            f.nom;


        select.appendChild(option);

    });

}


// =====================================================
// CHARGER PRODUITS
// =====================================================

async function loadProduitsAchat() {

    try {

        const response =
            await fetch(
                API_PRODUITS,
                {
                    method: "GET",
                    headers: headers()
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            console.error(
                "Erreur produits :",
                data
            );

            return;
        }


        if (Array.isArray(data)) {

            produits = data;

        } else {

            produits =
                data.results || [];

        }


        console.log(
            "✅ Produits chargés :",
            produits
        );

    } catch (error) {

        console.error(
            "❌ Erreur produits :",
            error
        );

    }

}


// =====================================================
// NOUVEL ACHAT
// =====================================================

function ouvrirNouvelAchat() {

    const form =
        document.getElementById(
            "achatForm"
        );


    if (form) {
        form.reset();
    }


    document.getElementById(
        "achatId"
    ).value = "";


    document.getElementById(
        "achatModalTitle"
    ).innerText =
        "Nouvel achat";


    lignesAchat = [];


    ajouterLigneAchat();


    const modalElement =
        document.getElementById(
            "achatModal"
        );


    const modal =
        bootstrap.Modal.getOrCreateInstance(
            modalElement
        );


    modal.show();

}


// =====================================================
// AJOUTER LIGNE
// =====================================================

function ajouterLigneAchat(
    ligne = null
) {

    const index =
        lignesAchat.length;


    lignesAchat.push({

        id: ligne
            ? ligne.id
            : null,

        produit:
            ligne
                ? Number(ligne.produit)
                : "",

        quantite:
            ligne
                ? Number(ligne.quantite)
                : 1,

        prix_achat:
            ligne
                ? Number(ligne.prix_achat)
                : 0

    });


    afficherLignesAchat();

}


// =====================================================
// AFFICHER LIGNES
// =====================================================

function afficherLignesAchat() {

    const tbody =
        document.getElementById(
            "lignesAchatBody"
        );


    if (!tbody) {
        return;
    }


    tbody.innerHTML = "";


    lignesAchat.forEach(
        function (ligne, index) {


            const tr =
                document.createElement("tr");


            tr.innerHTML = `

                <td>

                    <select
                        class="form-select produit-select"
                        onchange="changerProduitLigne(
                            ${index},
                            this.value
                        )"
                    >

                        <option value="">
                            Sélectionner un produit
                        </option>

                        ${produits.map(
                            function (p) {

                                return `
                                    <option
                                        value="${p.id}"
                                        ${
                                            Number(
                                                ligne.produit
                                            ) ===
                                            Number(
                                                p.id
                                            )
                                                ? "selected"
                                                : ""
                                        }
                                    >
                                        ${escapeHtml(
                                            p.nom
                                        )}
                                    </option>
                                `;

                            }
                        ).join("")}

                    </select>

                </td>


                <td>

                    <input
                        type="number"
                        min="1"
                        class="form-control"
                        value="${ligne.quantite}"
                        onchange="changerQuantiteLigne(
                            ${index},
                            this.value
                        )"
                    >

                </td>


                <td>

                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        class="form-control"
                        value="${ligne.prix_achat}"
                        onchange="changerPrixLigne(
                            ${index},
                            this.value
                        )"
                    >

                </td>


                <td class="fw-semibold">

                    ${formatMoney(
                        Number(ligne.quantite || 0)
                        *
                        Number(ligne.prix_achat || 0)
                    )}

                    F

                </td>


                <td class="text-center">

                    <button
                        type="button"
                        class="btn btn-sm btn-light text-danger"
                        onclick="supprimerLigneAchat(
                            ${index}
                        )"
                    >

                        <i class="fa-solid fa-trash"></i>

                    </button>

                </td>

            `;


            tbody.appendChild(tr);

        }
    );


    calculerTotalAchat();

}


// =====================================================
// CHANGEMENT PRODUIT
// =====================================================

function changerProduitLigne(
    index,
    value
) {

    lignesAchat[index].produit =
        Number(value);


    const produit =
        produits.find(
            function (p) {

                return Number(p.id) ===
                    Number(value);

            }
        );


    if (
        produit &&
        produit.prix_achat !== undefined
    ) {

        lignesAchat[index].prix_achat =
            Number(
                produit.prix_achat
            );

    }


    afficherLignesAchat();

}


// =====================================================
// QUANTITE
// =====================================================

function changerQuantiteLigne(
    index,
    value
) {

    lignesAchat[index].quantite =
        Number(value) || 1;


    afficherLignesAchat();

}


// =====================================================
// PRIX
// =====================================================

function changerPrixLigne(
    index,
    value
) {

    lignesAchat[index].prix_achat =
        Number(value) || 0;


    afficherLignesAchat();

}


// =====================================================
// SUPPRIMER LIGNE
// =====================================================

function supprimerLigneAchat(index) {

    lignesAchat.splice(
        index,
        1
    );


    if (!lignesAchat.length) {

        ajouterLigneAchat();

        return;

    }


    afficherLignesAchat();

}


// =====================================================
// CALCUL TOTAL
// =====================================================

function calculerTotalAchat() {

    let total = 0;


    lignesAchat.forEach(
        function (ligne) {

            total +=
                Number(
                    ligne.quantite || 0
                )
                *
                Number(
                    ligne.prix_achat || 0
                );

        }
    );


    const element =
        document.getElementById(
            "totalAchatModal"
        );


    if (element) {

        element.innerText =
            formatMoney(total) +
            " F";

    }

}


// =====================================================
// ENREGISTRER / MODIFIER
// =====================================================

async function enregistrerAchat(event) {

    event.preventDefault();


    const id =
        document.getElementById(
            "achatId"
        ).value;


    const numero =
        document.getElementById(
            "numeroAchat"
        ).value.trim();


    const fournisseur =
        document.getElementById(
            "fournisseurAchat"
        ).value;


    const statut =
        document.getElementById(
            "statutAchat"
        ).value;


    if (!numero) {

        afficherMessage(
            "Le numéro est obligatoire.",
            "danger"
        );

        return;

    }


    if (!fournisseur) {

        afficherMessage(
            "Veuillez sélectionner un fournisseur.",
            "danger"
        );

        return;

    }


    const lignes =
        lignesAchat.filter(
            function (ligne) {

                return (
                    ligne.produit &&
                    ligne.quantite > 0
                );

            }
        );


    if (!lignes.length) {

        afficherMessage(
            "Ajoutez au moins un produit.",
            "danger"
        );

        return;

    }


    const payload = {

        numero:
            numero,

        fournisseur:
            Number(fournisseur),

        statut:
            statut,

        lignes:
            lignes.map(
                function (ligne) {

                    return {

                        produit:
                            Number(
                                ligne.produit
                            ),

                        quantite:
                            Number(
                                ligne.quantite
                            ),

                        prix_achat:
                            Number(
                                ligne.prix_achat
                            )

                    };

                }
            )

    };


    const url =
        id
            ? API_ACHATS + id + "/"
            : API_ACHATS;


    const method =
        id
            ? "PUT"
            : "POST";


    const bouton =
        document.getElementById(
            "btnEnregistrerAchat"
        );


    if (bouton) {

        bouton.disabled = true;

        bouton.innerHTML = `
            <span
                class="spinner-border spinner-border-sm me-1"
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
                        headers(),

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
                JSON.parse(text);

        } catch (e) {

            console.error(
                "Réponse non JSON :",
                text
            );

        }


        if (!response.ok) {

            afficherMessage(
                formaterErreurAPI(data),
                "danger"
            );

            return;

        }


        afficherMessage(
            id
                ? "Achat modifié avec succès."
                : "Achat créé avec succès.",
            "success"
        );


        const modalElement =
            document.getElementById(
                "achatModal"
            );


        const modal =
            bootstrap.Modal.getInstance(
                modalElement
            );


        if (modal) {
            modal.hide();
        }


        await loadAchats();


    } catch (error) {

        console.error(
            "❌ Erreur achat :",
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
                <i class="fa-solid fa-save me-1"></i>
                Enregistrer
            `;

        }

    }

}


// =====================================================
// MODIFIER ACHAT
// =====================================================

async function modifierAchat(id) {

    try {

        const response =
            await fetch(
                API_ACHATS + id + "/",
                {
                    method: "GET",
                    headers: headers()
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                formaterErreurAPI(data)
            );

        }


        document.getElementById(
            "achatId"
        ).value =
            data.id;


        document.getElementById(
            "numeroAchat"
        ).value =
            data.numero || "";


        document.getElementById(
            "fournisseurAchat"
        ).value =
            data.fournisseur || "";


        document.getElementById(
            "statutAchat"
        ).value =
            data.statut || "EN_ATTENTE";


        lignesAchat =
            (data.lignes || []).map(
                function (ligne) {

                    return {

                        id:
                            ligne.id,

                        produit:
                            Number(
                                ligne.produit
                            ),

                        quantite:
                            Number(
                                ligne.quantite
                            ),

                        prix_achat:
                            Number(
                                ligne.prix_achat
                            )

                    };

                }
            );


        if (!lignesAchat.length) {

            ajouterLigneAchat();

        } else {

            afficherLignesAchat();

        }


        document.getElementById(
            "achatModalTitle"
        ).innerText =
            "Modifier l'achat";


        const modalElement =
            document.getElementById(
                "achatModal"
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
            "Impossible de charger l'achat.",
            "danger"
        );

    }

}


// =====================================================
// VOIR ACHAT
// =====================================================

function voirAchat(id) {

    window.location.href =
        `/achats/${id}/`;

}


// =====================================================
// SUPPRIMER ACHAT
// =====================================================

async function supprimerAchat(id) {

    const achat =
        achats.find(
            function (a) {

                return Number(a.id) ===
                    Number(id);

            }
        );


    const numero =
        achat
            ? achat.numero
            : "#" + id;


    if (
        !confirm(
            `Voulez-vous vraiment supprimer l'achat "${numero}" ?`
        )
    ) {

        return;

    }


    try {

        const response =
            await fetch(
                API_ACHATS + id + "/",
                {
                    method: "DELETE",
                    headers: headers()
                }
            );


        if (response.ok) {

            afficherMessage(
                "Achat supprimé avec succès.",
                "success"
            );


            await loadAchats();

            return;

        }


        let data = {};


        try {

            data =
                await response.json();

        } catch (e) {}


        afficherMessage(
            formaterErreurAPI(data),
            "danger"
        );


    } catch (error) {

        console.error(
            "❌ Erreur suppression :",
            error
        );


        afficherMessage(
            "Erreur de connexion au serveur.",
            "danger"
        );

    }

}


// =====================================================
// RECHERCHE
// =====================================================

function rechercherAchats() {

    const input =
        document.getElementById(
            "searchAchat"
        );


    if (!input) {
        return;
    }


    const recherche =
        input.value
            .toLowerCase()
            .trim();


    if (!recherche) {

        afficherAchats(
            achats
        );

        return;

    }


    const resultat =
        achats.filter(
            function (achat) {

                return (

                    String(
                        achat.numero || ""
                    )
                    .toLowerCase()
                    .includes(recherche)

                    ||

                    String(
                        achat.fournisseur_nom || ""
                    )
                    .toLowerCase()
                    .includes(recherche)

                );

            }
        );


    afficherAchats(
        resultat
    );

}


// =====================================================
// BADGE STATUT
// =====================================================

function badgeStatut(statut) {

    if (statut === "RECU") {

        return `
            <span class="badge bg-success">
                Reçu
            </span>
        `;

    }


    if (statut === "EN_ATTENTE") {

        return `
            <span class="badge bg-warning text-dark">
                En attente
            </span>
        `;

    }


    if (statut === "ANNULE") {

        return `
            <span class="badge bg-danger">
                Annulé
            </span>
        `;

    }


    return `
        <span class="badge bg-secondary">
            Inconnu
        </span>
    `;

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
                   alert-dismissible fade show"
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

}


// =====================================================
// ERREUR
// =====================================================

function afficherErreur(message) {

    const tbody =
        document.getElementById(
            "achatsTableBody"
        );


    if (!tbody) {
        return;
    }


    tbody.innerHTML = `

        <tr>

            <td
                colspan="6"
                class="text-center text-danger py-5"
            >

                <i
                    class="fa-solid
                           fa-circle-exclamation
                           fa-2x mb-2"
                ></i>

                <div class="fw-semibold">
                    ${escapeHtml(message)}
                </div>

            </td>

        </tr>

    `;

}


// =====================================================
// FORMAT ERREUR API
// =====================================================

function formaterErreurAPI(error) {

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


            if (
                Array.isArray(valeur)
            ) {

                messages.push(
                    cle +
                    " : " +
                    valeur.join(", ")
                );

            } else if (
                typeof valeur ===
                "string"
            ) {

                messages.push(
                    cle +
                    " : " +
                    valeur
                );

            } else if (
                typeof valeur ===
                "object"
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
// DATE
// =====================================================

function formatDate(dateString) {

    if (!dateString) {
        return "—";
    }


    const date =
        new Date(
            dateString
        );


    if (
        isNaN(
            date.getTime()
        )
    ) {

        return "—";

    }


    return date.toLocaleDateString(
        "fr-FR",
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        }
    );

}


// =====================================================
// MONNAIE
// =====================================================

function formatMoney(value) {

    return Number(
        value || 0
    ).toLocaleString(
        "fr-FR"
    );

}


// =====================================================
// ESCAPE HTML
// =====================================================

function escapeHtml(value) {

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
            "🚀 achats.js chargé"
        );


        await Promise.all([
            loadFournisseursAchat(),
            loadProduitsAchat()
        ]);


        await loadAchats();


        const bouton =
            document.getElementById(
                "btnNouvelAchat"
            );


        if (bouton) {

            bouton.addEventListener(
                "click",
                ouvrirNouvelAchat
            );

        }


        const boutonLigne =
            document.getElementById(
                "btnAjouterLigne"
            );


        if (boutonLigne) {

            boutonLigne.addEventListener(
                "click",
                function () {

                    ajouterLigneAchat();

                }
            );

        }


        const form =
            document.getElementById(
                "achatForm"
            );


        if (form) {

            form.addEventListener(
                "submit",
                enregistrerAchat
            );

        }


        const search =
            document.getElementById(
                "searchAchat"
            );


        if (search) {

            search.addEventListener(
                "input",
                rechercherAchats
            );

        }

    }
);
