// ======================================================
// STOCKPRO - NOTIFICATIONS
// ======================================================

const NOTIFICATIONS_API =
    "/api/notifications/";

const NOTIFICATIONS_UNREAD_API =
    "/api/notifications/unread/";


// ======================================================
// REFRESH TOKEN
// ======================================================

async function refreshNotificationToken() {

    const refresh =
        localStorage.getItem(
            "refresh_token"
        );


    if (!refresh) {

        return false;

    }


    try {

        const response =
            await fetch(
                "/api/accounts/token/refresh/",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        refresh: refresh
                    })
                }
            );


        if (!response.ok) {

            return false;

        }


        const data =
            await response.json();


        if (!data.access) {

            return false;

        }


        localStorage.setItem(
            "access_token",
            data.access
        );


        return true;


    } catch (error) {

        console.error(
            "Erreur refresh notification:",
            error
        );

        return false;

    }

}


// ======================================================
// FETCH AUTH
// ======================================================

async function notificationFetch(
    url,
    options = {}
) {

    options.headers =
        options.headers || {};


    let token =
        localStorage.getItem(
            "access_token"
        );


    if (token) {

        options.headers[
            "Authorization"
        ] =
            `Bearer ${token}`;

    }


    let response =
        await fetch(
            url,
            options
        );


    if (
        response.status === 401
    ) {

        const refreshed =
            await refreshNotificationToken();


        if (refreshed) {

            token =
                localStorage.getItem(
                    "access_token"
                );


            options.headers[
                "Authorization"
            ] =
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


// ======================================================
// INITIALISATION
// ======================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        console.log(
            "Notifications JS chargé"
        );


        loadNotifications();


        loadUnreadCount();


        const dropdown =
            document.getElementById(
                "notificationDropdown"
            );


        if (dropdown) {

            dropdown.addEventListener(
                "click",
                function () {

                    loadNotifications();

                }
            );

        }


        const markAll =
            document.getElementById(
                "markAllNotifications"
            );


        if (markAll) {

            markAll.addEventListener(
                "click",
                markAllAsRead
            );

        }

    }
);


// ======================================================
// CHARGER NOTIFICATIONS
// ======================================================

async function loadNotifications() {

    const container =
        document.getElementById(
            "notificationsList"
        );


    if (!container) {

        return;

    }


    try {

        const response =
            await notificationFetch(
                NOTIFICATIONS_API
            );


        if (!response.ok) {

            throw new Error(
                `HTTP ${response.status}`
            );

        }


        const data =
            await response.json();


        const notifications =
            Array.isArray(data)
                ? data
                : (
                    data.results ||
                    []
                );


        displayNotifications(
            notifications
        );


    } catch (error) {

        console.error(
            "Erreur notifications:",
            error
        );


        container.innerHTML = `

            <div class="text-center text-danger py-4">

                <i class="fa-solid fa-triangle-exclamation mb-2"></i>

                <div>
                    Impossible de charger
                    les notifications.
                </div>

            </div>

        `;

    }

}


// ======================================================
// NOMBRE NON LUES
// ======================================================

async function loadUnreadCount() {

    const badge =
        document.getElementById(
            "notificationBadge"
        );


    const countElement =
        document.getElementById(
            "notificationCount"
        );


    try {

        const response =
            await notificationFetch(
                NOTIFICATIONS_UNREAD_API
            );


        if (!response.ok) {

            return;

        }


        const data =
            await response.json();


        const notifications =
            Array.isArray(data)
                ? data
                : (
                    data.results ||
                    []
                );


        const count =
            notifications.length;


        if (badge) {

            badge.innerText =
                count;


            if (count > 0) {

                badge.classList.remove(
                    "d-none"
                );

            } else {

                badge.classList.add(
                    "d-none"
                );

            }

        }


        if (countElement) {

            countElement.innerText =
                count === 1
                    ? "1 non lue"
                    : `${count} non lues`;

        }

    } catch (error) {

        console.error(
            "Erreur compteur notifications:",
            error
        );

    }

}


// ======================================================
// AFFICHER NOTIFICATIONS
// ======================================================

