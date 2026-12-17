// ======================================================
// STOCKPRO - GESTION DU STOCK
// ======================================================

let stockData = [];
let movementsData = [];
let productsData = [];
let chart = null;
let movementModal = null;


// ======================================================
// API
// ======================================================

const STOCK_API = "/api/stocks/";
const MOVEMENTS_API = "/api/stock-movements/";
const CREATE_MOVEMENT_API = "/api/stock-movements/create/";
const PRODUCTS_API = "/api/products/caisse/";


// ======================================================
// AUTHENTIFICATION JWT
// ======================================================

async function refreshAccessToken() {

    const refresh =
        localStorage.getItem("refresh_token");


    if (!refresh) {

        console.warn(
            "Aucun refresh token trouvé."
        );

        return false;
    }


    try {

        const response = await fetch(
            "/api/accounts/token/refresh/",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    refresh: refresh
                })
            }
        );


        if (!response.ok) {

            console.warn(
                "Refresh token invalide."
            );

            return false;
        }


        const data =
            await response.json();


        if (data.access) {

            localStorage.setItem(
                "access_token",
                data.access
            );

            return true;
        }


        return false;


    } catch (error) {

        console.error(
            "Erreur refresh token:",
            error
        );

        return false;
    }
}


// ======================================================
// FETCH AUTHENTIFIÉ
// ======================================================

async function fetchWithAuth(
    url,
    options = {}
) {

    options.headers =
        options.headers || {};


    let token =
        localStorage.getItem(
            "access_token"
        );


    if (token) {

        options.headers["Authorization"] =
            `Bearer ${token}`;
    }


    let response =
        await fetch(
            url,
            options
        );


    // Token expiré
    if (response.status === 401) {

        const refreshed =
            await refreshAccessToken();


        if (refreshed) {

            token =
                localStorage.getItem(
                    "access_token"
                );


            options.headers["Authorization"] =
                `Bearer ${token}`;


            response =
                await fetch(
                    url,
                    options
                );
        }
    }


    return response;
}


// ======================================================
// INITIALISATION
// ======================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        console.log(
            "STOCK JS chargé"
        );


        // ------------------------------------------------
        // Bootstrap Modal
        // ------------------------------------------------

        const modalElement =
            document.getElementById(
                "movementModal"
            );


        if (
            modalElement &&
            typeof bootstrap !== "undefined"
        ) {

            movementModal =
                new bootstrap.Modal(
                    modalElement
                );
        }


        // ------------------------------------------------
        // Chargement initial
        // ------------------------------------------------

        loadStocks();

        loadMovements();

        loadProducts();


        // ------------------------------------------------
        // Actualiser stock
        // ------------------------------------------------

        const refreshStock =
            document.getElementById(
                "refresh-stock"
            );


        if (refreshStock) {

            refreshStock.addEventListener(
                "click",
                function () {

                    loadStocks();

                    loadMovements();
                }
            );
        }


        // ------------------------------------------------
        // Actualiser mouvements
        // ------------------------------------------------

        const refreshMovements =
            document.getElementById(
                "refresh-movements"
            );


        if (refreshMovements) {

            refreshMovements.addEventListener(
                "click",
                function () {

                    loadMovements();
                }
            );
        }


        // ------------------------------------------------
        // Nouveau mouvement
        // ------------------------------------------------

        const newMovement =
            document.getElementById(
                "new-movement"
            );


        if (newMovement) {

            newMovement.addEventListener(
                "click",
                function () {

                    openMovementModal();
                }
            );
        }


        // ------------------------------------------------
        // Enregistrer mouvement
        // ------------------------------------------------

        const saveMovement =
            document.getElementById(
                "saveMovement"
            );


        if (saveMovement) {

            saveMovement.addEventListener(
                "click",
                saveMovementHandler
            );
        }


        // ------------------------------------------------
        // Changement type mouvement
        // ------------------------------------------------

        document
            .querySelectorAll(
                'input[name="movementType"]'
            )
            .forEach(
                radio => {

                    radio.addEventListener(
                        "change",
                        updateMovementTypeUI
                    );
                }
            );


        // ------------------------------------------------
        // Changement produit
        // ------------------------------------------------

        const movementProduct =
            document.getElementById(
                "movementProduct"
            );


        if (movementProduct) {

            movementProduct.addEventListener(
                "change",
                function () {

                    updateProductStockInfo();

                    checkMovementQuantity();
                }
            );
        }


        // ------------------------------------------------
        // Changement quantité
        // ------------------------------------------------

        const movementQuantity =
            document.getElementById(
                "movementQuantity"
            );


        if (movementQuantity) {

            movementQuantity.addEventListener(
                "input",
                checkMovementQuantity
            );
        }

    }
);


