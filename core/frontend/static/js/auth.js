document.getElementById("loginForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    try {
        const response = await fetch(ENDPOINTS.login, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username,
                password
            })
        });

        let data;
        try{
            data = await response.json();
        }catch(err){
            console.error('Réponse non JSON:', err);
            // try to get plain text for debugging
            try{
                const txt = await response.text();
                console.error('Response text:', txt);
                alert('Erreur serveur: ' + (txt || response.statusText));
            }catch(e){
                alert('Impossible de se connecter au serveur.');
            }
            return;
        }

        if (response.ok) {
            localStorage.setItem("access_token", data.access);
            localStorage.setItem("refresh_token", data.refresh);
           
            window.location.href = "/dashboard/";
        } else {
            alert(data.detail || "Nom d'utilisateur ou mot de passe incorrect.");
        }

    } catch (error) {
        console.error(error);
        alert("Impossible de se connecter au serveur.");
    }
});