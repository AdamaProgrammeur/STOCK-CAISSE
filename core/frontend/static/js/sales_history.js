document.addEventListener("DOMContentLoaded", () => {

    loadSalesHistory();

});



async function loadSalesHistory(){


    const container = document.getElementById(
        "sales-container"
    );


    const token = localStorage.getItem(
        "access_token"
    );



    try {


        const response = await fetch(
            "/api/sales/",
            {
                method: "GET",

                headers: {
                    "Authorization": "Bearer " + token,
                    "Content-Type": "application/json"
                }
            }
        );



        if(!response.ok){

            throw new Error(
                "Erreur chargement ventes"
            );

        }



        const sales = await response.json();



        container.innerHTML = "";



        sales.forEach(sale => {



            container.innerHTML += `

            <tr>


                <td>
                    ${sale.numero}
                </td>



                <td>
                    ${formatDate(sale.created_at)}
                </td>



                <td>
                    ${sale.caissier_nom ?? "-"}
                </td>



                <td>
                    ${sale.client_nom ?? "Client comptoir"}
                </td>



                <td>
                    ${sale.mode_paiement_nom ?? "-"}
                </td>



                <td class="fw-bold">
                    ${sale.montant_total} F
                </td>



                <td>

                    ${
                        sale.statut === "VALIDEE"

                        ?

                        `<span class="badge bg-success">
                            Validée
                         </span>`

                        :

                        `<span class="badge bg-danger">
                            Annulée
                         </span>`
                    }

                </td>




                <td>

                    <button 
                    class="btn btn-sm btn-outline-primary"
                    onclick="viewSale(${sale.id})">

                        <i class="fa-solid fa-eye"></i>

                    </button>


                </td>



            </tr>

            `;


        });



    }catch(error){


        console.error(error);


        container.innerHTML = `

        <tr>

            <td colspan="8" 
            class="text-center text-danger py-4">

            Impossible de charger les ventes

            </td>

        </tr>

        `;


    }


}




function formatDate(date){


    if(!date){

        return "-";

    }


    return new Date(date).toLocaleString(
        "fr-FR"
    );


}




// Ouvrir le vrai ticket de caisse

function viewSale(id){


    window.location.href =
    "/ticket/" + id + "/";


}