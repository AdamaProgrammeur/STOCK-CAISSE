// =====================================================
// FOURNISSEURS.JS
// =====================================================

const API = "/api/purchases/";

let fournisseurs = [];

// =====================================================
// JWT
// =====================================================

function headers() {
    const token = localStorage.getItem("access_token");

    return {
        "Content-Type": "application/json",
        ...(token && {
            "Authorization": "Bearer " + token
        })
    };
}

// =====================================================
// CHARGER LES FOURNISSEURS
// =====================================================

async function loadFournisseurs() {
    const tbody = document.getElementById("fournisseursTableBody");

    if (!tbody) {
        console.error("❌ #fournisseursTableBody introuvable");
        return;
    }

    tbody.innerHTML = `
        <tr>
            <td colspan="6" class="text-center py-5 text-secondary">
                <div class="spinner-border spinner-border-sm me-2"></div>
                Chargement...
            </td>
        </tr>
    `;

    try {
        console.log("📡 GET :", API);

        const response = await fetch(API, {
            method: "GET",
            headers: headers()
        });

        console.log("📡 Status API :", response.status);

        const text = await response.text();

        console.log("📦 Réponse brute :", text);

        let data;

        try {
            data = JSON.parse(text);
        } catch (e) {
            console.error("❌ Réponse non JSON :", text);

            afficherErreur(
                "Le serveur a retourné une réponse invalide."
            );

            return;
        }

        if (!response.ok) {
            console.error("❌ Erreur API :", data);

            afficherErreur(
                formaterErreurAPI(data)
            );

            return;
        }

        // =================================================
        // DRF PAGINATION OU ARRAY
        // =================================================

        if (Array.isArray(data)) {
            fournisseurs = data;
        } else if (
            data &&
            Array.isArray(data.results)
        ) {
            fournisseurs = data.results;
        } else {
            fournisseurs = [];
        }

        console.log(
            "✅ Fournisseurs chargés :",
            fournisseurs
        );

        afficherFournisseurs(fournisseurs);

    } catch (error) {
        console.error(
            "❌ Erreur chargement fournisseurs :",
            error
        );

        afficherErreur(
            "Impossible de contacter le serveur."
        );
    }
}

// =====================================================
// AFFICHER FOURNISSEURS
// =====================================================

function afficherFournisseurs(liste) {
    const tbody =
        document.getElementById(
            "fournisseursTableBody"
        );

    if (!tbody) {
        console.error(
            "❌ #fournisseursTableBody introuvable"
        );
        return;
    }

    tbody.innerHTML = "";

    // Compteur
    const compteur =
        document.getElementById(
            "nombreFournisseurs"
        );

    if (compteur) {
        compteur.innerText = liste.length;
    }

    // Aucun fournisseur
    if (!liste.length) {
        tbody.innerHTML = `
            <tr>
                <td
                    colspan="6"
                    class="text-center py-5 text-secondary"
                >
                    <div class="mb-2">
                        <i class="fa-solid fa-truck-field fa-2x"></i>
                    </div>

                    <div class="fw-semibold">
                        Aucun fournisseur trouvé
                    </div>

                    <small>
                        Aucun fournisseur n'est enregistré.
                    </small>
                </td>
            </tr>
        `;

        return;
    }

    // Lignes
    liste.forEach(function (f) {
        const tr =
            document.createElement("tr");

        tr.innerHTML = `
            <td class="fw-semibold">
                ${escapeHtml(f.nom || "—")}
            </td>

            <td>
                ${
                    f.telephone
                        ? escapeHtml(f.telephone)
                        : '<span class="text-secondary">—</span>'
                }
            </td>

            <td>
                ${
                    f.email
                        ? escapeHtml(f.email)
                        : '<span class="text-secondary">—</span>'
                }
            </td>

            <td>
                ${
                    f.adresse
                        ? escapeHtml(f.adresse)
                        : '<span class="text-secondary">—</span>'
                }
            </td>

            <td>
                ${
                    f.created_at
                        ? formatDate(f.created_at)
                        : "—"
                }
            </td>

            <td class="text-end text-nowrap">

                <button
                    type="button"
                    class="btn btn-sm btn-light"
                    title="Modifier"
                    onclick="editFournisseur(${f.id})"
                >
                    <i class="fa-solid fa-pen"></i>
                </button>

                <button
                    type="button"
                    class="btn btn-sm btn-light text-danger"
                    title="Supprimer"
                    onclick="deleteFournisseur(${f.id})"
                >
                    <i class="fa-solid fa-trash"></i>
                </button>

            </td>
        `;

        tbody.appendChild(tr);
    });
}

