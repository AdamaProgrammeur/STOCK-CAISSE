document.addEventListener("DOMContentLoaded", function () {

    console.log("===== RAPPORTS JS =====");

    const API_URL = "/api/reports/dashboard/";

    let repChartInstance = null;
    let catChartInstance = null;

    // =====================================================
    // UTILITAIRES
    // =====================================================

    function money(value) {
        return Number(value || 0).toLocaleString("fr-FR") + " F";
    }

    function getToken() {
        return (
            localStorage.getItem("access_token") ||
            localStorage.getItem("accessToken")
        );
    }

    // =====================================================
    // ELEMENTS
    // =====================================================

    const caElement =
        document.getElementById("caRapport");

    const ventesElement =
        document.getElementById("ventesRapport");

    const panierElement =
        document.getElementById("panierMoyen");

    const achatsElement =
        document.getElementById("achatsRapport");

    const beneficeElement =
        document.getElementById("beneficeRapport");

    const margeElement =
        document.getElementById("margeRapport");

    const produitsContainer =
        document.getElementById(
            "produitsPopulairesContainer"
        );

    const stocksContainer =
        document.getElementById(
            "stocksFaiblesContainer"
        );

    const repCanvas =
        document.getElementById("repChart");

    const catCanvas =
        document.getElementById("catChart");


    console.log("Elements HTML :", {
        caElement,
        ventesElement,
        panierElement,
        achatsElement,
        beneficeElement,
        margeElement,
        produitsContainer,
        stocksContainer,
        repCanvas,
        catCanvas
    });


    // =====================================================
    // CHARGER RAPPORT
    // =====================================================

    async function chargerRapports() {

        try {

            const headers = {
                "Accept": "application/json"
            };

            const token = getToken();

            if (token) {
                headers["Authorization"] =
                    "Bearer " + token;
            }

            console.log(
                "Appel API :",
                API_URL
            );

            const response = await fetch(
                API_URL,
                {
                    method: "GET",
                    headers: headers
                }
            );

            console.log(
                "HTTP :",
                response.status
            );

            if (!response.ok) {

                const erreur =
                    await response.text();

                console.error(
                    "Erreur API :",
                    erreur
                );

                afficherErreur();

                return;
            }

            const data =
                await response.json();

            console.log(
                "RAPPORTS COMPLETS :",
                data
            );

            console.log(
                "CLÉS API :",
                Object.keys(data)
            );


            // =================================================
            // STATISTIQUES
            // =================================================

            if (caElement) {
                caElement.textContent =
                    money(data.chiffre_affaire);
            }

            if (ventesElement) {
                ventesElement.textContent =
                    data.nombre_ventes || 0;
            }

            if (panierElement) {
                panierElement.textContent =
                    money(data.panier_moyen);
            }

            if (achatsElement) {
                achatsElement.textContent =
                    money(data.total_achats);
            }

            if (beneficeElement) {
                beneficeElement.textContent =
                    money(data.benefice);
            }

            if (margeElement) {
                margeElement.textContent =
                    Number(data.marge || 0)
                        .toFixed(2) + " %";
            }


            // =================================================
            // DEBUG
            // =================================================

            console.log(
                "PRODUITS POPULAIRES :",
                data.produits_populaires
            );

            console.log(
                "STOCKS FAIBLES :",
                data.stocks_faibles
            );

            console.log(
                "VENTES 7 JOURS :",
                data.ventes_sept_jours
            );

            console.log(
                "MODES PAIEMENT :",
                data.modes_paiement
            );


            // =================================================
            // LISTES
            // =================================================

            afficherProduitsPopulaires(
                data.produits_populaires
            );

            afficherStocksFaibles(
                data.stocks_faibles
            );


            // =================================================
            // GRAPHIQUES
            // =================================================

            afficherGraphiqueVentes(
                data.ventes_sept_jours
            );

            afficherGraphiqueCategories(
                data.produits_populaires
            );


        } catch (error) {

            console.error(
                "ERREUR RAPPORTS :",
                error
            );

            afficherErreur();
        }
    }


    // =====================================================
    // PRODUITS POPULAIRES
    // =====================================================

    function afficherProduitsPopulaires(produits) {

        if (!produitsContainer) {
            return;
        }

        produitsContainer.innerHTML = "";

        if (!Array.isArray(produits)) {

            produitsContainer.innerHTML = `
                <div class="text-warning text-center py-4">
                    <i class="fa-solid fa-circle-exclamation mb-2"></i>
                    <div>
                        Aucune donnée disponible.
                    </div>
                </div>
            `;

            return;
        }

        if (produits.length === 0) {

            produitsContainer.innerHTML = `
                <div class="text-secondary text-center py-4">

                    <i class="fa-solid fa-box-open mb-2"></i>

                    <div>
                        Aucun produit vendu.
                    </div>

                </div>
            `;

            return;
        }


        produits.forEach(function (produit) {

            const nom =
                produit.produit__nom ||
                produit.nom ||
                produit.produit_nom ||
                "Produit";

            const quantite =
                produit.total ||
                produit.quantite ||
                produit.quantite_vendue ||
                0;


            produitsContainer.innerHTML += `

                <div
                    class="d-flex
                           align-items-center
                           gap-2
                           py-2
                           border-bottom"
                >

                    <div
                        class="rounded-2
                               d-flex
                               align-items-center
                               justify-content-center"
                        style="
                            width:36px;
                            height:36px;
                            background:#eef2ff;
                            color:#4f46e5;
                        "
                    >

                        <i class="fa-solid fa-box"></i>

                    </div>


                    <div class="flex-grow-1">

                        <div
                            class="fw-bold"
                            style="font-size:.85rem;"
                        >
                            ${nom}
                        </div>

                        <div
                            class="text-secondary"
                            style="font-size:.7rem;"
                        >
                            Produit populaire
                        </div>

                    </div>


                    <span class="badge bg-primary">
                        ${quantite} vendu(s)
                    </span>

                </div>

            `;
        });
    }


    // =====================================================
    // STOCKS FAIBLES
    // =====================================================

    function afficherStocksFaibles(stocks) {

        if (!stocksContainer) {
            return;
        }

        stocksContainer.innerHTML = "";

        console.log(
            "Affichage stocks faibles :",
            stocks
        );


        if (!Array.isArray(stocks)) {

            stocksContainer.innerHTML = `
                <div class="text-warning text-center py-4">

                    <i class="fa-solid fa-circle-exclamation mb-2"></i>

                    <div>
                        Aucune donnée disponible.
                    </div>

                </div>
            `;

            return;
        }


        if (stocks.length === 0) {

            stocksContainer.innerHTML = `
                <div class="text-success text-center py-4">

                    <i class="fa-solid fa-circle-check mb-2"></i>

                    <div>
                        Aucun produit en stock faible.
                    </div>

                </div>
            `;

            return;
        }


        stocks.forEach(function (produit) {

            const nom =
                produit.nom ||
                produit.produit__nom ||
                produit.produit_nom ||
                "Produit";

            const stock =
                produit.stock ??
                produit.quantite ??
                produit.stock_actuel ??
                0;

            const seuil =
                produit.seuil ??
                produit.stock_minimum ??
                5;


            stocksContainer.innerHTML += `

                <div
                    class="d-flex
                           align-items-center
                           gap-2
                           py-2
                           border-bottom"
                >

                    <div
                        class="rounded-2
                               d-flex
                               align-items-center
                               justify-content-center"
                        style="
                            width:36px;
                            height:36px;
                            background:#fff3cd;
                            color:#856404;
                        "
                    >

                        <i
                            class="fa-solid
                                   fa-triangle-exclamation"
                        ></i>

                    </div>


                    <div class="flex-grow-1">

                        <div
                            class="fw-bold"
                            style="font-size:.85rem;"
                        >
                            ${nom}
                        </div>

                        <div
                            class="text-secondary"
                            style="font-size:.7rem;"
                        >
                            Seuil minimum : ${seuil}
                        </div>

                    </div>


                    <span
                        class="badge bg-warning text-dark"
                    >
                        ${stock} restant(s)
                    </span>

                </div>

            `;
        });
    }


    // =====================================================
    // GRAPHIQUE VENTES 7 JOURS
    // =====================================================

    function afficherGraphiqueVentes(ventes) {

        if (!repCanvas) {
            console.error(
                "Canvas #repChart introuvable."
            );
            return;
        }

        if (typeof Chart === "undefined") {
            console.error(
                "Chart.js n'est pas chargé."
            );
            return;
        }

        if (!Array.isArray(ventes)) {

            console.warn(
                "ventes_sept_jours n'est pas un tableau."
            );

            return;
        }


        const labels =
            ventes.map(item => item.date);

        const valeurs =
            ventes.map(
                item => Number(item.ca || 0)
            );


        if (repChartInstance) {
            repChartInstance.destroy();
        }


        repChartInstance =
            new Chart(
                repCanvas,
                {
                    type: "line",

                    data: {

                        labels: labels,

                        datasets: [
                            {
                                label: "Chiffre d'affaires",

                                data: valeurs,

                                tension: 0.35,

                                fill: true,

                                pointRadius: 4,

                                pointHoverRadius: 6
                            }
                        ]
                    },

                    options: {

                        responsive: true,

                        maintainAspectRatio: false,

                        interaction: {
                            intersect: false,
                            mode: "index"
                        },

                        plugins: {

                            legend: {
                                display: false
                            },

                            tooltip: {

                                callbacks: {

                                    label:
                                        function (context) {

                                            return (
                                                " CA : " +
                                                Number(
                                                    context.raw || 0
                                                ).toLocaleString(
                                                    "fr-FR"
                                                ) +
                                                " F"
                                            );
                                        }
                                }
                            }
                        },

                        scales: {

                            y: {

                                beginAtZero: true,

                                ticks: {

                                    callback:
                                        function (value) {

                                            return (
                                                Number(value)
                                                    .toLocaleString(
                                                        "fr-FR"
                                                    ) +
                                                " F"
                                            );
                                        }
                                }
                            },

                            x: {

                                grid: {
                                    display: false
                                }
                            }
                        }
                    }
                }
            );
    }


    // =====================================================
    // GRAPHIQUE CATÉGORIES
    // =====================================================

    function afficherGraphiqueCategories(produits) {

        if (!catCanvas) {
            console.error(
                "Canvas #catChart introuvable."
            );
            return;
        }

        if (typeof Chart === "undefined") {
            console.error(
                "Chart.js n'est pas chargé."
            );
            return;
        }

        if (!Array.isArray(produits)) {
            return;
        }


        if (produits.length === 0) {

            if (catChartInstance) {
                catChartInstance.destroy();
                catChartInstance = null;
            }

            return;
        }


        const labels =
            produits.map(
                produit =>
                    produit.produit__nom ||
                    produit.nom ||
                    "Produit"
            );


        const valeurs =
            produits.map(
                produit =>
                    Number(
                        produit.total || 0
                    )
            );


        if (catChartInstance) {
            catChartInstance.destroy();
        }


        catChartInstance =
            new Chart(
                catCanvas,
                {
                    type: "doughnut",

                    data: {

                        labels: labels,

                        datasets: [
                            {
                                data: valeurs
                            }
                        ]
                    },

                    options: {

                        responsive: true,

                        maintainAspectRatio: false,

                        plugins: {

                            legend: {

                                position: "bottom"
                            },

                            tooltip: {

                                callbacks: {

                                    label:
                                        function (context) {

                                            return (
                                                " " +
                                                context.label +
                                                " : " +
                                                context.raw +
                                                " vendu(s)"
                                            );
                                        }
                                }
                            }
                        }
                    }
                }
            );
    }


    // =====================================================
    // ERREUR
    // =====================================================

    function afficherErreur() {

        if (produitsContainer) {

            produitsContainer.innerHTML = `
                <div class="text-danger text-center py-4">

                    <i class="fa-solid fa-circle-exclamation mb-2"></i>

                    <div>
                        Erreur lors du chargement.
                    </div>

                </div>
            `;
        }


        if (stocksContainer) {

            stocksContainer.innerHTML = `
                <div class="text-danger text-center py-4">

                    <i class="fa-solid fa-circle-exclamation mb-2"></i>

                    <div>
                        Erreur lors du chargement.
                    </div>

                </div>
            `;
        }
    }


    // =====================================================
    // LANCEMENT
    // =====================================================

    chargerRapports();

});