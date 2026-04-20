// --- Data Generation (100 Dummy Movies) ---
const genres = ["Action", "Romance", "Comedy", "Thriller", "Drama"];
const directors = ["S. S. Rajamouli", "Trivikram Srinivas", "Sukumar", "Koratala Siva", "Prashanth Neel", "Sandeep Reddy Vanga", "Sekhar Kammula", "Taneesh", "Anil Ravipudi"];
const actors = ["Allu Arjun", "Mahesh Babu", "Ram Charan", "N. T. Rama Rao Jr.", "Prabhas", "Vijay Deverakonda", "Nani", "Ravi Teja", "Pawan Kalyan"];
const actresses = ["Samantha Ruth Prabhu", "Pooja Hegde", "Rashmika Mandanna", "Keerthy Suresh", "Sai Pallavi", "Anushka Shetty", "Shruti Haasan", "Raashii Khanna"];
const adjectives = ["The", "Great", "Rebel", "Silent", "Fiery", "Hidden", "Dark", "Golden", "Lost", "Final", "Savage", "Royal", "Brave", "Wild"];
const nouns = ["Warrior", "King", "Journey", "Secret", "Love", "Heart", "Destiny", "Shadow", "Hero", "Legend", "Soul", "Dream", "Spirit", "Fire"];

const generateMovies = () => {
    const movies = [];
    // A few real/popular names specifically
    const specificMovies = [
        { title: "RRR", genre: "Action", year: 2022, rating: 4.9, desc: "A fictitious story about two legendary revolutionaries and their journey away from home before they started fighting for their country in 1920s.", director: "S. S. Rajamouli", cast: "N. T. Rama Rao Jr., Ram Charan, Alia Bhatt" },
        { title: "Pushpa: The Rise", genre: "Action", year: 2021, rating: 4.6, desc: "A labourer rises through the ranks of a red sandal smuggling syndicate, making some powerful enemies.", director: "Sukumar", cast: "Allu Arjun, Rashmika Mandanna, Fahadh Faasil" },
        { title: "Ala Vaikunthapurramuloo", genre: "Drama", year: 2020, rating: 4.5, desc: "Fate plays a vital role in the life of Bantu, a man who is hated and neglected by his father.", director: "Trivikram Srinivas", cast: "Allu Arjun, Pooja Hegde, Tabu" },
        { title: "Baahubali: The Conclusion", genre: "Action", year: 2017, rating: 4.8, desc: "Amarendra Baahubali is the heir apparent to the throne of Mahishmati. When his brother Bhallaladeva conspires against him, Baahubali must fight for his life and his kingdom.", director: "S. S. Rajamouli", cast: "Prabhas, Rana Daggubati, Anushka Shetty" },
        { title: "Arjun Reddy", genre: "Romance", year: 2017, rating: 4.4, desc: "Arjun Reddy, a short-tempered house surgeon gets used to drugs and drinks when his girlfriend is forced to marry another person.", director: "Sandeep Reddy Vanga", cast: "Vijay Deverakonda, Shalini Pandey" }
    ];
    
    specificMovies.forEach((m, idx) => {
        movies.push({
            id: idx + 1,
            title: m.title,
            genre: m.genre,
            year: m.year,
            rating: m.rating,
            poster: `https://picsum.photos/seed/cine_${idx}/300/450`,
            banner: `https://images.unsplash.com/photo-1440404653325-ab127d49abc1?q=80&w=2070&auto=format&fit=crop`,
            desc: m.desc,
            director: m.director,
            cast: m.cast,
            addedAt: Date.now() - Math.random() * 10000000000
        });
    });

    for (let i = specificMovies.length + 1; i <= 100; i++) {
        const titleAdjective = adjectives[Math.floor(Math.random() * adjectives.length)];
        const titleNoun = nouns[Math.floor(Math.random() * nouns.length)];
        const year = Math.floor(Math.random() * (2024 - 2015 + 1)) + 2015;
        const rating = (Math.random() * (5 - 2.5) + 2.5).toFixed(1);
        const randActor = actors[Math.floor(Math.random() * actors.length)];
        const randActress = actresses[Math.floor(Math.random() * actresses.length)];
        
        movies.push({
            id: i,
            title: `${titleAdjective} ${titleNoun}`,
            genre: genres[Math.floor(Math.random() * genres.length)],
            year: year,
            rating: parseFloat(rating),
            poster: `https://picsum.photos/seed/cine_${i}/300/450`,
            banner: `https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=2025&auto=format&fit=crop`,
            desc: `An exciting new Telugu movie filled with outstanding performances. A gripping tale of love, action, and suspense that will definitely keep you on the edge of your seat. Exclusively on CineTelugu.`,
            director: directors[Math.floor(Math.random() * directors.length)],
            cast: `${randActor}, ${randActress}`,
            addedAt: Date.now() - Math.random() * 10000000000
        });
    }
    return movies;
};