// ======================================================
// OUVRIR MODAL
// ======================================================

function openMovementModal() {

    const form =
        document.getElementById(
            "movementForm"
        );


    if (form) {

        form.reset();
    }


    const entry =
        document.getElementById(
            "movementEntry"
        );


    if (entry) {

        entry.checked = true;
    }


    hideMovementMessages();


    updateProductStockInfo();

    updateMovementTypeUI();


    if (movementModal) {

        movementModal.show();
    }
}


// ======================================================
// TYPE MOUVEMENT UI
// ======================================================

function updateMovementTypeUI() {

    const selected =
        document.querySelector(
            'input[name="movementType"]:checked'
        );


    if (!selected) {
        return;
    }


    const type =
        selected.value;


    const quantityLabel =
        document.getElementById(
            "quantityLabel"
        );


    const quantityHelp =
        document.getElementById(
            "quantityHelp"
        );


    if (type === "ENTREE") {

        if (quantityLabel) {

            quantityLabel.innerText =
                "Quantité à entrer";
        }


        if (quantityHelp) {

            quantityHelp.innerText =
                "Cette quantité sera ajoutée au stock.";
        }
    }


    else if (type === "SORTIE") {

        if (quantityLabel) {

            quantityLabel.innerText =
                "Quantité à sortir";
        }


        if (quantityHelp) {

            quantityHelp.innerText =
                "Cette quantité sera retirée du stock.";
        }
    }


    else if (type === "AJUSTEMENT") {

        if (quantityLabel) {

            quantityLabel.innerText =
                "Nouvelle quantité";
        }


        if (quantityHelp) {

            quantityHelp.innerText =
                "Cette valeur remplacera la quantité actuelle.";
        }
    }


    checkMovementQuantity();
}


// ======================================================
// CHARGER PRODUITS
// ======================================================

async function loadProducts() {

    const select =
        document.getElementById(
            "movementProduct"
        );


    if (!select) {
        return;
    }


    try {

        select.innerHTML = `

            <option value="">
                Chargement des produits...
            </option>

        `;


        const response =
            await fetchWithAuth(
                PRODUCTS_API
            );


        if (!response.ok) {

            const text =
                await response.text();


            console.error(
                "Erreur produits:",
                response.status,
                text
            );


            throw new Error(
                `Erreur HTTP ${response.status}`
            );
        }


        const data =
            await response.json();


        productsData =
            Array.isArray(data)
                ? data
                : (data.results || []);


        select.innerHTML = `

            <option value="">
                Sélectionner un produit
            </option>

        `;


        productsData.forEach(
            product => {

                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    product.id;


                option.textContent =
                    getProductName(
                        product
                    );


                select.appendChild(
                    option
                );
            }
        );


        if (
            productsData.length === 0
        ) {

            select.innerHTML = `

                <option value="">
                    Aucun produit disponible
                </option>

            `;
        }


    } catch (error) {

        console.error(
            "Erreur chargement produits:",
            error
        );


        select.innerHTML = `

            <option value="">
                Impossible de charger les produits
            </option>

        `;
    }
}


// ======================================================
// INFORMATIONS STOCK DU PRODUIT
// ======================================================

function updateProductStockInfo() {

    const productSelect =
        document.getElementById(
            "movementProduct"
        );


    const info =
        document.getElementById(
            "productStockInfo"
        );


    const currentStock =
        document.getElementById(
            "currentStock"
        );


    const currentStockUnit =
        document.getElementById(
            "currentStockUnit"
        );


    const minimumStock =
        document.getElementById(
            "minimumStock"
        );


    if (
        !productSelect ||
        !productSelect.value
    ) {

        if (info) {

            info.classList.add(
                "d-none"
            );
        }

        return;
    }


    const productId =
        Number(
            productSelect.value
        );


    // ----------------------------------------------
    // Trouver le produit
    // ----------------------------------------------

    const product =
        productsData.find(
            item =>
                Number(item.id) === productId
        );


    if (!product) {

        if (info) {

            info.classList.add(
                "d-none"
            );
        }

        return;
    }


    // ----------------------------------------------
    // Trouver le stock
    // ----------------------------------------------

    const stock =
        stockData.find(
            item =>
                Number(item.produit) === productId
        );


    const quantity =
        stock
            ? Number(stock.quantite || 0)
            : 0;


    // ----------------------------------------------
    // Seuil minimum
    // ----------------------------------------------

    const minimum =
        Number(
            product.stock_minimum || 0
        );


    // ----------------------------------------------
    // Unité
    // ----------------------------------------------

    const unit =
        getUnitLabel(
            product.unite
        );


    if (currentStock) {

        currentStock.innerText =
            quantity;
    }


    if (currentStockUnit) {

        currentStockUnit.innerText =
            unit;
    }


    if (minimumStock) {

        minimumStock.innerText =
            minimum;
    }


    if (info) {

        info.classList.remove(
            "d-none"
        );
    }
}


