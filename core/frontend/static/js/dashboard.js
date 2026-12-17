document.addEventListener("DOMContentLoaded", function () {

    console.log("===== DASHBOARD JS =====");

    const salesCanvas = document.getElementById("salesChart");
    const purchaseCanvas = document.getElementById("purchaseChart");

    const token = localStorage.getItem("access_token");

    if (!token) {
        console.error("Token JWT absent.");
        return;
    }

    fetch("/api/reports/dashboard/", {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    })
    .then(response => {

        console.log("HTTP Dashboard :", response.status);

        if (!response.ok) {
            throw new Error(
                `Erreur API Dashboard : ${response.status}`
            );
        }

        return response.json();
    })
    .then(data => {

        console.log("DASHBOARD :", data);

        // =====================================================
        // STATISTIQUES
        // =====================================================

        const caElement = document.getElementById("caTotal");
        const ventesElement = document.getElementById("ventesJour");
        const produitsElement = document.getElementById("produitsTotal");
        const stockElement = document.getElementById("stockFaibleCount");

        if (caElement) {
            caElement.textContent =
                formatMoney(data.chiffre_affaire);
        }

        if (ventesElement) {
            ventesElement.textContent =
                data.ventes_du_jour ?? 0;
        }

        if (stockElement) {
            stockElement.textContent =
                data.stock_faible ?? 0;
        }


        // =====================================================
        // NOMBRE DE PRODUITS
        // =====================================================

        chargerNombreProduits();


        // =====================================================
        // GRAPHIQUE VENTES
        // =====================================================

        afficherGraphiqueVentes(
            data.ventes_sept_jours || []
        );


        // =====================================================
        // GRAPHIQUE ACHATS
        // =====================================================

        chargerGraphiqueAchats();


        // =====================================================
        // DERNIÈRES VENTES
        // =====================================================

        chargerDernieresVentes();

    })
    .catch(error => {

        console.error(
            "Erreur Dashboard :",
            error
        );

    });


    // =========================================================
    // FORMAT MONNAIE
    // =========================================================

    function formatMoney(value) {

        return Number(value || 0).toLocaleString(
            "fr-FR"
        ) + " F";
    }


    // =========================================================
    // GRAPHIQUE VENTES
    // =========================================================

    function afficherGraphiqueVentes(data) {

        if (!salesCanvas) {
            return;
        }

        const labels = data.map(
            item => item.date
        );

        const values = data.map(
            item => Number(item.ca || 0)
        );

        new Chart(
            salesCanvas,
            {
                type: "line",

                data: {

                    labels: labels,

                    datasets: [

                        {
                            label: "Chiffre d'affaires",

                            data: values,

                            borderColor: "#2563EB",

                            backgroundColor:
                                "rgba(37,99,235,.12)",

                            fill: true,

                            tension: .4,

                            borderWidth: 2.5,

                            pointRadius: 3
                        }

                    ]
                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {
                            display: false
                        }

                    },

                    scales: {

                        y: {

                            beginAtZero: true,

                            ticks: {

                                callback: function (value) {

                                    return Number(
                                        value
                                    ).toLocaleString(
                                        "fr-FR"
                                    ) + " F";

                                }

                            }

                        }

                    }

                }

            }
        );
    }


    // =========================================================
    // NOMBRE DE PRODUITS
    // =========================================================

    function chargerNombreProduits() {

        fetch("/api/products/", {

            headers: {
                "Authorization":
                    `Bearer ${token}`
            }

        })

        .then(response => {

            if (!response.ok) {
                throw new Error(
                    "Impossible de charger les produits"
                );
            }

            return response.json();

        })

        .then(data => {

            let total = 0;

            if (Array.isArray(data)) {

                total = data.length;

            }
            else if (data.results) {

                total = data.count;

            }

            const element =
                document.getElementById(
                    "produitsTotal"
                );

            if (element) {

                element.textContent =
                    total.toLocaleString("fr-FR");

            }

        })

        .catch(error => {

            console.error(
                "Erreur produits :",
                error
            );

        });

    }


    // =========================================================
    // GRAPHIQUE ACHATS
    // =========================================================

    function chargerGraphiqueAchats() {

        if (!purchaseCanvas) {
            return;
        }

        /*
         * Pour l'instant on laisse cette partie vide
         * car ton rapport actuel ne retourne pas encore
         * les achats des 7 derniers jours.
         */

        new Chart(
            purchaseCanvas,
            {
                type: "bar",

                data: {

                    labels: [],

                    datasets: [
                        {
                            data: []
                        }
                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {
                            display: false
                        }

                    }

                }

            }
        );

    }


    // =========================================================
    // DERNIÈRES VENTES
    // =========================================================

    function chargerDernieresVentes() {

        fetch("/api/sales/", {

            headers: {

                "Authorization":
                    `Bearer ${token}`

            }

        })

        .then(response => {

            if (!response.ok) {
                throw new Error(
                    "Impossible de charger les ventes"
                );
            }

            return response.json();

        })

        .then(data => {

            console.log(
                "VENTES DASHBOARD :",
                data
            );

            afficherDernieresVentes(
                Array.isArray(data)
                    ? data
                    : data.results || []
            );

        })

        .catch(error => {

            console.error(
                "Erreur ventes :",
                error
            );

        });

    }


    // =========================================================
    // AFFICHER DERNIÈRES VENTES
    // =========================================================

    function afficherDernieresVentes(ventes) {

        const tbody =
            document.getElementById(
                "dernieresVentesBody"
            );

        if (!tbody) {
            return;
        }

        tbody.innerHTML = "";

        if (!ventes.length) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="4"
                        class="text-center text-secondary py-4">
                        Aucune vente enregistrée.
                    </td>
                </tr>
            `;

            return;
        }

        ventes
            .slice(0, 10)
            .forEach(vente => {

                const tr =
                    document.createElement("tr");

                tr.innerHTML = `

                    <td class="fw-bold">
                        #${vente.numero || vente.id}
                    </td>

                    <td>
                        ${vente.client_nom || "Client de passage"}
                    </td>

                    <td class="fw-bold">
                        ${formatMoney(
                            vente.montant_total
                        )}
                    </td>

                    <td>
                        <span class="badge bg-success">
                            Validée
                        </span>
                    </td>

                `;

                tbody.appendChild(tr);

            });

    }

});