// =====================================================
// OUVRIR MODAL AJOUT
// =====================================================

function ouvrirModalAjout() {
    const form =
        document.getElementById(
            "fournisseurForm"
        );

    if (form) {
        form.reset();
    }

    const id =
        document.getElementById(
            "fournisseurId"
        );

    if (id) {
        id.value = "";
    }

    const title =
        document.getElementById(
            "fournisseurModalTitle"
        );

    if (title) {
        title.innerText =
            "Ajouter fournisseur";
    }

    const modalElement =
        document.getElementById(
            "fournisseurModal"
        );

    if (!modalElement) {
        console.error(
            "❌ #fournisseurModal introuvable"
        );
        return;
    }

    const modal =
        bootstrap.Modal.getOrCreateInstance(
            modalElement
        );

    modal.show();
}

// =====================================================
// ENREGISTRER
// =====================================================

async function enregistrerFournisseur(event) {
    event.preventDefault();

    const id =
        document.getElementById(
            "fournisseurId"
        ).value;

    const nom =
        document.getElementById(
            "nomfournisseur"
        ).value.trim();

    const telephone =
        document.getElementById(
            "telephonefournisseur"
        ).value.trim();

    const adresse =
        document.getElementById(
            "adressefournisseur"
        ).value.trim();

    const email =
        document.getElementById(
            "emailfournisseur"
        ).value.trim();

    if (!nom) {
        afficherMessage(
            "Le nom du fournisseur est obligatoire.",
            "danger"
        );
        return;
    }

    const fournisseur = {
        nom: nom,
        telephone: telephone || null,
        adresse: adresse || null,
        email: email || null
    };

    let url = API;
    let method = "POST";

    if (id) {
        url = API + id + "/";
        method = "PUT";
    }

    const bouton =
        document.getElementById(
            "btnSaveFournisseur"
        );

    if (bouton) {
        bouton.disabled = true;

        bouton.innerHTML = `
            <span class="spinner-border spinner-border-sm me-1"></span>
            Enregistrement...
        `;
    }

    try {
        const response =
            await fetch(url, {
                method: method,
                headers: headers(),
                body: JSON.stringify(fournisseur)
            });

        const text =
            await response.text();

        let data = {};

        try {
            data = JSON.parse(text);
        } catch (e) {}

        console.log(
            "📦 Réponse enregistrement :",
            data
        );

        if (response.ok) {
            afficherMessage(
                id
                    ? "Fournisseur modifié avec succès."
                    : "Fournisseur ajouté avec succès.",
                "success"
            );

            const modalElement =
                document.getElementById(
                    "fournisseurModal"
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

            await loadFournisseurs();

            return;
        }

        afficherMessage(
            formaterErreurAPI(data),
            "danger"
        );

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
                <i class="fa-solid fa-save me-1"></i>
                Enregistrer
            `;
        }
    }
}

// =====================================================
// MODIFIER
// =====================================================

async function editFournisseur(id) {
    try {
        const response =
            await fetch(
                API + id + "/",
                {
                    method: "GET",
                    headers: headers()
                }
            );

        const fournisseur =
            await response.json();

        if (!response.ok) {
            throw new Error(
                formaterErreurAPI(fournisseur)
            );
        }

        document.getElementById(
            "fournisseurId"
        ).value =
            fournisseur.id;

        document.getElementById(
            "nomfournisseur"
        ).value =
            fournisseur.nom || "";

        document.getElementById(
            "telephonefournisseur"
        ).value =
            fournisseur.telephone || "";

        document.getElementById(
            "emailfournisseur"
        ).value =
            fournisseur.email || "";

        document.getElementById(
            "adressefournisseur"
        ).value =
            fournisseur.adresse || "";

        document.getElementById(
            "fournisseurModalTitle"
        ).innerText =
            "Modifier fournisseur";

        const modalElement =
            document.getElementById(
                "fournisseurModal"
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
            "Impossible de charger le fournisseur.",
            "danger"
        );
    }
}

// =====================================================
// SUPPRIMER
// =====================================================

async function deleteFournisseur(id) {
    const fournisseur =
        fournisseurs.find(
            function (f) {
                return Number(f.id) ===
                    Number(id);
            }
        );

    const nom =
        fournisseur
            ? fournisseur.nom
            : "ce fournisseur";

    if (
        !confirm(
            `Voulez-vous vraiment supprimer "${nom}" ?`
        )
    ) {
        return;
    }

    try {
        const response =
            await fetch(
                API + id + "/",
                {
                    method: "DELETE",
                    headers: headers()
                }
            );

        if (response.ok) {
            afficherMessage(
                "Fournisseur supprimé avec succès.",
                "success"
            );

            await loadFournisseurs();

            return;
        }

        let error = {};

        try {
            error = await response.json();
        } catch (e) {}

        afficherMessage(
            formaterErreurAPI(error),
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

function rechercherFournisseurs() {
    const input =
        document.getElementById(
            "searchFournisseur"
        );

    if (!input) {
        return;
    }

    const recherche =
        input.value
            .toLowerCase()
            .trim();

    if (!recherche) {
        afficherFournisseurs(
            fournisseurs
        );
        return;
    }

    const resultat =
        fournisseurs.filter(
            function (f) {
                return (
                    String(f.nom || "")
                        .toLowerCase()
                        .includes(recherche)

                    ||

                    String(f.telephone || "")
                        .toLowerCase()
                        .includes(recherche)

                    ||

                    String(f.email || "")
                        .toLowerCase()
                        .includes(recherche)

                    ||

                    String(f.adresse || "")
                        .toLowerCase()
                        .includes(recherche)
                );
            }
        );

    afficherFournisseurs(resultat);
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
        console.warn(
            "⚠️ #messageContainer introuvable"
        );
        return;
    }

    container.innerHTML = `
        <div
            class="alert alert-${type} alert-dismissible fade show"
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
            "fournisseursTableBody"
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
                    class="fa-solid fa-circle-exclamation fa-2x mb-2"
                ></i>

                <div class="fw-semibold">
                    ${escapeHtml(message)}
                </div>
            </td>
        </tr>
    `;

    const compteur =
        document.getElementById(
            "nombreFournisseurs"
        );

    if (compteur) {
        compteur.innerText = "0";
    }
}

// =====================================================
// FORMATER ERREUR API
// =====================================================

function formaterErreurAPI(error) {
    if (!error) {
        return "Une erreur est survenue.";
    }

    if (error.detail) {
        return String(error.detail);
    }

    const messages = [];

    Object.keys(error).forEach(
        function (cle) {
            const valeur = error[cle];

            if (Array.isArray(valeur)) {
                messages.push(
                    cle +
                    " : " +
                    valeur.join(", ")
                );
            } else if (
                typeof valeur === "string"
            ) {
                messages.push(
                    cle +
                    " : " +
                    valeur
                );
            }
        }
    );

    if (messages.length) {
        return messages.join(" | ");
    }

    return "Une erreur est survenue lors de l'opération.";
}

// =====================================================
// DATE
// =====================================================

function formatDate(dateString) {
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
// SECURITE
// =====================================================

function escapeHtml(value) {
    const div =
        document.createElement("div");

    div.textContent =
        value ?? "";

    return div.innerHTML;
}

// =====================================================
// INITIALISATION
// =====================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        console.log(
            "🚀 fournisseurs.js chargé"
        );

        loadFournisseurs();

        const bouton =
            document.getElementById(
                "btnNouveauFournisseur"
            );

        if (bouton) {
            bouton.addEventListener(
                "click",
                ouvrirModalAjout
            );
        }

        const form =
            document.getElementById(
                "fournisseurForm"
            );

        if (form) {
            form.addEventListener(
                "submit",
                enregistrerFournisseur
            );
        }

        const search =
            document.getElementById(
                "searchFournisseur"
            );

        if (search) {
            search.addEventListener(
                "input",
                rechercherFournisseurs
            );
        }
    }
);