const moviesData = generateMovies();

// --- App State ---
let currentMovies = [...moviesData];
let watchlist = JSON.parse(localStorage.getItem('cinetelugu_watchlist')) || [];
let currentFilter = {
    genre: 'All',
    year: 'all',
    rating: 'all',
    search: '',
    sort: 'popular'
};

// --- DOM Elements ---
const moviesGrid = document.getElementById('moviesGrid');
const searchInput = document.getElementById('searchInput');
const themeToggle = document.getElementById('themeToggle');
const loader = document.getElementById('loader');
const categoryPills = document.querySelectorAll('.category-pill');
const radioFilters = document.querySelectorAll('input[type="radio"]');
const sortSelect = document.getElementById('sortSelect');

const watchlistBadge = document.getElementById('watchlistBadge');
const watchlistBtn = document.getElementById('watchlistBtn');
const homeView = document.getElementById('homeView');
const watchlistView = document.getElementById('watchlistView');
const brandLogo = document.querySelector('.brand');

const modalOverlay = document.getElementById('movieModal');
const closeModal = document.getElementById('closeModal');
const toastContainer = document.getElementById('toastContainer');

// --- Functions ---
const init = () => {
    // Fake loading delay
    setTimeout(() => {
        loader.classList.add('hidden');
        renderMovies();
        updateWatchlistBadge();
    }, 1200);

    // Initial theme setup
    if (localStorage.getItem('cinetelugu_theme') === 'light') {
        document.body.classList.add('light-mode');
        themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }
};

const renderMovies = () => {
    // Apply filters
    let filtered = moviesData.filter(m => {
        const matchGenre = currentFilter.genre === 'All' || m.genre === currentFilter.genre;
        
        let matchYear = true;
        if (currentFilter.year === '2024') matchYear = m.year === 2024;
        else if (currentFilter.year === '2023') matchYear = m.year === 2023;
        else if (currentFilter.year === '2022') matchYear = m.year === 2022;
        else if (currentFilter.year === 'older') matchYear = m.year < 2022;

        let matchRating = true;
        if (currentFilter.rating === '4') matchRating = m.rating >= 4.0;
        else if (currentFilter.rating === '3') matchRating = m.rating >= 3.0;

        const matchSearch = m.title.toLowerCase().includes(currentFilter.search.toLowerCase());

        return matchGenre && matchYear && matchRating && matchSearch;
    });

    // Apply sorting
    if (currentFilter.sort === 'popular') {
        // Deterministic pseudo-random sorting based on ID for "popularity"
        filtered.sort((a, b) => ((b.id * 17) % 100) - ((a.id * 17) % 100)); 
    } else if (currentFilter.sort === 'latest') {
        filtered.sort((a, b) => b.addedAt - a.addedAt);
    } else if (currentFilter.sort === 'rating') {
        filtered.sort((a, b) => b.rating - a.rating);
    }

    currentMovies = filtered;

    moviesGrid.innerHTML = '';
    
    if (currentMovies.length === 0) {
        moviesGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 60px; color: var(--text-secondary);"><i class="fa-solid fa-film" style="font-size: 3rem; margin-bottom: 15px; opacity: 0.5;"></i><br><h3>No movies found</h3><p>Try adjusting your search or filters.</p></div>';
        return;
    }

    currentMovies.forEach(movie => {
        const isInWatchlist = watchlist.some(w => w.id === movie.id);
        
        const card = document.createElement('div');
        card.className = 'movie-card';
        card.dataset.id = movie.id;
        
        card.innerHTML = `
            <div class="movie-poster-container">
                <img src="${movie.poster}" alt="${movie.title}" class="movie-poster" loading="lazy">
                <div class="movie-overlay">
                    <div class="play-icon"><i class="fa-solid fa-play"></i></div>
                </div>
                <div class="quick-add ${isInWatchlist ? 'in-watchlist' : ''}" title="${isInWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}" data-id="${movie.id}">
                    <i class="fa-solid ${isInWatchlist ? 'fa-check' : 'fa-plus'}"></i>
                </div>
            </div>
            <div class="movie-info">
                <h3 class="movie-title">${movie.title}</h3>
                <div class="movie-metrics">
                    <span>${movie.year} &bull; ${movie.genre}</span>
                    <span class="movie-rating"><i class="fa-solid fa-star"></i> ${movie.rating}</span>
                </div>
            </div>
        `;
        
        // Modal Event
        card.addEventListener('click', (e) => {
            if (e.target.closest('.quick-add')) return; // Ignore if clicking quick add
            openModal(movie);
        });

        moviesGrid.appendChild(card);
    });

    // Quick Add Events
    document.querySelectorAll('.quick-add').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(e.currentTarget.dataset.id);
            toggleWatchlist(id);
        });
    });
};

