```javascript
/* =========================================================
   PROFIL.JS
   StockPro Caisse
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    console.log("Profil.js chargé");


    /* =====================================================
       MODIFICATION MOT DE PASSE
    ===================================================== */

    const btnModifier =
        document.getElementById(
            "btnModifierMotDePasse"
        );


    const modalElement =
        document.getElementById(
            "modalMotDePasse"
        );


    if (
        btnModifier &&
        modalElement &&
        typeof bootstrap !== "undefined"
    ) {

        btnModifier.addEventListener(
            "click",
            function () {

                const modal =
                    bootstrap.Modal.getOrCreateInstance(
                        modalElement
                    );

                modal.show();

            }
        );

    }


    /* =====================================================
       VÉRIFICATION UTILISATEUR
    ===================================================== */

    console.log(
        "Profil chargé depuis request.user"
    );

});
```