function displayNotifications(
    notifications
) {

    const container =
        document.getElementById(
            "notificationsList"
        );


    if (!container) {

        return;

    }


    container.innerHTML = "";


    if (
        notifications.length === 0
    ) {

        container.innerHTML = `

            <div class="text-center text-secondary py-5">

                <i class="fa-regular fa-bell-slash fs-3 mb-2"></i>

                <div>
                    Aucune notification
                </div>

            </div>

        `;

        return;

    }


    notifications.forEach(
        notification => {

            const item =
                document.createElement(
                    "div"
                );


            item.className =
                "notification-item px-3 py-3 border-bottom";


            if (
                !notification.lue
            ) {

                item.classList.add(
                    "notification-unread"
                );

            }


            const icon =
                getNotificationIcon(
                    notification.type_notification
                );


            const message =
                escapeNotificationHtml(
                    notification.message
                );


            const titre =
                escapeNotificationHtml(
                    notification.titre
                );


            const date =
                formatNotificationDate(
                    notification.created_at
                );


            item.innerHTML = `

                <div class="d-flex gap-3">

                    <div class="notification-icon">

                        <i class="${icon}"></i>

                    </div>


                    <div class="flex-grow-1">

                        <div class="d-flex justify-content-between gap-2">

                            <strong>
                                ${titre}
                            </strong>

                            ${
                                !notification.lue
                                ?
                                `
                                <span class="badge bg-primary">
                                    Nouveau
                                </span>
                                `
                                :
                                ""
                            }

                        </div>


                        <div class="small text-secondary mt-1">

                            ${message}

                        </div>


                        <div class="small text-muted mt-2">

                            ${date}

                        </div>


                        ${
                            !notification.lue
                            ?
                            `
                            <button
                                type="button"
                                class="btn btn-sm btn-link p-0 mt-1 mark-notification"
                                data-id="${notification.id}"
                            >

                                Marquer comme lu

                            </button>
                            `
                            :
                            ""
                        }

                    </div>

                </div>

            `;


            const button =
                item.querySelector(
                    ".mark-notification"
                );


            if (button) {

                button.addEventListener(
                    "click",
                    function (event) {

                        event.preventDefault();

                        event.stopPropagation();


                        markNotificationAsRead(
                            notification.id
                        );

                    }
                );

            }


            container.appendChild(
                item
            );

        }
    );

}


// ======================================================
// MARQUER UNE NOTIFICATION COMME LUE
// ======================================================

async function markNotificationAsRead(
    id
) {

    try {

        const response =
            await notificationFetch(
                `/api/notifications/${id}/read/`,
                {
                    method: "PATCH",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        lue: true
                    })
                }
            );


        if (!response.ok) {

            throw new Error(
                `HTTP ${response.status}`
            );

        }


        await loadNotifications();

        await loadUnreadCount();


    } catch (error) {

        console.error(
            "Erreur lecture notification:",
            error
        );

    }

}


// ======================================================
// TOUT MARQUER COMME LU
// ======================================================

async function markAllAsRead() {

    try {

        const response =
            await notificationFetch(
                NOTIFICATIONS_API
            );


        if (!response.ok) {

            return;

        }


        const data =
            await response.json();


        const notifications =
            Array.isArray(data)
                ? data
                : (
                    data.results ||
                    []
                );


        const unread =
            notifications.filter(
                notification =>
                    !notification.lue
            );


        for (
            const notification
            of unread
        ) {

            await notificationFetch(
                `/api/notifications/${notification.id}/read/`,
                {
                    method: "PATCH",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        lue: true
                    })
                }
            );

        }


        await loadNotifications();

        await loadUnreadCount();


    } catch (error) {

        console.error(
            "Erreur marquage global:",
            error
        );

    }

}


// ======================================================
// ICÔNES
// ======================================================

function getNotificationIcon(
    type
) {

    switch (
        String(type || "").toUpperCase()
    ) {

        case "SUCCESS":

            return "fa-solid fa-circle-check text-success";


        case "WARNING":

            return "fa-solid fa-triangle-exclamation text-warning";


        case "ERROR":

            return "fa-solid fa-circle-xmark text-danger";


        default:

            return "fa-solid fa-circle-info text-primary";

    }

}


// ======================================================
// DATE
// ======================================================

function formatNotificationDate(
    date
) {

    if (!date) {

        return "";

    }


    const parsed =
        new Date(date);


    if (
        isNaN(
            parsed.getTime()
        )
    ) {

        return "";

    }


    return parsed.toLocaleString(
        "fr-FR",
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }
    );

}


// ======================================================
// ESCAPE HTML
// ======================================================

function escapeNotificationHtml(
    value
) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    return String(value)
        .replaceAll(
            "&",
            "&amp;"
        )
        .replaceAll(
            "<",
            "&lt;"
        )
        .replaceAll(
            ">",
            "&gt;"
        )
        .replaceAll(
            '"',
            "&quot;"
        )
        .replaceAll(
            "'",
            "&#039;"
        );

}


// ======================================================
// ACTUALISATION AUTOMATIQUE
// ======================================================

setInterval(
    function () {
        
        loadUnreadCount();

    },
    30000
);


// ======================================================
// FIN
// ======================================================

console.log(
    "StockPro Notifications JS prêt"
);