// ======================================================
// UNITÉ PRODUIT
// ======================================================

function getUnitLabel(unit) {

    const units = {

        PIECE: "pièce(s)",

        KG: "kg",

        LITRE: "litre(s)",

        CARTON: "carton(s)",

        SACHET: "sachet(s)"

    };


    return (
        units[unit] ||
        "unité(s)"
    );
}


// ======================================================
// VÉRIFICATION QUANTITÉ
// ======================================================

function checkMovementQuantity() {

    const productSelect =
        document.getElementById(
            "movementProduct"
        );


    const quantityInput =
        document.getElementById(
            "movementQuantity"
        );


    const warning =
        document.getElementById(
            "movementWarning"
        );


    const warningText =
        document.getElementById(
            "movementWarningText"
        );


    if (
        !productSelect ||
        !productSelect.value ||
        !quantityInput
    ) {

        if (warning) {

            warning.classList.add(
                "d-none"
            );
        }

        return true;
    }


    const quantity =
        Number(
            quantityInput.value || 0
        );


    const productId =
        Number(
            productSelect.value
        );


    const stock =
        stockData.find(
            item =>
                Number(item.produit) === productId
        );


    const currentStock =
        stock
            ? Number(stock.quantite || 0)
            : 0;


    const selectedType =
        document.querySelector(
            'input[name="movementType"]:checked'
        );


    if (!selectedType) {
        return true;
    }


    const type =
        selectedType.value;


    // ----------------------------------------------
    // SORTIE SUPÉRIEURE AU STOCK
    // ----------------------------------------------

    if (
        type === "SORTIE" &&
        quantity > currentStock
    ) {

        if (warning) {

            warning.classList.remove(
                "d-none"
            );
        }


        if (warningText) {

            warningText.innerText =
                `Stock insuffisant. ` +
                `Stock disponible : ${currentStock}.`;
        }


        return false;
    }


    // ----------------------------------------------
    // SORTIE EXACTE
    // ----------------------------------------------

    if (
        type === "SORTIE" &&
        quantity === currentStock &&
        currentStock > 0
    ) {

        if (warning) {

            warning.classList.remove(
                "d-none"
            );
        }


        if (warningText) {

            warningText.innerText =
                "Attention : cette sortie mettra le stock à 0.";
        }


        return true;
    }


    // ----------------------------------------------
    // SORTIE AVEC STOCK À 0
    // ----------------------------------------------

    if (
        type === "SORTIE" &&
        currentStock <= 0
    ) {

        if (warning) {

            warning.classList.remove(
                "d-none"
            );
        }


        if (warningText) {

            warningText.innerText =
                "Impossible : le stock actuel est à 0.";
        }


        return false;
    }


    // ----------------------------------------------
    // AJUSTEMENT
    // ----------------------------------------------

    if (
        type === "AJUSTEMENT"
    ) {

        if (warning) {

            warning.classList.remove(
                "d-none"
            );
        }


        if (warningText) {

            warningText.innerText =
                `Le stock passera de ` +
                `${currentStock} à ${quantity}.`;
        }


        return true;
    }


    // ----------------------------------------------
    // Tout est OK
    // ----------------------------------------------

    if (warning) {

        warning.classList.add(
            "d-none"
        );
    }


    return true;
}


// ======================================================
// ENREGISTRER MOUVEMENT
// ======================================================

