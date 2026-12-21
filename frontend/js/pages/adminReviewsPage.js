var reviewRows = [];

function showAdminReviewsPage() {
    loadAdminReviewData();

    document.getElementById('review-admin-form').addEventListener('submit', function (event) {
        event.preventDefault();
        showAlert('page-alert', '');

        var id = document.getElementById('review-id').value;
        var data = {
            book_id: document.getElementById('review-book-id').value,
            rating: fieldValue('review-rating'),
            comment: fieldValue('review-comment')
        };
        var message = requiredMessage(data, ['book_id', 'rating', 'comment']);
        if (!message) {
            message = ratingMessage(data.rating);
        }
        if (!message) {
            message = textMessage(data.comment, 'Comment', 500);
        }
        if (message) {
            showAlert('page-alert', message);
            return;
        }

        var action = id
            ? ReviewService.update(id, { rating: data.rating, comment: data.comment })
            : ReviewService.save(data);
        action.then(function () {
            resetAdminReviewForm();
            loadAdminReviewData();
        }).catch(function (error) {
            showAlert('page-alert', error.message);
        });
    });

    document.getElementById('cancel-review').addEventListener('click', resetAdminReviewForm);
    document.getElementById('review-table').addEventListener('click', function (event) {
        var editButton = event.target.closest('[data-edit-review]');
        var deleteButton = event.target.closest('[data-delete-review]');
        if (editButton) {
            fillAdminReviewForm(editButton.getAttribute('data-edit-review'));
        }
        if (deleteButton) {
            if (!window.confirm('Delete this review?')) {
                return;
            }
            ReviewService.remove(deleteButton.getAttribute('data-delete-review')).then(function () {
                resetAdminReviewForm();
                loadAdminReviewData();
            }).catch(function (error) {
                showAlert('page-alert', error.message);
            });
        }
    });
}

function loadAdminReviewData() {
    Promise.all([BookService.list('', ''), ReviewService.list()]).then(function (results) {
        var bookSelect = document.getElementById('review-book-id');
        if (!bookSelect) {
            return;
        }

        var books = results[0];
        reviewRows = results[1];
        var options = '<option value="">Choose a book</option>';
        books.forEach(function (book) {
            options += '<option value="' + book.id + '">' + escapeHtml(book.title) + '</option>';
        });
        bookSelect.innerHTML = options;

        var html = '<table class="table bg-white"><thead><tr>';
        html += '<th>Book</th><th>Reviewer</th><th>Rating</th><th>Comment</th><th></th>';
        html += '</tr></thead><tbody>';
        reviewRows.forEach(function (review) {
            html += '<tr>';
            html += '<td>' + escapeHtml(review.book_title) + '</td>';
            html += '<td>' + escapeHtml(review.first_name + ' ' + review.last_name) + '</td>';
            html += '<td>' + review.rating + '/5</td>';
            html += '<td>' + escapeHtml(review.comment) + '</td><td>';
            html += '<button class="btn btn-sm btn-outline-primary me-2" type="button" data-edit-review="' + review.id + '">Edit</button>';
            html += '<button class="btn btn-sm btn-outline-danger" type="button" data-delete-review="' + review.id + '">Delete</button>';
            html += '</td></tr>';
        });
        html += '</tbody></table>';
        document.getElementById('review-table').innerHTML = reviewRows.length ? html : '<p>No reviews.</p>';
    }).catch(function (error) {
        showAlert('page-alert', error.message);
    });
}

function fillAdminReviewForm(id) {
    var review = reviewRows.find(function (row) {
        return String(row.id) === String(id);
    });
    if (!review) {
        return;
    }

    document.getElementById('review-id').value = review.id;
    document.getElementById('review-book-id').value = review.book_id;
    document.getElementById('review-book-id').disabled = true;
    document.getElementById('review-rating').value = review.rating;
    document.getElementById('review-comment').value = review.comment;
    document.getElementById('save-review').textContent = 'Save changes';
    document.getElementById('cancel-review').classList.remove('d-none');
}

function resetAdminReviewForm() {
    document.getElementById('review-admin-form').reset();
    document.getElementById('review-id').value = '';
    document.getElementById('review-book-id').disabled = false;
    document.getElementById('save-review').textContent = 'Add review';
    document.getElementById('cancel-review').classList.add('d-none');
}
