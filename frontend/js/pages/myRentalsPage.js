function showMyRentalsPage() {
    RentalService.list().then(function (rentals) {
        document.getElementById('rental-table').innerHTML = rentalTable(rentals, false);
    }).catch(function (error) {
        showAlert('page-alert', error.message);
    });
}

function rentalTable(rentals, withActions) {
    if (!rentals.length) {
        return '<p>No rentals.</p>';
    }
    var user = AuthService.currentUser();
    var html = '<table class="table bg-white"><thead><tr>';
    html += '<th>Book</th><th>Patron</th><th>Due</th><th>Status</th>';
    if (withActions) {
        html += '<th></th>';
    }
    html += '</tr></thead><tbody>';
    rentals.forEach(function (rental) {
        html += '<tr>';
        html += '<td>' + escapeHtml(rental.book_title) + '</td>';
        html += '<td>' + escapeHtml(rental.patron_first_name + ' ' + rental.patron_last_name) + '</td>';
        html += '<td>' + escapeHtml(rental.due_date) + '</td>';
        html += '<td>' + statusBadge(rental.status) + '</td>';
        if (withActions) {
            html += '<td>';
            if (user && (user.role === 'admin' || user.role === 'staff')) {
                html += '<button class="btn btn-sm btn-outline-primary me-2" type="button" data-edit-rental="' + rental.id + '">Edit</button>';
            }
            if (rental.status !== 'returned') {
                html += '<button class="btn btn-sm btn-success me-2" type="button" data-return="' + rental.id + '">Return</button>';
            }
            if (user && user.role === 'admin') {
                html += '<button class="btn btn-sm btn-outline-danger" type="button" data-delete-rental="' + rental.id + '">Delete</button>';
            }
            html += '</td>';
        }
        html += '</tr>';
    });
    html += '</tbody></table>';
    return html;
}
