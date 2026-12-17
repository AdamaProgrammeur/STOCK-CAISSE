document.addEventListener("DOMContentLoaded", () => {
    loadTicket();
});

async function loadTicket() {

    const container = document.getElementById("ticket-info");

    const token = localStorage.getItem("access_token");

    // Récupérer l'ID dans l'URL
    const path = window.location.pathname;
    const id = path.split("/")[2];

    try {

        const response = await fetch(`/api/sales/${id}/ticket/`, {

            method: "GET",

            headers: {
                "Authorization": "Bearer " + token,
                "Content-Type": "application/json"
            }

        });

        if (!response.ok) {
            throw new Error("Erreur chargement ticket");
        }

        const ticket = await response.json();

        container.innerHTML = `

        <div class="text-center">

            <h3>STOCKPRO CAISSE</h3>

            <p>Bamako - Mali</p>

            <p>📞 +223 XX XX XX XX</p>

            <hr>

            <h5>Ticket N° ${ticket.numero}</h5>

            <p>${formatDate(ticket.created_at)}</p>

        </div>

        <p>
            <strong>Caissier :</strong>
            ${ticket.caissier_nom ?? "-"}
        </p>

        <p>
            <strong>Client :</strong>
            ${ticket.client_nom ?? "Client comptoir"}
        </p>

        <table class="table table-sm">

            <thead>

                <tr>

                    <th>Produit</th>

                    <th>Qté</th>

                    <th>Prix</th>

                    <th>Total</th>

                </tr>

            </thead>

            <tbody>

                ${ticket.lignes.map(ligne => `

                    <tr>

                        <td>${ligne.produit_nom}</td>

                        <td>${ligne.quantite}</td>

                        <td>${ligne.prix_unitaire} F</td>

                        <td>${ligne.sous_total} F</td>

                    </tr>

                `).join("")}

            </tbody>

        </table>

        <hr>

        <p>
            <strong>Montant reçu :</strong>
            ${ticket.montant_recu} F
        </p>

        <p>
            <strong>Monnaie :</strong>
            ${ticket.monnaie} F
        </p>

        <h4 class="text-end">

            Total :
            ${ticket.montant_total} F

        </h4>

        <hr>

        <p class="text-center">

            ❤️ Merci pour votre achat !

        </p>

        <div class="text-center mt-3">

            <button
                class="btn btn-primary"
                onclick="window.print()">

                🖨️ Imprimer

            </button>

        </div>

        `;

    } catch (error) {

        console.error(error);

        container.innerHTML = `
            <p class="text-danger">
                Impossible de charger le ticket.
            </p>
        `;

    }

}

function formatDate(date) {

    if (!date) {
        return "-";
    }

    const d = new Date(date);

    if (isNaN(d.getTime())) {
        return "-";
    }

    return d.toLocaleString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });

}   