async function saveMovementHandler() {

    hideMovementMessages();


    const product =
        document.getElementById(
            "movementProduct"
        );


    const quantity =
        document.getElementById(
            "movementQuantity"
        );


    const reason =
        document.getElementById(
            "movementReason"
        );


    const saveButton =
        document.getElementById(
            "saveMovement"
        );


    const selectedType =
        document.querySelector(
            'input[name="movementType"]:checked'
        );


    // ----------------------------------------------
    // Produit
    // ----------------------------------------------

    if (
        !product ||
        !product.value
    ) {

        showMovementError(
            "Veuillez sélectionner un produit."
        );

        return;
    }


    // ----------------------------------------------
    // Type
    // ----------------------------------------------

    if (!selectedType) {

        showMovementError(
            "Veuillez sélectionner le type de mouvement."
        );

        return;
    }


    // ----------------------------------------------
    // Quantité
    // ----------------------------------------------

    const quantityValue =
        Number(
            quantity.value
        );


    if (
        !Number.isInteger(
            quantityValue
        ) ||
        quantityValue <= 0
    ) {

        showMovementError(
            "La quantité doit être un entier supérieur à 0."
        );

        return;
    }


    // ----------------------------------------------
    // Vérification stock
    // ----------------------------------------------

    const quantityValid =
        checkMovementQuantity();


    if (!quantityValid) {

        showMovementError(
            "La quantité demandée dépasse le stock disponible."
        );

        return;
    }


    const type =
        selectedType.value;


    // ----------------------------------------------
    // Désactiver bouton
    // ----------------------------------------------

    if (saveButton) {

        saveButton.disabled = true;


        saveButton.innerHTML = `

            <span
                class="spinner-border spinner-border-sm me-1">
            </span>

            Enregistrement...

        `;
    }


    try {

        const payload = {

            produit:
                Number(
                    product.value
                ),

            type_mouvement:
                type,

            quantite:
                quantityValue,

            motif:
                reason
                    ? reason.value.trim()
                    : ""

        };


        console.log(
            "Mouvement envoyé:",
            payload
        );


        const response =
            await fetchWithAuth(
                CREATE_MOVEMENT_API,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(
                            payload
                        )
                }
            );


        const data =
            await response.json()
                .catch(
                    () => ({})
                );


        console.log(
            "Réponse mouvement:",
            response.status,
            data
        );


        // ------------------------------------------
        // Erreur API
        // ------------------------------------------

        if (!response.ok) {

            let message =
                "Impossible d'enregistrer le mouvement.";


            if (data.quantite) {

                if (
                    Array.isArray(
                        data.quantite
                    )
                ) {

                    message =
                        data.quantite.join(
                            " "
                        );

                } else {

                    message =
                        data.quantite;
                }
            }


            else if (data.detail) {

                message =
                    data.detail;
            }


            else if (
                typeof data === "object"
            ) {

                const firstError =
                    Object.values(
                        data
                    )[0];


                if (
                    Array.isArray(
                        firstError
                    )
                ) {

                    message =
                        firstError.join(
                            " "
                        );

                } else if (
                    firstError
                ) {

                    message =
                        String(
                            firstError
                        );
                }
            }


            throw new Error(
                message
            );
        }


        // ------------------------------------------
        // Succès
        // ------------------------------------------

        showMovementSuccess(
            "Mouvement enregistré avec succès."
        );


        // ------------------------------------------
        // Reset formulaire
        // ------------------------------------------

        const form =
            document.getElementById(
                "movementForm"
            );


        if (form) {

            form.reset();
        }


        const entry =
            document.getElementById(
                "movementEntry"
            );


        if (entry) {

            entry.checked = true;
        }


        updateMovementTypeUI();

        updateProductStockInfo();


        // ------------------------------------------
        // Actualiser données
        // ------------------------------------------

        await loadStocks();

        await loadMovements();


        // ------------------------------------------
        // Fermer modal
        // ------------------------------------------

        setTimeout(
            function () {

                if (movementModal) {

                    movementModal.hide();
                }


                hideMovementMessages();

            },
            800
        );


    } catch (error) {

        console.error(
            "Erreur création mouvement:",
            error
        );


        showMovementError(
            error.message
        );


    } finally {

        if (saveButton) {

            saveButton.disabled = false;


            saveButton.innerHTML = `

                <i class="fa-solid fa-check me-1"></i>

                Enregistrer

            `;
        }
    }
}


// ======================================================
// MESSAGES MODAL
// ======================================================

function showMovementError(message) {

    const element =
        document.getElementById(
            "movementError"
        );


    if (!element) {
        return;
    }


    element.textContent =
        message;


    element.classList.remove(
        "d-none"
    );
}


