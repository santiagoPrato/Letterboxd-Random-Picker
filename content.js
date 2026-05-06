console.log("Letterboxd Random Picker loaded");

// Evitar duplicado
if (document.getElementById("random-movie-btn")) {
    console.log("Button already exists");
} else {
    // Verify if is a list
    const isListPage =
        window.location.pathname.includes("/watchlist") || window.location.pathname.includes("/list") || document.querySelector(".poster-container");

    console.log("IS LIST PAGE:", isListPage);

    if (isListPage && !document.getElementById("random-movie-btn")) {
        // Create overlay above Letterboxd's layout and keep the button there.
        let overlay = document.getElementById("random-overlay");

        if (!overlay) {
            overlay = document.createElement("div");
            overlay.id = "random-overlay";
            document.documentElement.appendChild(overlay);
        }

        const button = document.createElement("button");
        button.id = "random-movie-btn";
        button.innerText = "\u{1F3B2} Random";

        overlay.appendChild(button);

        button.addEventListener("click", async () => {
            button.classList.add("loading");
            button.innerText = "Searching...";

            let allMovies = [];

            const getMovies = (doc) => {
                return [...doc.querySelectorAll(".film-poster")].map((elem) => {
                    const path = elem.dataset.targetLink || elem.querySelector('a[href*="/film/"]')?.getAttribute("href");

                    return {
                        title: elem.querySelector("img")?.alt,
                        link: path ? new URL(path, window.location.origin).href : undefined,
                    };
                }).filter((mov) => mov.link);
            };

            const paginationLinks = [
                ...document.querySelectorAll(".paginate-pages a, .pagination a"),
            ];

            const pageNumbers = paginationLinks.map((a) => parseInt(a.textContent)).filter((n) => !isNaN(n));
            const maxPage = pageNumbers.length > 0 ? Math.max(...pageNumbers) : 1;

            const baseUrl = window.location.href.replace(/page\/\d+\/?$/, "");

            for (let i = 1; i <= maxPage; i++) {
                try {
                    const doc = i === 1
                        ? document
                        : new DOMParser().parseFromString(
                            await (await fetch(`${baseUrl}page/${i}/`)).text(),
                            "text/html"
                        );

                    allMovies.push(...getMovies(doc));
                } catch (e) {
                    console.error("Error loading page", i, e);
                }
            }

            button.classList.remove("loading");
            button.innerText = "\u{1F3B2} Random";

            if (allMovies.length === 0) {
                alert("No movies found");
                return;
            }

            const random = allMovies[Math.floor(Math.random() * allMovies.length)];

            window.open(random.link, "_blank");
        });
    }
}
