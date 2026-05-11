console.log("Letterboxd Random Picker loaded");

// Avoid duplicates
if (document.getElementById("random-movie-btn")) {
    console.log("Button already exists");
} else {
    // Verify if is a list
    const isListPage =
        window.location.pathname.includes("/watchlist") || window.location.pathname.includes("/list") 
        || window.location.pathname.includes("/films") || document.querySelector(".poster-container");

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
                const movieElements = [...doc.querySelectorAll('[data-target-link*="/film/"], [data-item-link*="/film/"]'),];

                const elements = movieElements.length > 0? movieElements : [...doc.querySelectorAll(".film-poster")];

                const movies = elements.map((elem) => {
                    const posterData = elem.closest('[data-target-link*="/film/"], [data-item-link*="/film/"]');
                    const path =elem.dataset.targetLink || elem.dataset.itemLink ||
                        posterData?.dataset.targetLink || posterData?.dataset.itemLink ||
                        elem.querySelector('a[href*="/film/"]')?.getAttribute("href") || elem.closest('a[href*="/film/"]')?.getAttribute("href");

                    return {
                        title: elem.dataset.itemName || posterData?.dataset.itemName || elem.querySelector("img")?.alt,
                        link: path ? new URL(path, window.location.origin).href : undefined,
                    };
                }).filter((mov) => mov.link);

                return [...new Map(movies.map((movie) => [movie.link, movie])).values()];
            };

            const getPageNumberFromUrl = (href) => {
                const match = href.match(/(?:^|\/)page\/(\d+)\/?/);
                return match ? parseInt(match[1], 10) : undefined;
            };

            const getCurrentPageNumber = () => getPageNumberFromUrl(window.location.pathname) || 1;

            const getPageNumbers = (doc) => {
                const numbers = [...doc.querySelectorAll('a[href*="page/"]')].map((a) => getPageNumberFromUrl(a.getAttribute("href") || "")).filter((n) => Number.isInteger(n));

                numbers.push(getCurrentPageNumber());

                const maxPage = Math.max(...numbers);

                return Array.from({ length: maxPage }, (_, index) => index + 1);
            };

            const buildPageUrl = (pageNumber) => {
                const url = new URL(window.location.href);
                const basePath = url.pathname.replace(/\/page\/\d+\/?$/, "/");

                url.pathname = pageNumber === 1 ? basePath : `${basePath.replace(/\/?$/, "/")}page/${pageNumber}/`;

                return url.href;
            };

            const pageNumbers = getPageNumbers(document);

            for (const pageNumber of pageNumbers) {
                try {
                    const doc = pageNumber === getCurrentPageNumber()
                        ? document : new DOMParser().parseFromString(
                            await (await fetch(buildPageUrl(pageNumber))).text(),
                            "text/html"
                        );

                    const movies = getMovies(doc);
                    console.log(`Random Picker: loaded ${movies.length} movies from page ${pageNumber}`);
                    allMovies.push(...movies);
                } catch (e) {
                    console.error("Error loading page", pageNumber, e);
                }
            }

            allMovies = [...new Map(allMovies.map((movie) => [movie.link, movie])).values()];
            console.log(`Random Picker: ${allMovies.length} unique movies total`);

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
