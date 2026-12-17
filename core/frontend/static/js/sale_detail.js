document.addEventListener(
"DOMContentLoaded",
()=>{

loadSaleDetail();

});




async function loadSaleDetail(){


const id = window.location.pathname
.split("/")
.filter(Boolean)
.pop();



const token = localStorage.getItem(
"access_token"
);



try{


const response = await fetch(
`/api/sales/${id}/`,
{

headers:{
"Authorization":
"Bearer " + token
}

}

);



const sale = await response.json();



document.getElementById(
"sale-number"
).textContent = sale.numero;



document.getElementById(
"sale-date"
).textContent =
new Date(
sale.created_at
).toLocaleString("fr-FR");



document.getElementById(
"sale-user"
).textContent =
sale.caissier_nom;



document.getElementById(
"sale-client"
).textContent =
sale.client_nom ?? "Client comptoir";



document.getElementById(
"sale-payment"
).textContent =
sale.mode_paiement_nom;



document.getElementById(
"sale-total"
).textContent =
sale.montant_total+" F";



document.getElementById(
"sale-received"
).textContent =
sale.montant_recu+" F";


document.getElementById(
"sale-change"
).textContent =
sale.monnaie+" F";



const tbody =
document.getElementById(
"sale-lines"
);



tbody.innerHTML="";



sale.lignes.forEach(
ligne=>{


tbody.innerHTML += `

<tr>

<td>
${ligne.produit_nom}
</td>

<td>
${ligne.quantite}
</td>

<td>
${ligne.prix_unitaire} F
</td>

<td>
${ligne.sous_total} F
</td>

</tr>

`;


});



}catch(error){

console.log(error);

}



}   