function showMovementSuccess(message) {

    const element =
        document.getElementById(
            "movementSuccess"
        );


    if (!element) {
        return;
    }


    element.textContent =
        message;


    element.classList.remove(
        "d-none"
    );
}


function hideMovementMessages() {

    const error =
        document.getElementById(
            "movementError"
        );


    const success =
        document.getElementById(
            "movementSuccess"
        );


    const warning =
        document.getElementById(
            "movementWarning"
        );


    if (error) {

        error.classList.add(
            "d-none"
        );

        error.textContent = "";
    }


    if (success) {

        success.classList.add(
            "d-none"
        );

        success.textContent = "";
    }


    if (warning) {

        warning.classList.add(
            "d-none"
        );

    }
}


// ======================================================
// CHARGER STOCK
// ======================================================

async function loadStocks() {

    try {

        const response =
            await fetchWithAuth(
                STOCK_API
            );


        if (!response.ok) {

            const text =
                await response.text();


            console.error(
                "Erreur API stock:",
                response.status,
                text
            );


            throw new Error(
                `Erreur HTTP ${response.status}`
            );
        }


        const data =
            await response.json();


        console.log(
            "Stock API:",
            data
        );


        stockData =
            Array.isArray(data)
                ? data
                : (data.results || []);


        updateDashboard();

        loadAlerts();

        loadChart();


        const lastUpdate =
            document.getElementById(
                "lastUpdate"
            );


        if (lastUpdate) {

            lastUpdate.innerText =
                " • Mis à jour à " +
                new Date().toLocaleTimeString(
                    "fr-FR",
                    {
                        hour: "2-digit",
                        minute: "2-digit"
                    }
                );
        }


    } catch (error) {

        console.error(
            "Erreur chargement stock:",
            error
        );


        showStockError();
    }
}


// ======================================================
// DASHBOARD
// ======================================================

function updateDashboard() {

    let total = 0;

    let alertes = 0;


    stockData.forEach(
        stock => {

            const quantite =
                Number(
                    stock.quantite || 0
                );


            const seuil =
                Number(
                    stock.stock_minimum ??
                    stock.seuil_min ??
                    0
                );


            total += quantite;


            if (
                quantite <= seuil
            ) {

                alertes++;
            }
        }
    );


    const stockTotal =
        document.getElementById(
            "stockTotal"
        );


    if (stockTotal) {

        stockTotal.innerText =
            total;
    }


    const stockAlertes =
        document.getElementById(
            "stockAlertes"
        );


    if (stockAlertes) {

        stockAlertes.innerText =
            alertes;
    }
}


// ======================================================
// ALERTES STOCK FAIBLE
// ======================================================

function loadAlerts() {

    const container =
        document.getElementById(
            "alertsList"
        );


    if (!container) {
        return;
    }


    container.innerHTML = "";


    const alerts =
        stockData.filter(
            stock => {

                const quantite =
                    Number(
                        stock.quantite || 0
                    );


                const seuil =
                    Number(
                        stock.stock_minimum ??
                        stock.seuil_min ??
                        0
                    );


                return quantite <= seuil;
            }
        );


    if (
        alerts.length === 0
    ) {

        container.innerHTML = `

            <div class="text-center text-secondary py-4">

                <i class="fa-solid fa-circle-check text-success fs-3 mb-2"></i>

                <div>
                    Aucune alerte active
                </div>

            </div>

        `;

        return;
    }


    alerts.forEach(
        stock => {

            const produit =
                getProductName(
                    stock
                );


            const quantite =
                Number(
                    stock.quantite || 0
                );


            const seuil =
                Number(
                    stock.stock_minimum ??
                    stock.seuil_min ??
                    0
                );


            const rupture =
                quantite <= 0;


            container.innerHTML += `

                <div class="stock-alert d-flex gap-3 mb-3">

                    <div class="${
                        rupture
                            ? "stock-danger-icon"
                            : "stock-warning-icon"
                    }">

                        <i class="fa-solid ${
                            rupture
                                ? "fa-circle-xmark"
                                : "fa-triangle-exclamation"
                        }"></i>

                    </div>


                    <div class="flex-grow-1">

                        <div class="fw-bold">

                            ${escapeHtml(
                                produit
                            )}

                        </div>


                        <small class="text-secondary">

                            ${quantite} restant(s)

                            /

                            seuil ${seuil}

                        </small>

                    </div>

                </div>

            `;
        }
    );
}


