// ===============================
// STOCKPRO POS - POS.JS
// ===============================

console.log("POS JS chargé - version 2");

let produitsDisponibles = [];
let panier = [];


// ===============================
// AUTH JWT
// ===============================

async function refreshAccessToken(){

    const refresh = localStorage.getItem("refresh_token");

    if(!refresh){
        return false;
    }

    try{

        const response = await fetch(
            "/api/accounts/token/refresh/",
            {
                method:"POST",
                headers:{
                    "Content-Type":"application/json"
                },
                body:JSON.stringify({
                    refresh:refresh
                })
            }
        );


        if(!response.ok){
            return false;
        }


        const data = await response.json();


        if(data.access){

            localStorage.setItem(
                "access_token",
                data.access
            );

            return true;
        }


        return false;


    }catch(error){

        console.error(
            "Erreur refresh:",
            error
        );

        return false;

    }

}





async function fetchWithAuth(url, options={}){


    options.headers = options.headers || {};


    let token =
    localStorage.getItem("access_token");


    if(token){

        options.headers["Authorization"] =
        `Bearer ${token}`;

    }



    let response =
    await fetch(
        url,
        options
    );



    if(response.status === 401){


        const refreshed =
        await refreshAccessToken();



        if(refreshed){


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






// ===============================
// INITIALISATION
// ===============================


document.addEventListener(
"DOMContentLoaded",
()=>{


    console.log(
        "POS chargé"
    );



    chargerProduits();



    const btn =
    document.getElementById(
        "validate-sale"
    );


    if(btn){

        btn.addEventListener(
            "click",
            validerVente
        );

    }



    const search =
    document.getElementById(
        "search-product"
    );


    if(search){

        search.addEventListener(
            "input",
            rechercherProduit
        );


        search.addEventListener(
            "keydown",
            scannerCodeBarre
        );

    }


});






// ===============================
// CHARGEMENT PRODUITS
// ===============================


async function chargerProduits(){


    try{


        const response =
        await fetchWithAuth(
            "/api/products/caisse/"
        );


        const data =
        await response.json();



        console.log(
            "Produits API:",
            data
        );



        produitsDisponibles =
        data.results || data;



        afficherProduits(
            produitsDisponibles
        );



    }catch(error){

        console.error(
            error
        );

    }


}







// ===============================
// AFFICHAGE PRODUITS
// ===============================


function afficherProduits(produits){


    const container =
    document.getElementById(
        "products-container"
    );


    if(!container)
        return;



    container.innerHTML="";



    produits.forEach(
        produit=>{


        container.innerHTML += `

        <div class="col">


            <button

            class="sp-product-card btn btn-light w-100"

            onclick="ajouterAuPanier(${produit.id})">


                <div class="fw-bold">
                ${produit.nom}
                </div>


                <div class="text-primary">
                ${produit.prix_vente} F
                </div>


                <small>
                Disponible
                </small>


            </button>


        </div>

        `;


    });


}







// ===============================
// PANIER
// ===============================


function ajouterAuPanier(id){


    const produit =
    produitsDisponibles.find(
        p=>p.id===id
    );


    if(!produit){

        console.error(
            "Produit introuvable"
        );

        return;

    }



    const existe =
    panier.find(
        p=>p.id===id
    );



    if(existe){


        existe.quantite++;


    }else{


        panier.push({

            id:produit.id,

            nom:produit.nom,

            prix_vente:
            Number(produit.prix_vente),

            quantite:1

        });

    }



    afficherPanier();


}






function afficherPanier(){


    const container =
    document.getElementById(
        "cart-container"
    );



    if(!container)
        return;



    if(panier.length===0){


        container.innerHTML = `

        <div class="text-center text-secondary py-5">

            Panier vide

        </div>

        `;


        calculerTotaux();

        return;

    }



    container.innerHTML="";



    panier.forEach(
        (produit,index)=>{


        container.innerHTML += `


        <div class="border-bottom py-2">


            <div class="fw-bold">
            ${produit.nom}
            </div>



            <button
            class="btn btn-sm btn-secondary"
            onclick="diminuerQuantite(${index})">

            -

            </button>



            <span class="mx-2">

            ${produit.quantite}

            </span>



            <button
            class="btn btn-sm btn-primary"
            onclick="augmenterQuantite(${index})">

            +

            </button>



            <span class="float-end">

            ${
            produit.prix_vente *
            produit.quantite
            } F

            </span>



        </div>


        `;


    });



    calculerTotaux();


}






function augmenterQuantite(index){

    panier[index].quantite++;

    afficherPanier();

}




function diminuerQuantite(index){


    if(panier[index].quantite > 1){

        panier[index].quantite--;

    }else{

        panier.splice(index,1);

    }


    afficherPanier();

}







// ===============================
// TOTAL
// ===============================


function calculerTotaux(){


    let subtotal = 0;


    panier.forEach(
        p=>{

        subtotal +=
        p.prix_vente *
        p.quantite;

    });



    const total =
    subtotal;



    document.getElementById(
        "subtotal"
    ).innerHTML =
    `${subtotal} F`;



    document.getElementById(
        "total"
    ).innerHTML =
    `${total.toFixed(0)} F`;

}







// ===============================
// CREATION VENTE
// ===============================


async function validerVente(){


    console.log(
        "Validation vente démarrée"
    );



    if(panier.length===0){

        alert(
            "Ajoutez au moins une boisson avant d'enregistrer la vente."
        );

        return;

    }




    const paiement =
    document.querySelector(
        'input[name="mode_paiement"]:checked'
    );



    let mode = 1;



    if(paiement.value==="mobile_money")
        mode=2;



    if(paiement.value==="carte")
        mode=3;




    const data = {


        produits:

        panier.map(
            p=>({

                produit:p.id,

                quantite:p.quantite

            })
        ),



        mode_paiement:mode,



        montant_recu:

        panier.reduce(
            (somme,p)=>

            somme +
            (
                p.prix_vente *
                p.quantite
            ),

            0
        )


    };

    const boutonValidation = document.getElementById("validate-sale");
    if (boutonValidation) {
        if (boutonValidation.disabled) return;
        boutonValidation.disabled = true;
        boutonValidation.setAttribute("aria-busy", "true");
    }



    console.log(
        "DATA:",
        data
    );




    try{


        const response =
        await fetchWithAuth(

            "/api/sales/create/",

            {

                method:"POST",

                headers:{

                    "Content-Type":
                    "application/json"

                },


                body:
                JSON.stringify(data)

            }

        );




        const result =
        await response.json();



        console.log(
            "RESULT:",
            result
        );



        if(response.ok){


            alert("Vente enregistrée avec succès.");


            panier=[];


            afficherPanier();


            chargerProduits();



        }else{


            const detail = String(result.error || "").toLowerCase();
            alert(detail.includes("stock")
                ? "Le stock disponible est insuffisant. Vérifiez la quantité."
                : "La vente n'a pas pu être enregistrée. Vérifiez les informations et réessayez.");


        }



    }catch(error){


        console.error(
            error
        );


        alert(
            "La vente n'a pas pu être enregistrée. Vérifiez votre connexion puis réessayez."
        );


    }

    finally {
        if (boutonValidation) {
            boutonValidation.disabled = false;
            boutonValidation.removeAttribute("aria-busy");
        }
    }


}






// ===============================
// RECHERCHE
// ===============================


function rechercherProduit(e){


    const recherche =
    e.target.value
    .toLowerCase()
    .trim();



    if(recherche===""){

        afficherProduits(
            produitsDisponibles
        );

        return;

    }



    const resultats =
    produitsDisponibles.filter(
        p=>{


        return (

            p.nom
            .toLowerCase()
            .includes(recherche)


            ||

            String(
            p.code_barre || ""
            )
            .includes(recherche)


        );


    });



    afficherProduits(
        resultats
    );


}





// ===============================
// SCAN CODE BARRE
// ===============================


function scannerCodeBarre(e){


    if(e.key !== "Enter")
        return;



    const code =
    e.target.value.trim();



    const produit =
    produitsDisponibles.find(
        p =>
        String(
        p.code_barre || ""
        ) === code
    );



    if(produit){


        ajouterAuPanier(
            produit.id
        );


        e.target.value="";


    }else{


        alert(
            "Produit introuvable"
        );

    }


}



console.log(
"POS JS VERSION CORRIGEE CHARGEE"
);
