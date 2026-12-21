function showAdminGenresPage() {
    loadGenres();

    document.getElementById('genre-form').addEventListener('submit', function (event) {
        event.preventDefault();
        showAlert('page-alert', '');
        var name = fieldValue('name');
        var message = textMessage(name, 'Name', 100);
        if (message) {
            showAlert('page-alert', message);
            return;
        }
        var id = document.getElementById('genre-id').value;
        var action = id ? GenreService.update(id, name) : GenreService.create(name);
        action.then(function () {
            resetGenreForm();
            loadGenres();
        }).catch(function (error) {
            showAlert('page-alert', error.message);
        });
    });

    document.getElementById('cancel-genre').addEventListener('click', resetGenreForm);

    document.getElementById('genre-table').addEventListener('click', function (event) {
        var editButton = event.target.closest('[data-edit-genre]');
        var deleteButton = event.target.closest('[data-delete-genre]');
        if (editButton) {
            document.getElementById('genre-id').value = editButton.getAttribute('data-edit-genre');
            document.getElementById('name').value = editButton.getAttribute('data-name');
            document.getElementById('save-genre').textContent = 'Save changes';
            document.getElementById('cancel-genre').classList.remove('d-none');
        }
        if (deleteButton) {
            if (!window.confirm('Delete this genre?')) {
                return;
            }
            GenreService.remove(deleteButton.getAttribute('data-delete-genre')).then(function () {
                resetGenreForm();
                loadGenres();
            }).catch(function (error) {
                showAlert('page-alert', error.message);
            });
        }
    });
}

function loadGenres() {
    GenreService.list().then(function (genres) {
        var html = '<table class="table bg-white"><thead><tr><th>Name</th><th></th></tr></thead><tbody>';
        genres.forEach(function (genre) {
            html += '<tr><td>' + escapeHtml(genre.name) + '</td><td>';
            html += '<button class="btn btn-sm btn-outline-primary me-2" type="button" data-edit-genre="' + genre.id + '" data-name="' + escapeHtml(genre.name) + '">Edit</button>';
            html += '<button class="btn btn-sm btn-outline-danger" type="button" data-delete-genre="' + genre.id + '">Delete</button>';
            html += '</td></tr>';
        });
        html += '</tbody></table>';
        document.getElementById('genre-table').innerHTML = html;
    }).catch(function (error) {
        showAlert('page-alert', error.message);
    });
}

function resetGenreForm() {
    document.getElementById('genre-form').reset();
    document.getElementById('genre-id').value = '';
    document.getElementById('save-genre').textContent = 'Add genre';
    document.getElementById('cancel-genre').classList.add('d-none');
}