const renderWatchlist = () => {
    const grid = document.getElementById('watchlistGrid');
    const emptyState = document.getElementById('emptyWatchlist');
    
    grid.innerHTML = '';
    
    if (watchlist.length === 0) {
        grid.style.display = 'none';
        emptyState.style.display = 'block';
    } else {
        grid.style.display = 'grid';
        emptyState.style.display = 'none';
        
        watchlist.forEach(movie => {
            const card = document.createElement('div');
            card.className = 'movie-card';
            
            card.innerHTML = `
                <div class="movie-poster-container">
                    <img src="${movie.poster}" alt="${movie.title}" class="movie-poster" loading="lazy">
                    <div class="movie-overlay">
                        <div class="play-icon"><i class="fa-solid fa-play"></i></div>
                    </div>
                    <div class="quick-add in-watchlist" title="Remove from Watchlist" data-id="${movie.id}">
                        <i class="fa-solid fa-trash"></i>
                    </div>
                </div>
                <div class="movie-info">
                    <h3 class="movie-title">${movie.title}</h3>
                    <div class="movie-metrics">
                        <span>${movie.year} &bull; ${movie.genre}</span>
                        <span class="movie-rating"><i class="fa-solid fa-star"></i> ${movie.rating}</span>
                    </div>
                </div>
            `;
            
            card.addEventListener('click', (e) => {
                if (e.target.closest('.quick-add')) return;
                openModal(movie);
            });

            grid.appendChild(card);
        });

        // Remove Events
        grid.querySelectorAll('.quick-add').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(e.currentTarget.dataset.id);
                toggleWatchlist(id);
                renderWatchlist(); // re-render view
            });
        });
    }
};

const toggleWatchlist = (id) => {
    const movieIndex = watchlist.findIndex(w => w.id === id);
    const movie = moviesData.find(m => m.id === id);
    
    if (movieIndex === -1) {
        watchlist.push(movie);
        showToast(`Added "${movie.title}" to Watchlist`);
    } else {
        watchlist.splice(movieIndex, 1);
        showToast(`Removed "${movie.title}" from Watchlist`);
    }
    
    localStorage.setItem('cinetelugu_watchlist', JSON.stringify(watchlist));
    updateWatchlistBadge();
    
    // If on home view, we might need to re-render to update the quick-add icons
    if (homeView.style.display !== 'none') {
        const btn = document.querySelector(`.quick-add[data-id="${id}"]`);
        if (btn) {
            const isInWatchlist = movieIndex === -1; // Was not in list, so now it is
            btn.className = `quick-add ${isInWatchlist ? 'in-watchlist' : ''}`;
            btn.innerHTML = `<i class="fa-solid ${isInWatchlist ? 'fa-check' : 'fa-plus'}"></i>`;
            btn.title = isInWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist';
        }
    }
};

