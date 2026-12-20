var rentalRows = [];

function showRentalsPage() {
    var today = new Date();
    var month = String(today.getMonth() + 1);
    var day = String(today.getDate());
    if (month.length === 1) {
        month = '0' + month;
    }
    if (day.length === 1) {
        day = '0' + day;
    }
    document.getElementById('due_date').min = today.getFullYear() + '-' + month + '-' + day;
    loadRentalChoices().then(loadRentalTable).catch(function (error) {
        showAlert('page-alert', error.message);
    });

    document.getElementById('rental-form').addEventListener('submit', function (event) {
        event.preventDefault();
        showAlert('page-alert', '');
        var id = document.getElementById('rental-id').value;
        var rental = id ? findRental(id) : null;
        var data = {
            user_id: document.getElementById('user_id').value,
            book_id: document.getElementById('book_id').value,
            due_date: fieldValue('due_date')
        };
        var message = requiredMessage(data, ['user_id', 'book_id', 'due_date']);
        if (!message && !id) {
            message = dueDateMessage(data.due_date);
        }
        if (!message && id && !rental) {
            message = 'The rental could not be found. Reload the page and try again.';
        }
        if (!message && id) {
            data.status = document.getElementById('rental-status').value;
            data.returned_at = data.status === 'returned' ? fieldValue('returned_at') : null;
            if (!/^\d{4}-\d{2}-\d{2}$/.test(data.due_date)) {
                message = 'Due date is not valid.';
            } else if (data.due_date < rental.rented_at) {
                message = 'Due date cannot be before the rental date.';
            } else if (data.status === 'returned' && !data.returned_at) {
                message = 'Return date is required for a returned rental.';
            }
        }
        if (message) {
            showAlert('page-alert', message);
            return;
        }
        var action = id ? RentalService.update(id, data) : RentalService.create(data);
        action.then(function () {
            resetRentalForm();
            refreshRentalPage();
        }).catch(function (error) {
            showAlert('page-alert', error.message);
        });
    });

    document.getElementById('cancel-rental').addEventListener('click', resetRentalForm);
    document.getElementById('rental-status').addEventListener('change', updateReturnedDateVisibility);

    document.getElementById('rental-table').addEventListener('click', function (event) {
        var editButton = event.target.closest('[data-edit-rental]');
        var returnButton = event.target.closest('[data-return]');
        var deleteButton = event.target.closest('[data-delete-rental]');
        if (editButton) {
            editRental(editButton.getAttribute('data-edit-rental'));
            return;
        }
        if (returnButton) {
            RentalService.markReturned(returnButton.getAttribute('data-return')).then(function () {
                refreshRentalPage();
            }).catch(function (error) {
                showAlert('page-alert', error.message);
            });
        }
        if (deleteButton) {
            if (!window.confirm('Delete this rental?')) {
                return;
            }
            RentalService.remove(deleteButton.getAttribute('data-delete-rental')).then(function () {
                refreshRentalPage();
            }).catch(function (error) {
                showAlert('page-alert', error.message);
            });
        }
    });
}

function loadRentalChoices() {
    return Promise.all([UserService.listPatrons(), BookService.list('', '')]).then(function (results) {
        var patrons = results[0];
        var html = '<option value="">Choose a patron</option>';
        patrons.forEach(function (patron) {
            html += '<option value="' + patron.id + '">' + escapeHtml(patron.first_name + ' ' + patron.last_name) + '</option>';
        });
        document.getElementById('user_id').innerHTML = html;

        var books = results[1];
        html = '<option value="">Choose a book</option>';
        books.forEach(function (book) {
            html += '<option value="' + book.id + '">' + escapeHtml(book.title) + ' (' + book.available_copies + ' left)</option>';
        });
        document.getElementById('book_id').innerHTML = html;
    });
}

function loadRentalTable() {
    RentalService.list().then(function (rentals) {
        rentalRows = rentals;
        document.getElementById('rental-table').innerHTML = rentalTable(rentals, true);
    }).catch(function (error) {
        showAlert('page-alert', error.message);
    });
}

function refreshRentalPage() {
    loadRentalChoices().then(loadRentalTable).catch(function (error) {
        showAlert('page-alert', error.message);
    });
}

function findRental(id) {
    for (var i = 0; i < rentalRows.length; i++) {
        if (String(rentalRows[i].id) === String(id)) {
            return rentalRows[i];
        }
    }
    return null;
}

function editRental(id) {
    var rental = findRental(id);
    if (!rental) {
        showAlert('page-alert', 'The rental could not be found. Reload the page and try again.');
        return;
    }

    document.getElementById('rental-id').value = rental.id;
    document.getElementById('user_id').value = rental.user_id;
    document.getElementById('book_id').value = rental.book_id;
    document.getElementById('due_date').value = rental.due_date;
    document.getElementById('due_date').removeAttribute('min');
    document.getElementById('rental-status').value = rental.status;
    document.getElementById('returned_at').value = rental.returned_at || '';
    document.getElementById('rental-status-fields').classList.remove('d-none');
    document.getElementById('rental-form-title').textContent = 'Edit rental';
    document.getElementById('save-rental').textContent = 'Save changes';
    document.getElementById('cancel-rental').classList.remove('d-none');
    updateReturnedDateVisibility();
    document.getElementById('rental-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function updateReturnedDateVisibility() {
    var isReturned = document.getElementById('rental-status').value === 'returned';
    var returnDateField = document.getElementById('returned_at');
    document.getElementById('returned-at-field').classList.toggle('d-none', !isReturned);
    returnDateField.required = isReturned;
}

function resetRentalForm() {
    var today = new Date();
    var month = String(today.getMonth() + 1);
    var day = String(today.getDate());
    if (month.length === 1) {
        month = '0' + month;
    }
    if (day.length === 1) {
        day = '0' + day;
    }
    document.getElementById('rental-form').reset();
    document.getElementById('rental-id').value = '';
    document.getElementById('due_date').min = today.getFullYear() + '-' + month + '-' + day;
    document.getElementById('rental-status-fields').classList.add('d-none');
    document.getElementById('returned-at-field').classList.add('d-none');
    document.getElementById('returned_at').required = false;
    document.getElementById('rental-form-title').textContent = 'New rental';
    document.getElementById('save-rental').textContent = 'Rent book';
    document.getElementById('cancel-rental').classList.add('d-none');
}
