var bookRows = [];

function showAdminBooksPage() {
    GenreService.list().then(function (genres) {
        var select = document.getElementById('genre_id');
        var html = '<option value="">Choose a genre</option>';
        genres.forEach(function (genre) {
            html += '<option value="' + genre.id + '">' + escapeHtml(genre.name) + '</option>';
        });
        select.innerHTML = html;
        loadAdminBooks();
    }).catch(function (error) {
        showAlert('page-alert', error.message);
    });

    document.getElementById('book-form').addEventListener('submit', function (event) {
        event.preventDefault();
        showAlert('page-alert', '');
        var data = bookFormData();
        var message = bookFormMessage(data);
        if (message) {
            showAlert('page-alert', message);
            return;
        }
        var id = document.getElementById('book-id').value;
        var action = id ? BookService.update(id, data) : BookService.create(data);
        action.then(function () {
            resetBookForm();
            loadAdminBooks();
        }).catch(function (error) {
            showAlert('page-alert', error.message);
        });
    });

    document.getElementById('cancel-book').addEventListener('click', resetBookForm);

    document.getElementById('book-table').addEventListener('click', function (event) {
        var editButton = event.target.closest('[data-edit-book]');
        var deleteButton = event.target.closest('[data-delete-book]');
        if (editButton) {
            fillBookForm(editButton.getAttribute('data-edit-book'));
        }
        if (deleteButton) {
            if (!window.confirm('Delete this book?')) {
                return;
            }
            BookService.remove(deleteButton.getAttribute('data-delete-book')).then(function () {
                resetBookForm();
                loadAdminBooks();
            }).catch(function (error) {
                showAlert('page-alert', error.message);
            });
        }
    });
}

function bookFormData() {
    return {
        title: fieldValue('title'),
        author: fieldValue('author'),
        isbn: fieldValue('isbn'),
        publisher: fieldValue('publisher'),
        publication_year: fieldValue('publication_year'),
        genre_id: document.getElementById('genre_id').value,
        total_copies: fieldValue('total_copies'),
        description: fieldValue('description')
    };
}

function bookFormMessage(data) {
    var message = requiredMessage(data, ['title', 'author', 'isbn', 'publisher', 'publication_year', 'genre_id', 'total_copies', 'description']);
    if (!message) {
        message = textMessage(data.title, 'Title', 255);
    }
    if (!message) {
        message = textMessage(data.author, 'Author', 255);
    }
    if (!message) {
        message = isbnMessage(data.isbn);
    }
    if (!message) {
        message = textMessage(data.publisher, 'Publisher', 255);
    }
    if (!message) {
        message = yearMessage(data.publication_year);
    }
    if (!message) {
        message = copiesMessage(data.total_copies);
    }
    if (!message) {
        message = textMessage(data.description, 'Description', 1000);
    }
    return message;
}

function loadAdminBooks() {
    BookService.list('', '').then(function (books) {
        bookRows = books;
        var html = '<table class="table bg-white"><thead><tr>';
        html += '<th>Title</th><th>Author</th><th>ISBN</th><th>Genre</th><th>Copies</th><th></th>';
        html += '</tr></thead><tbody>';
        books.forEach(function (book) {
            html += '<tr>';
            html += '<td>' + escapeHtml(book.title) + '</td>';
            html += '<td>' + escapeHtml(book.author) + '</td>';
            html += '<td>' + escapeHtml(book.isbn) + '</td>';
            html += '<td>' + escapeHtml(book.genre_name) + '</td>';
            html += '<td>' + book.available_copies + '/' + book.total_copies + '</td>';
            html += '<td>';
            html += '<button class="btn btn-sm btn-outline-primary me-2" type="button" data-edit-book="' + book.id + '">Edit</button>';
            html += '<button class="btn btn-sm btn-outline-danger" type="button" data-delete-book="' + book.id + '">Delete</button>';
            html += '</td></tr>';
        });
        html += '</tbody></table>';
        document.getElementById('book-table').innerHTML = html;
    }).catch(function (error) {
        showAlert('page-alert', error.message);
    });
}

function fillBookForm(id) {
    var book = null;
    bookRows.forEach(function (row) {
        if (String(row.id) === String(id)) {
            book = row;
        }
    });
    if (!book) {
        return;
    }
    document.getElementById('book-id').value = book.id;
    document.getElementById('title').value = book.title;
    document.getElementById('author').value = book.author;
    document.getElementById('isbn').value = book.isbn;
    document.getElementById('publisher').value = book.publisher;
    document.getElementById('publication_year').value = book.publication_year;
    document.getElementById('genre_id').value = book.genre_id;
    document.getElementById('total_copies').value = book.total_copies;
    document.getElementById('description').value = book.description;
    document.getElementById('save-book').textContent = 'Save changes';
    document.getElementById('cancel-book').classList.remove('d-none');
}

function resetBookForm() {
    document.getElementById('book-form').reset();
    document.getElementById('book-id').value = '';
    document.getElementById('save-book').textContent = 'Add book';
    document.getElementById('cancel-book').classList.add('d-none');
}
