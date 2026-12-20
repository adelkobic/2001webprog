function showCatalogPage() {
    var select = document.getElementById('genre-filter');
    var form = document.getElementById('search-form');
    var box = document.getElementById('book-list');
    var requestId = 0;

    box.innerHTML = '<p>Loading catalog...</p>';
    form.addEventListener('submit', function (event) {
        event.preventDefault();
        loadCatalog();
    });

    GenreService.list().then(function (genres) {
        if (document.getElementById('genre-filter') !== select) {
            return;
        }
        var html = '<option value="">All genres</option>';
        genres.forEach(function (genre) {
            html += '<option value="' + genre.id + '">' + escapeHtml(genre.name) + '</option>';
        });
        select.innerHTML = html;
    }).catch(function (error) {
        if (document.getElementById('genre-filter') === select) {
            showAlert('page-alert', error.message);
        }
    });

    loadCatalog();

    function loadCatalog() {
        var currentRequest = ++requestId;
        var search = document.getElementById('search').value.trim();
        var genreId = select.value;

        BookService.list(search, genreId).then(function (books) {
            if (currentRequest !== requestId || document.getElementById('book-list') !== box) {
                return;
            }
            if (!books.length) {
                box.innerHTML = '<p>No books found.</p>';
                return;
            }
            var html = '<div class="row g-4">';
            books.forEach(function (book) {
                html += '<div class="col-12 col-sm-6 col-lg-4">';
                html += '<a class="card book-card h-100" href="#/books/' + book.id + '" aria-label="View details for ' + escapeHtml(book.title) + ' by ' + escapeHtml(book.author) + '">';
                html += '<img class="book-cover" id="cover-' + book.id + '" src="assets/no-cover.png" alt="Cover of ' + escapeHtml(book.title) + '">';
                html += '<div class="card-body book-card-body">';
                html += '<h2 class="h5">' + escapeHtml(book.title) + '</h2>';
                html += '<p class="mb-1">' + escapeHtml(book.author) + '</p>';
                html += '<p class="book-genre mb-3">' + escapeHtml(book.genre_name) + '</p>';
                html += '<span class="book-availability">' + book.available_copies + ' of ' + book.total_copies + ' available</span>';
                html += '</div></a></div>';
            });
            html += '</div>';
            box.innerHTML = html;
            books.forEach(function (book) {
                var image = document.getElementById('cover-' + book.id);
                image.onerror = function () {
                    image.onerror = null;
                    image.src = 'assets/no-cover.png';
                };
                BookService.cover(book.isbn).then(function (data) {
                    if (document.getElementById('book-list') === box && image && data.cover_url) {
                        image.src = data.cover_url;
                    }
                    if (document.getElementById('book-list') === box && data.message) {
                        showCoverNote(image, data.message);
                    }
                }).catch(function () {
                    if (document.getElementById('book-list') === box) {
                        showCoverNote(image, 'Cover image is not available right now.');
                    }
                });
            });
        }).catch(function (error) {
            if (currentRequest === requestId && document.getElementById('book-list') === box) {
                showAlert('page-alert', error.message);
            }
        });
    }

    function showCoverNote(image, message) {
        var note = document.createElement('p');
        note.className = 'text-muted small mx-3 mt-2 mb-0';
        note.textContent = message;
        image.insertAdjacentElement('afterend', note);
    }
}
