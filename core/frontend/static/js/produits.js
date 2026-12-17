const API = "/api/products/";


// TOKEN JWT

function headers(){

    return {

        "Content-Type":"application/json",

        "Authorization":
        "Bearer " + localStorage.getItem("access_token")

    }

}




// CHARGER PRODUITS

async function loadProduits(){


    let response = await fetch(
        API,
        {
            headers:headers()
        }
    );


    let data = await response.json();


    afficherProduits(data);


}




function afficherProduits(produits){


let tbody =
document.getElementById("tableProduits");


tbody.innerHTML="";



produits.forEach(p=>{


tbody.innerHTML += `

<tr>

<td>${p.id}</td>

<td>${p.nom}</td>

<td>${p.code_barre}</td>

<td>${p.categorie_nom ?? ""}</td>

<td>${p.prix_achat}</td>

<td>${p.prix_vente}</td>

<td>${p.unite}</td>


<td>


<button 
class="btn btn-warning btn-sm"
onclick="editProduit(${p.id})">

<i class="fa fa-edit"></i>

</button>



<button 
class="btn btn-danger btn-sm"
onclick="deleteProduit(${p.id})">

<i class="fa fa-trash"></i>

</button>


</td>


</tr>

`;


});


}




// CATEGORIES

async function loadCategories(){


let response =
await fetch(
"/api/categories/",
{
headers:headers()
}
);



let data =
await response.json();



let select =
document.getElementById(
"categorieProduit"
);



data.forEach(c=>{


select.innerHTML += `

<option value="${c.id}">
${c.nom}
</option>

`;


});


}





// OUVRIR MODAL


document
.getElementById("btnAjouterProduit")
.onclick=function(){


document.getElementById("modalTitre")
.innerText="Ajouter produit";


document.getElementById("produitId")
.value="";



let modal =
new bootstrap.Modal(
document.getElementById("modalProduit")
);


modal.show();


};






// CREER / MODIFIER


document
.getElementById("saveProduit")
.onclick=async function(){



let id =
document.getElementById("produitId").value;



let produit={


nom:
document.getElementById("nomProduit").value,


code_barre:
document.getElementById("codeProduit").value,


categorie:
document.getElementById("categorieProduit").value,


prix_achat:
document.getElementById("prixAchat").value,


prix_vente:
document.getElementById("prixVente").value,


unite:
document.getElementById("uniteProduit").value,

/*image:
document.getElementById("imageProduit").value,

stock_minimum:
document.getElementById("stockMinimum").value,*/


actif:
document.getElementById("produitActif").checked


};



let url=API;

let method="POST";


if(id){

url += id + "/";

method="PUT";

}



let response =
await fetch(
url,
{

method:method,

headers:headers(),

body:JSON.stringify(produit)

}

);



if(response.ok){

    location.reload();

}
else{

    let err = await response.json();

    console.log("ERREUR API :", err);

    document.getElementById("messageProduit").innerHTML =
    JSON.stringify(err);

}

};







// MODIFIER


async function editProduit(id){


let response =
await fetch(
API+id+"/",
{
headers:headers()
}
);


let p =
await response.json();



document.getElementById("produitId").value=p.id;

document.getElementById("nomProduit").value=p.nom;

document.getElementById("codeProduit").value=p.code_barre;

document.getElementById("categorieProduit").value=p.categorie;

document.getElementById("prixAchat").value=p.prix_achat;

document.getElementById("prixVente").value=p.prix_vente;

document.getElementById("uniteProduit").value=p.unite;

document.getElementById("stockMinimum").value=p.stock_minimum;

document.getElementById("produitActif").checked=p.actif;



document.getElementById("modalTitre")
.innerText="Modifier produit";



let modal =
new bootstrap.Modal(
document.getElementById("modalProduit")
);


modal.show();


}





// DELETE


async function deleteProduit(id){


if(confirm("Supprimer ce produit ?")){


await fetch(
API+id+"/",
{

method:"DELETE",

headers:headers()

}

);


loadProduits();


}


}




// RECHERCHE

document
.getElementById("btnRecherche")
.onclick=function(){


let q =
document.getElementById("searchProduit").value;


fetch(
API+"?search="+q,
{
headers:headers()
}

)

.then(r=>r.json())

.then(data=>{

afficherProduits(data);

});


};





// START

document.addEventListener(
"DOMContentLoaded",
()=>{


loadProduits();

loadCategories();


});