const updateWatchlistBadge = () => {
    watchlistBadge.textContent = watchlist.length;
    if (watchlist.length > 0) {
        watchlistBadge.style.transform = 'scale(1.2)';
        setTimeout(() => watchlistBadge.style.transform = 'scale(1)', 200);
    }
};

const openModal = (movie) => {
    document.getElementById('modalPoster').src = movie.poster;
    document.getElementById('modalHero').style.backgroundImage = `url('${movie.banner}')`;
    document.getElementById('modalTitle').textContent = movie.title;
    document.getElementById('modalYear').textContent = movie.year;
    document.getElementById('modalGenre').textContent = movie.genre;
    document.getElementById('modalRating').textContent = movie.rating;
    document.getElementById('modalDesc').textContent = movie.desc;
    document.getElementById('modalDirector').textContent = movie.director;
    document.getElementById('modalCast').textContent = movie.cast;

    const wlBtn = document.getElementById('modalWatchlistBtn');
    const isInWatchlist = watchlist.some(w => w.id === movie.id);
    
    const updateModalBtn = (inList) => {
        if (inList) {
            wlBtn.innerHTML = `<i class="fa-solid fa-check"></i> In Watchlist`;
            wlBtn.style.background = 'var(--primary-color)';
            wlBtn.style.color = '#fff';
            wlBtn.style.border = '1px solid var(--primary-color)';
        } else {
            wlBtn.innerHTML = `<i class="fa-solid fa-plus"></i> Add to Watchlist`;
            wlBtn.style.background = '';
            wlBtn.style.color = '';
            wlBtn.style.border = '';
        }
    };
    
    updateModalBtn(isInWatchlist);
    
    // Remove old event listeners to prevent duplicate triggers
    const newWlBtn = wlBtn.cloneNode(true);
    wlBtn.parentNode.replaceChild(newWlBtn, wlBtn);
    
    newWlBtn.addEventListener('click', () => {
        toggleWatchlist(movie.id);
        const inList = watchlist.some(w => w.id === movie.id);
        updateModalBtn(inList);
        
        // If we are viewing watchlist, re-render it
        if (watchlistView.style.display !== 'none') {
            renderWatchlist();
        }
    });

    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
};

const closeMovieModal = () => {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
};

const showToast = (message) => {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fa-solid fa-circle-check" style="color: var(--primary-color);"></i> <span>${message}</span>`;
    
    toastContainer.appendChild(toast);
    
    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};

// --- Event Listeners ---

// Theme Toggle
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    themeToggle.innerHTML = isLight ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    localStorage.setItem('cinetelugu_theme', isLight ? 'light' : 'dark');
});

// Search
searchInput.addEventListener('input', (e) => {
    currentFilter.search = e.target.value;
    switchView('home');
    renderMovies();
});

// Categories
categoryPills.forEach(pill => {
    pill.addEventListener('click', (e) => {
        categoryPills.forEach(p => p.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter.genre = e.target.dataset.genre;
        switchView('home');
        renderMovies();
    });
});

// Sidebar Filters
radioFilters.forEach(radio => {
    radio.addEventListener('change', (e) => {
        currentFilter[e.target.name] = e.target.value;
        switchView('home');
        renderMovies();
    });
});

// Sort
sortSelect.addEventListener('change', (e) => {
    currentFilter.sort = e.target.value;
    renderMovies();
});

// Modals
closeModal.addEventListener('click', closeMovieModal);
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeMovieModal();
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
        closeMovieModal();
    }
});

// Navigation
const switchView = (targetView) => {
    if (targetView === 'home') {
        homeView.style.display = 'block';
        watchlistView.style.display = 'none';
        
        // Re-render movies to ensure watchlist quick-add buttons highlight properly
        renderMovies();
    } else {
        homeView.style.display = 'none';
        watchlistView.style.display = 'block';
        renderWatchlist();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

brandLogo.addEventListener('click', (e) => {
    e.preventDefault();
    switchView('home');
});

watchlistBtn.addEventListener('click', () => {
    switchView('watchlist');
});

// Initialize App
window.addEventListener('DOMContentLoaded', init);