// ======================================================
// MOUVEMENTS
// ======================================================

async function loadMovements() {

    try {

        const response =
            await fetchWithAuth(
                MOVEMENTS_API
            );


        if (!response.ok) {

            const text =
                await response.text();


            console.error(
                "Erreur mouvements:",
                response.status,
                text
            );


            throw new Error(
                `Erreur HTTP ${response.status}`
            );
        }


        const data =
            await response.json();


        console.log(
            "Mouvements API:",
            data
        );


        movementsData =
            Array.isArray(data)
                ? data
                : (data.results || []);


        displayMovements(
            movementsData
        );


        calculateMovementStats(
            movementsData
        );


    } catch (error) {

        console.error(
            "Erreur mouvements:",
            error
        );


        const tbody =
            document.getElementById(
                "stockMovements"
            );


        if (tbody) {

            tbody.innerHTML = `

                <tr>

                    <td
                        colspan="6"
                        class="text-center py-4 text-danger">

                        Impossible de charger
                        les mouvements.

                    </td>

                </tr>

            `;
        }
    }
}


// ======================================================
// AFFICHER MOUVEMENTS
// ======================================================

function displayMovements(data) {

    const tbody =
        document.getElementById(
            "stockMovements"
        );


    if (!tbody) {
        return;
    }


    tbody.innerHTML = "";


    if (
        !data ||
        data.length === 0
    ) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="6"
                    class="text-center py-4 text-secondary">

                    Aucun mouvement enregistré.

                </td>

            </tr>

        `;

        return;
    }


    data.forEach(
        mvt => {

            const produit =
                getMovementProductName(
                    mvt
                );


            const type =
                String(
                    mvt.type_mouvement ||
                    mvt.type ||
                    ""
                ).toUpperCase();


            const quantite =
                Number(
                    mvt.quantite || 0
                );


            const motif =
                mvt.motif ||
                mvt.description ||
                "-";


            const utilisateur =
                getUserName(
                    mvt
                );


            let typeHtml = "";


            if (
                type === "ENTREE"
            ) {

                typeHtml = `

                    <span class="badge bg-success">

                        <i class="fa-solid fa-arrow-down me-1"></i>

                        Entrée

                    </span>

                `;
            }


            else if (
                type === "SORTIE"
            ) {

                typeHtml = `

                    <span class="badge bg-danger">

                        <i class="fa-solid fa-arrow-up me-1"></i>

                        Sortie

                    </span>

                `;
            }


            else {

                typeHtml = `

                    <span class="badge bg-warning text-dark">

                        <i class="fa-solid fa-sliders me-1"></i>

                        Ajustement

                    </span>

                `;
            }


            tbody.innerHTML += `

                <tr>

                    <td>

                        ${formatDateTime(
                            mvt.created_at ||
                            mvt.date
                        )}

                    </td>


                    <td>

                        <span class="fw-semibold">

                            ${escapeHtml(
                                produit
                            )}

                        </span>

                    </td>


                    <td>

                        ${typeHtml}

                    </td>


                    <td>

                        <strong>

                            ${quantite} u.

                        </strong>

                    </td>


                    <td>

                        ${escapeHtml(
                            motif
                        )}

                    </td>


                    <td>

                        ${escapeHtml(
                            utilisateur
                        )}

                    </td>

                </tr>

            `;
        }
    );
}


// ======================================================
// STATISTIQUES MOUVEMENTS
// ======================================================

function calculateMovementStats(
    movements
) {

    let entrees = 0;

    let sorties = 0;


    const maintenant =
        new Date();


    const ilYa7Jours =
        new Date();


    ilYa7Jours.setDate(
        maintenant.getDate() - 7
    );


    movements.forEach(
        mvt => {

            const date =
                new Date(
                    mvt.created_at ||
                    mvt.date
                );


            if (
                isNaN(
                    date.getTime()
                )
            ) {

                return;
            }


            if (
                date < ilYa7Jours
            ) {

                return;
            }


            const quantite =
                Number(
                    mvt.quantite || 0
                );


            const type =
                String(
                    mvt.type_mouvement ||
                    mvt.type ||
                    ""
                ).toUpperCase();


            if (
                type === "ENTREE"
            ) {

                entrees += quantite;
            }


            else if (
                type === "SORTIE"
            ) {

                sorties += quantite;
            }
        }
    );


    const elementEntrees =
        document.getElementById(
            "stockEntrees"
        );


    const elementSorties =
        document.getElementById(
            "stockSorties"
        );


    if (elementEntrees) {

        elementEntrees.innerText =
            `${entrees} u.`;
    }


    if (elementSorties) {

        elementSorties.innerText =
            `${sorties} u.`;
    }
}


// ======================================================
// GRAPHIQUE
// ======================================================

function loadChart() {

    const canvas =
        document.getElementById(
            "stockChart"
        );


    if (!canvas) {
        return;
    }


    if (
        typeof Chart === "undefined"
    ) {

        console.warn(
            "Chart.js n'est pas chargé."
        );

        return;
    }


    if (chart) {

        chart.destroy();
    }


    const labels =
        stockData.map(
            stock =>
                getProductName(
                    stock
                )
        );


    const values =
        stockData.map(
            stock =>
                Number(
                    stock.quantite || 0
                )
        );


    chart =
        new Chart(
            canvas,
            {

                type: "bar",

                data: {

                    labels: labels,

                    datasets: [{

                        label:
                            "Stock disponible",

                        data: values,

                        borderRadius: 6

                    }]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {

                            display: true

                        }

                    },

                    scales: {

                        y: {

                            beginAtZero: true

                        }

                    }

                }

            }
        );
}


// ======================================================
// NOM PRODUIT
// ======================================================

function getProductName(product) {

    if (!product) {
        return "-";
    }


    if (
        product.produit &&
        typeof product.produit === "object"
    ) {

        return (
            product.produit.nom ||
            product.produit.name ||
            "-"
        );
    }


    if (product.produit_nom) {

        return product.produit_nom;
    }


    if (product.nom) {

        return product.nom;
    }


    if (product.name) {

        return product.name;
    }


    if (product.produit) {

        return String(
            product.produit
        );
    }


    return "-";
}


// ======================================================
// NOM PRODUIT MOUVEMENT
// ======================================================

function getMovementProductName(
    movement
) {

    return getProductName(
        movement
    );
}


// ======================================================
// UTILISATEUR
// ======================================================

function getUserName(
    movement
) {

    if (
        movement.utilisateur &&
        typeof movement.utilisateur === "object"
    ) {

        return (
            movement.utilisateur.username ||
            movement.utilisateur.nom ||
            movement.utilisateur.email ||
            "Système"
        );
    }


    if (
        movement.utilisateur_nom
    ) {

        return movement.utilisateur_nom;
    }


    if (
        movement.utilisateur
    ) {

        return String(
            movement.utilisateur
        );
    }


    return "Système";
}


// ======================================================
// DATE
// ======================================================

function formatDate(date) {

    if (!date) {
        return "-";
    }


    const parsed =
        new Date(date);


    if (
        isNaN(
            parsed.getTime()
        )
    ) {

        return "-";
    }


    return parsed.toLocaleDateString(
        "fr-FR",
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        }
    );
}


// ======================================================
// DATE + HEURE
// ======================================================

function formatDateTime(date) {

    if (!date) {
        return "-";
    }


    const parsed =
        new Date(date);


    if (
        isNaN(
            parsed.getTime()
        )
    ) {

        return "-";
    }


    return parsed.toLocaleString(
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


// ======================================================
// ESCAPE HTML
// ======================================================

function escapeHtml(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";
    }


    return String(value)
        .replaceAll(
            "&",
            "&amp;"
        )
        .replaceAll(
            "<",
            "&lt;"
        )
        .replaceAll(
            ">",
            "&gt;"
        )
        .replaceAll(
            '"',
            "&quot;"
        )
        .replaceAll(
            "'",
            "&#039;"
        );
}


// ======================================================
// ERREUR STOCK
// ======================================================

function showStockError() {

    const alerts =
        document.getElementById(
            "alertsList"
        );


    if (alerts) {

        alerts.innerHTML = `

            <div class="text-center text-danger py-4">

                <i class="fa-solid fa-triangle-exclamation fs-3 mb-2"></i>

                <div>
                    Impossible de charger le stock.
                </div>

            </div>

        `;
    }


    const tbody =
        document.getElementById(
            "stockMovements"
        );


    if (tbody) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="6"
                    class="text-center py-4 text-danger">

                    Impossible de charger les données.

                </td>

            </tr>

        `;
    }
}


// ======================================================
// FIN
// ======================================================

console.log(
    "StockPro Stock JS chargé"
);