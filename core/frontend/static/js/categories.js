// static/js/categories.js


let categories = [];

let editMode = false;


const API_URL = "/api/categories/";



// ============================
// TOKEN JWT
// ============================

function getToken(){

    return localStorage.getItem("access_token");

}




// ============================
// CHARGER LES CATEGORIES
// ============================

async function loadCategories(){


    try{


        const response = await fetch(API_URL, {


            method:"GET",


            headers:{


                "Authorization":
                "Bearer " + getToken(),


                "Content-Type":
                "application/json"


            }


        });



        if(!response.ok){

            throw new Error();

        }



        categories = await response.json();


        displayCategories(categories);



    }

    catch(error){


        console.error(error);


        showToast(
            "Erreur chargement catégories",
            "danger"
        );


    }


}






// ============================
// AFFICHAGE TABLEAU
// ============================

function displayCategories(data){



    const tbody =
    document.getElementById(
        "categoriesTable"
    );



    tbody.innerHTML = "";




    if(data.length === 0){


        tbody.innerHTML = `

        <tr>

            <td colspan="5"
            class="text-center py-4">

                Aucune catégorie trouvée

            </td>

        </tr>

        `;


        return;


    }






    data.forEach((category,index)=>{


        tbody.innerHTML += `


        <tr>


            <td>
                ${index + 1}
            </td>



            <td>

                <strong>
                    ${category.nom}
                </strong>

            </td>




            <td>

                ${
                    category.description
                    ||
                    "-"
                }

            </td>




            <td>

                ${
                    formatDate(
                        category.created_at
                    )
                }

            </td>





            <td class="text-center">


                <button 
                class="btn btn-warning btn-sm me-1"
                title="Modifier"
                onclick="editCategory(${category.id})">


                    <i class="bi bi-pencil-fill"></i>


                </button>





                <button 
                class="btn btn-danger btn-sm"
                title="Supprimer"
                onclick="deleteCategory(${category.id})">


                    <i class="bi bi-trash-fill"></i>


                </button>



            </td>


        </tr>


        `;



    });



}









// ============================
// RECHERCHE
// ============================

document
.getElementById("searchCategory")
.addEventListener(
"input",
function(){



    const value =
    this.value.toLowerCase();




    const result =
    categories.filter(category=>{


        return (

            category.nom
            .toLowerCase()
            .includes(value)



            ||

            (
                category.description
                &&
                category.description
                .toLowerCase()
                .includes(value)
            )


        );


    });




    displayCategories(result);



});









// ============================
// OUVRIR MODAL AJOUT
// ============================

function openCreateModal(){



    editMode = false;



    document
    .getElementById(
        "modalTitle"
    )
    .innerText =
    "Ajouter catégorie";



    document
    .getElementById(
        "categoryForm"
    )
    .reset();




    document
    .getElementById(
        "categoryId"
    )
    .value = "";



}









// ============================
// MODIFIER
// ============================

function editCategory(id){



    const category =
    categories.find(
        item => item.id === id
    );



    if(!category)
        return;




    editMode = true;




    document
    .getElementById(
        "modalTitle"
    )
    .innerText =
    "Modifier catégorie";





    document
    .getElementById(
        "categoryId"
    )
    .value =
    category.id;





    document
    .getElementById(
        "categoryName"
    )
    .value =
    category.nom;





    document
    .getElementById(
        "categoryDescription"
    )
    .value =
    category.description || "";







    let modal =
    new bootstrap.Modal(
        document.getElementById(
            "categoryModal"
        )
    );



    modal.show();



}









// ============================
// ENREGISTRER
// ============================

async function saveCategory(){



    const id =
    document
    .getElementById(
        "categoryId"
    )
    .value;





    const data = {


        nom:
        document
        .getElementById(
            "categoryName"
        )
        .value,



        description:
        document
        .getElementById(
            "categoryDescription"
        )
        .value



    };






    let url = API_URL;


    let method = "POST";





    if(editMode){


        url =
        API_URL + id + "/";


        method = "PUT";


    }







    try{


        const response =
        await fetch(url, {


            method,


            headers:{


                "Authorization":
                "Bearer " + getToken(),


                "Content-Type":
                "application/json"


            },


            body:
            JSON.stringify(data)



        });






        if(!response.ok){


            console.log(
                await response.json()
            );


            throw new Error();


        }






        showToast(

            editMode
            ?
            "Catégorie modifiée avec succès"
            :
            "Catégorie ajoutée avec succès",

            "success"

        );







        const modal =
        bootstrap.Modal
        .getInstance(
            document.getElementById(
                "categoryModal"
            )
        );


        if(modal){

            modal.hide();

        }






        loadCategories();



    }


    catch(error){



        console.error(error);


        showToast(
            "Erreur sauvegarde",
            "danger"
        );


    }




}









// ============================
// SUPPRIMER
// ============================

async function deleteCategory(id){



    if(
        !confirm(
            "Voulez-vous supprimer cette catégorie ?"
        )
    )
    return;





    try{


        const response =
        await fetch(
            API_URL + id + "/",
            {


                method:"DELETE",


                headers:{


                    "Authorization":
                    "Bearer " + getToken()


                }


            });



        if(!response.ok){


            throw new Error();


        }





        showToast(
            "Catégorie supprimée",
            "success"
        );




        loadCategories();



    }


    catch(error){


        console.error(error);


        showToast(
            "Erreur suppression",
            "danger"
        );


    }



}









// ============================
// TOAST
// ============================

function showToast(message,type="success"){



    const toast =
    document.getElementById(
        "categoryToast"
    );



    toast.className =
    "toast text-bg-" + type;



    toast
    .querySelector(
        ".toast-body"
    )
    .innerText =
    message;



    new bootstrap.Toast(
        toast
    )
    .show();



}









// ============================
// DATE
// ============================

function formatDate(date){


    if(!date)
        return "-";



    return new Date(date)
    .toLocaleDateString(
        "fr-FR"
    );


}








// ============================
// INITIALISATION
// ============================

document.addEventListener(
"DOMContentLoaded",
()=>{


    loadCategories();


});